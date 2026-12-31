import { EventEmitter } from "node:events";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import {
  cloudSpeechModel,
  type ElevenLabsSpeechVoice,
  isLocalSpeechModelId,
  isPokkaSpeechModelId,
  LOCAL_SPEECH_MODEL_IDS,
  type LocalSpeechModelId,
  POKKA_MINI_SPEECH_MODEL_ID,
  POKKA_SPEECH_MODEL_ID,
  SPEECH_MODEL_ID,
  SPEECH_VOICES,
  type SpeechAudio,
  type SpeechInput,
  type SpeechKeyProvider,
  type SpeechLanguage,
  type SpeechModelStatus,
  type SpeechSettings,
  type SpeechSpeed,
  type SpeechVoice,
  speechModelSupportsLanguage,
  speechVoiceGender,
  VOICE_KEY_PROVIDER_NAMES,
  type VoiceGender,
  type XaiSpeechVoice,
} from "@openbot/contracts/ipc";
import { POKKA_MINI_MODEL_DIRECTORY, POKKA_MODEL_DIRECTORY } from "@openbot/contracts/speech-models";
import { sourceText } from "@openbot/i18n/source";
import { createOpenBotLogger } from "@openbot/logging";
import { Effect, Semaphore } from "effect";
import type { SpeechPreferenceStore } from "./speech-preference-store";
import { savedKeyError, type VoiceApiKeyStore } from "./voice-api-key-store";
import { type CloudSpeechRequest, type SpeechFetch, speakInCloud } from "./voice-cloud-speech";
import {
  POKKA_RUNTIME_LIBRARY,
  SPEECH_HOST_THREADS,
  SPEECH_SESSION_CONFIG,
  VOICE_RUNTIME_ADDON,
  VoiceModelService,
  VoiceOperationError,
} from "./voice-model-service";
import type { VoiceSpeechFailure, VoiceSpeechHostProcess, VoiceSpeechResponse } from "./voice-speech-protocol";

const logger = createOpenBotLogger("voice-speech-service");

const SPEECH_TIMEOUT_MS = 120_000;
const HOST_IDLE_MS = 60_000;
const FREQUENT_USE_IDLE_MS = 10 * 60_000;
const FREQUENT_USE_WINDOW_MS = 10 * 60_000;
const FREQUENT_USE_READINGS = 3;

const ELEVENLABS_VOICES_BY_GENDER = {
  female: ["alice", "jessica", "sarah"],
  male: ["chris", "eric", "george"],
} as const satisfies Record<VoiceGender, readonly ElevenLabsSpeechVoice[]>;

const XAI_VOICES_BY_GENDER = {
  female: ["eve", "ara"],
  male: ["leo", "rex"],
} as const satisfies Record<VoiceGender, readonly XaiSpeechVoice[]>;

function voiceForGender<Voice>(voices: Record<VoiceGender, readonly Voice[]>, voice: SpeechVoice): Voice {
  const choices = voices[speechVoiceGender(voice)];
  const chosen = choices[(Number(voice.slice(1)) - 1) % choices.length];
  if (chosen === undefined) throw new Error("Empty voice list.");
  return chosen;
}

interface VoiceSpeechEvents {
  modelStatus: [status: SpeechModelStatus];
}

interface VoiceSpeechServiceOptions {
  resourcesRoot: string;
  modelDirectory: string;
  preferences: SpeechPreferenceStore;
  spawnHost: () => VoiceSpeechHostProcess;
  apiKeys: { elevenlabs: VoiceApiKeyStore; xai: VoiceApiKeyStore };
  modelFetch?: SpeechFetch;
}

class HostFailure extends Error {
  constructor(readonly category: VoiceSpeechFailure | "host-exited") {
    super(category);
  }
}

interface LocalSpeechInput extends SpeechInput {
  language: SpeechLanguage | null;
  selectionSpeed?: SpeechSpeed;
  modelId?: LocalSpeechModelId;
}

interface PendingRequest {
  id: number;
  settle: (result: Effect.Effect<SpeechAudio, VoiceOperationError>) => void;
}

export class VoiceSpeechService extends EventEmitter<VoiceSpeechEvents> {
  readonly #addonPath: string;
  readonly #pokkaLibraryPath: string;
  readonly #models: Record<LocalSpeechModelId, VoiceModelService<LocalSpeechModelId>>;
  readonly #preferences: SpeechPreferenceStore;
  readonly #spawnHost: () => VoiceSpeechHostProcess;
  readonly #apiKeys: VoiceSpeechServiceOptions["apiKeys"];
  readonly #requests = Semaphore.makeUnsafe(1);
  #host: VoiceSpeechHostProcess | null = null;
  #hostModel: LocalSpeechModelId | null = null;
  #pending: PendingRequest | null = null;
  readonly #localModelRequests = new Map<LocalSpeechModelId, number>();
  #nextRequestId = 1;
  #idleTimer: NodeJS.Timeout | null = null;
  #keepLoadedModel: LocalSpeechModelId | null = null;
  readonly #modelReady = new Set<LocalSpeechModelId>();
  #recentReadings: number[] = [];

  constructor(options: VoiceSpeechServiceOptions) {
    super();
    this.#addonPath = join(options.resourcesRoot, "runtime", VOICE_RUNTIME_ADDON);
    this.#pokkaLibraryPath = join(options.resourcesRoot, "runtime", POKKA_RUNTIME_LIBRARY);
    this.#preferences = options.preferences;
    this.#spawnHost = options.spawnHost;
    this.#apiKeys = options.apiKeys;
    const baseModelDirectory = dirname(options.modelDirectory);
    const directories: Record<LocalSpeechModelId, string> = {
      [SPEECH_MODEL_ID]: options.modelDirectory,
      [POKKA_MINI_SPEECH_MODEL_ID]: join(baseModelDirectory, POKKA_MINI_MODEL_DIRECTORY),
      [POKKA_SPEECH_MODEL_ID]: join(baseModelDirectory, POKKA_MODEL_DIRECTORY),
    };
    this.#models = {
      [SPEECH_MODEL_ID]: this.#createModelService(SPEECH_MODEL_ID, directories[SPEECH_MODEL_ID], options.modelFetch),
      [POKKA_MINI_SPEECH_MODEL_ID]: this.#createModelService(
        POKKA_MINI_SPEECH_MODEL_ID,
        directories[POKKA_MINI_SPEECH_MODEL_ID],
        options.modelFetch,
      ),
      [POKKA_SPEECH_MODEL_ID]: this.#createModelService(
        POKKA_SPEECH_MODEL_ID,
        directories[POKKA_SPEECH_MODEL_ID],
        options.modelFetch,
      ),
    };
  }

  #createModelService(
    modelId: LocalSpeechModelId,
    directory: string,
    modelFetch: SpeechFetch | undefined,
  ): VoiceModelService<LocalSpeechModelId> {
    const service = new VoiceModelService<LocalSpeechModelId>({ modelId, directory, fetch: modelFetch });
    service.on("status", (status) => {
      if (this.#preferences.get().modelId === modelId) this.emit("modelStatus", status);
      const becameReady = status.phase === "ready" && !this.#modelReady.has(modelId);
      if (status.phase === "ready") this.#modelReady.add(modelId);
      else this.#modelReady.delete(modelId);
      if (becameReady && this.#keepLoadedModel === modelId) this.#loadIfKept();
    });
    return service;
  }

  #activeLocalModelId(): LocalSpeechModelId {
    const { modelId } = this.#preferences.get();
    return isLocalSpeechModelId(modelId) ? modelId : SPEECH_MODEL_ID;
  }

  #modelFor(modelId: LocalSpeechModelId): VoiceModelService<LocalSpeechModelId> {
    return this.#models[modelId];
  }

  noteSelectionReading(): void {
    this.#recentReadings = [...this.#recentReadings, Date.now()].slice(-FREQUENT_USE_READINGS);
  }

  setKeepLoaded(modelId: LocalSpeechModelId | null): void {
    if (this.#keepLoadedModel === modelId) return;
    this.#keepLoadedModel = modelId;
    if (!modelId) {
      if (!this.#pending) this.#scheduleIdleStop();
      return;
    }
    if (this.#hostModel === modelId) this.#cancelIdleStop();
    else this.#loadIfKept();
  }

  getSettings(): SpeechSettings {
    return this.#preferences.get();
  }

  readonly setSettings = Effect.fn("VoiceSpeech.setSettings")(function* (
    this: VoiceSpeechService,
    settings: SpeechSettings,
  ) {
    const before = this.#preferences.get().modelId;
    const saved = yield* this.#preferences.set(settings);
    if (saved.modelId !== before) {
      if (isLocalSpeechModelId(before) && (this.#localModelRequests.get(before) ?? 0) === 0)
        yield* this.#modelFor(before).cancel();
      if (!this.#pending && this.#hostModel !== this.#keepLoadedModel) {
        this.#stopHost();
        this.#loadIfKept();
      }
      yield* this.announceStatus();
    }
    return saved;
  }).bind(this);

  readonly getModelStatus = Effect.fn("VoiceSpeech.getModelStatus")(function* (this: VoiceSpeechService) {
    const modelId = this.#activeLocalModelId();
    return this.#cloudStatus() ?? this.#runtimeMissing(modelId) ?? (yield* this.#modelFor(modelId).getStatus());
  }).bind(this);

  readonly announceStatus = Effect.fn("VoiceSpeech.announceStatus")(function* (this: VoiceSpeechService) {
    const status = yield* this.getModelStatus();
    this.emit("modelStatus", status);
    return status;
  }).bind(this);

  readonly setXaiApiKey = Effect.fn("VoiceSpeech.setXaiApiKey")(function* (
    this: VoiceSpeechService,
    key: string | null,
  ) {
    yield* this.#apiKeys.xai
      .set(key)
      .pipe(Effect.mapError(({ cause }) => new VoiceOperationError({ cause: savedKeyError(cause, "xai") })));
    return yield* this.announceStatus();
  }).bind(this);

  readonly prepareLocalModel = Effect.fn("VoiceSpeech.prepareLocalModel")(function* (
    this: VoiceSpeechService,
    onDownload: () => void,
    modelId: LocalSpeechModelId = this.#activeLocalModelId(),
  ) {
    if (this.#runtimeMissing(modelId)) return "runtime" as const;
    const model = this.#modelFor(modelId);
    const local = yield* model.getStatus();
    if (local.phase === "ready") return "ready" as const;
    onDownload();
    const status = yield* Effect.acquireUseRelease(
      Effect.sync(() => {
        this.#localModelRequests.set(modelId, (this.#localModelRequests.get(modelId) ?? 0) + 1);
      }),
      () => model.prepare(),
      () =>
        Effect.sync(() => {
          const remaining = (this.#localModelRequests.get(modelId) ?? 1) - 1;
          if (remaining <= 0) this.#localModelRequests.delete(modelId);
          else this.#localModelRequests.set(modelId, remaining);
        }),
    );
    return status.phase === "ready" ? ("ready" as const) : ("model" as const);
  }).bind(this);

  readonly downloadModel = Effect.fn("VoiceSpeech.downloadModel")(function* (this: VoiceSpeechService) {
    const modelId = this.#activeLocalModelId();
    return this.#cloudStatus() ?? this.#runtimeMissing(modelId) ?? (yield* this.#modelFor(modelId).prepare());
  }).bind(this);

  readonly cancelModelDownload = Effect.fn("VoiceSpeech.cancelModelDownload")(function* (this: VoiceSpeechService) {
    const modelId = this.#activeLocalModelId();
    return this.#cloudStatus() ?? this.#runtimeMissing(modelId) ?? (yield* this.#modelFor(modelId).cancel());
  }).bind(this);

  readonly removeModel = Effect.fn("VoiceSpeech.removeModel")(function* (this: VoiceSpeechService) {
    const cloud = this.#cloudStatus();
    if (cloud) return cloud;
    const modelId = this.#activeLocalModelId();
    return yield* this.#requests.withPermit(this.#modelFor(modelId).remove(Effect.suspend(() => this.#endHost())));
  }).bind(this);

  readonly speak = Effect.fn("VoiceSpeech.speak")(function* (this: VoiceSpeechService, input: SpeechInput) {
    const settings = this.#preferences.get();
    if (input.localOnly && !isLocalSpeechModelId(settings.modelId))
      return yield* new VoiceOperationError({ cause: new Error(sourceText("error.voice.speech.failed")) });
    const cloud = cloudSpeechModel(settings.modelId);
    if (cloud) {
      return yield* this.speakCloud({
        model: cloud,
        text: input.text,
        language: input.language,
        elevenLabsVoice: input.voice
          ? voiceForGender(ELEVENLABS_VOICES_BY_GENDER, input.voice)
          : settings.elevenLabsVoice,
        xaiVoice: input.voice ? voiceForGender(XAI_VOICES_BY_GENDER, input.voice) : settings.xaiVoice,
      });
    }
    const modelId = isLocalSpeechModelId(settings.modelId) ? settings.modelId : SPEECH_MODEL_ID;
    const { language } = input;
    if (!speechModelSupportsLanguage(modelId, language))
      return yield* new VoiceOperationError({ cause: new Error(sourceText("error.voice.speech.failed")) });
    return yield* this.speakLocal({ ...input, language, modelId });
  }).bind(this);

  savedKeys(): Record<SpeechKeyProvider, boolean> {
    return { elevenlabs: Boolean(this.#apiKeys.elevenlabs.get()), xai: Boolean(this.#apiKeys.xai.get()) };
  }

  readonly speakCloud = Effect.fn("VoiceSpeech.speakCloud")(function* (
    this: VoiceSpeechService,
    input: Omit<CloudSpeechRequest, "key">,
  ) {
    const { provider } = input.model;
    const key = this.#apiKeys[provider].get();
    if (!key)
      return yield* new VoiceOperationError({
        cause: new Error(sourceText("error.voice.cloud.keyRequired", { provider: VOICE_KEY_PROVIDER_NAMES[provider] })),
      });
    const startedAt = Date.now();
    return yield* speakInCloud(fetch, { ...input, key }).pipe(
      Effect.tapError(() =>
        Effect.sync(() =>
          logger.warn(
            `${provider} speech of ${input.text.length} characters failed after ${Date.now() - startedAt}ms.`,
          ),
        ),
      ),
    );
  }).bind(this);

  readonly speakLocal = Effect.fn("VoiceSpeech.speakLocal")(function* (
    this: VoiceSpeechService,
    input: LocalSpeechInput,
  ) {
    const modelId = input.modelId ?? this.#activeLocalModelId();
    if (!speechModelSupportsLanguage(modelId, input.language))
      return yield* new VoiceOperationError({ cause: new Error(sourceText("error.voice.speech.failed")) });
    const voice = input.voice ?? this.#preferences.get().voice;
    const speakerId = SPEECH_VOICES.indexOf(voice);
    const startedAt = Date.now();
    const speech = Effect.gen({ self: this }, function* () {
      const status = this.#runtimeMissing(modelId) ?? (yield* this.#modelFor(modelId).getStatus());
      if (status.phase !== "ready")
        return yield* new VoiceOperationError({
          cause: new Error(status.message ?? sourceText("error.voice.speech.modelRequired")),
        });
      return yield* this.#request(input, modelId, voice, speakerId).pipe(
        Effect.mapError((error) => {
          logger.error(
            `Speech of ${input.text.length} characters failed after ${Date.now() - startedAt}ms.`,
            errorCategory(error.cause),
          );
          return new VoiceOperationError({ cause: userFacingError(error.cause) });
        }),
      );
    });
    return yield* this.#requests
      .withPermit(speech)
      .pipe(
        Effect.tap((audio) =>
          Effect.sync(() =>
            logger.info(
              `Speech of ${input.text.length} characters (${(audio.pcm.byteLength / 2 / audio.sampleRate).toFixed(1)}s) completed in ${Date.now() - startedAt}ms.`,
            ),
          ),
        ),
      );
  }).bind(this);

  readonly warm = Effect.fn("VoiceSpeech.warm")(function* (this: VoiceSpeechService) {
    const { modelId } = this.#preferences.get();
    if (isLocalSpeechModelId(modelId)) yield* this.#load(modelId);
  }).bind(this);

  readonly #load = Effect.fn("VoiceSpeech.load")(function* (this: VoiceSpeechService, modelId: LocalSpeechModelId) {
    const startedAt = Date.now();
    yield* this.#requests.withPermit(
      Effect.gen({ self: this }, function* () {
        const status = this.#runtimeMissing(modelId) ?? (yield* this.#modelFor(modelId).getStatus());
        if (status.phase !== "ready") return;
        yield* this.#request({ text: "", language: "en" }, modelId, this.#preferences.get().voice, 0, true).pipe(
          Effect.tap(() => Effect.sync(() => logger.info(`Speech model loaded in ${Date.now() - startedAt}ms.`))),
          Effect.catch((error) =>
            Effect.sync(() => logger.warn("Could not load the speech model in advance.", errorCategory(error.cause))),
          ),
        );
      }),
    );
  }).bind(this);

  readonly shutdown = Effect.fn("VoiceSpeech.shutdown")(function* (this: VoiceSpeechService) {
    this.#keepLoadedModel = null;
    this.#stopHost();
    for (const modelId of LOCAL_SPEECH_MODEL_IDS) yield* this.#models[modelId].shutdown();
  }, Effect.uninterruptible).bind(this);

  #cloudStatus(): SpeechModelStatus | null {
    const { modelId } = this.#preferences.get();
    const cloud = cloudSpeechModel(modelId);
    if (!cloud) return null;
    return this.#apiKeys[cloud.provider].get()
      ? { modelId, phase: "ready", progress: 100, message: null }
      : {
          modelId,
          phase: "missing",
          progress: null,
          message: sourceText("error.voice.cloud.keyRequired", {
            provider: VOICE_KEY_PROVIDER_NAMES[cloud.provider],
          }),
        };
  }

  #runtimeMissing(modelId: LocalSpeechModelId = this.#activeLocalModelId()): SpeechModelStatus | null {
    const requiredPath = isPokkaSpeechModelId(modelId) ? this.#pokkaLibraryPath : this.#addonPath;
    if (existsSync(requiredPath)) return null;
    const status: SpeechModelStatus = {
      modelId,
      phase: "error",
      progress: null,
      message: sourceText("error.voice.speech.runtimeUnavailable"),
    };
    if (this.#preferences.get().modelId === modelId) this.emit("modelStatus", status);
    return status;
  }

  #request(
    input: LocalSpeechInput,
    modelId: LocalSpeechModelId,
    voice: SpeechVoice,
    speakerId: number,
    loadOnly = false,
  ): Effect.Effect<SpeechAudio, VoiceOperationError> {
    return Effect.callback<SpeechAudio, VoiceOperationError>((resume) => {
      this.#cancelIdleStop();
      const host = this.#ensureHost();
      const id = this.#nextRequestId++;
      let settled = false;
      this.#pending = {
        id,
        settle: (result) => {
          settled = true;
          resume(result);
        },
      };
      const isPokka = isPokkaSpeechModelId(modelId);
      const language = isPokka ? (input.language ?? "auto") : (input.language ?? "en");
      this.#hostModel = modelId;
      host.send({
        id,
        engine: isPokka ? "pokka" : "supertonic",
        addonPath: this.#addonPath,
        ...(isPokka
          ? {
              pokkaLibraryPath: this.#pokkaLibraryPath,
              pokkaVoice: voice,
            }
          : {}),
        modelDirectory: this.#modelFor(modelId).directory,
        text: input.text,
        language,
        startOfVoiceReply: input.startOfVoiceReply === true,
        ...(input.selectionSpeed !== undefined ? { selectionSpeed: input.selectionSpeed } : {}),
        speakerId,
        loadOnly,
        numThreads: SPEECH_HOST_THREADS,
        sessionConfig: SPEECH_SESSION_CONFIG,
      });
      return Effect.sync(() => {
        if (this.#pending?.id === id) this.#pending = null;
        if (!settled && input.selectionSpeed === undefined) this.#stopHost();
      });
    }).pipe(
      Effect.timeoutOrElse({
        duration: SPEECH_TIMEOUT_MS,
        orElse: () => {
          this.#stopHost();
          return Effect.fail(new VoiceOperationError({ cause: new Error(sourceText("error.voice.speech.timedOut")) }));
        },
      }),
      Effect.ensuring(
        Effect.sync(() => {
          if (this.#host || loadOnly) this.#scheduleIdleStop();
          else this.#loadIfKept();
        }),
      ),
    );
  }

  #ensureHost(): VoiceSpeechHostProcess {
    if (this.#host) return this.#host;
    const host = this.#spawnHost();
    this.#host = host;
    host.onResponse((response) => {
      if (this.#host !== host) return;
      this.#settle(response.id, responseResult(response));
    });
    host.onExit(() => {
      if (this.#host !== host) return;
      this.#host = null;
      this.#hostModel = null;
      this.#cancelIdleStop();
      const pending = this.#pending;
      if (pending)
        this.#settle(pending.id, Effect.fail(new VoiceOperationError({ cause: new HostFailure("host-exited") })));
    });
    return host;
  }

  #settle(id: number, result: Effect.Effect<SpeechAudio, VoiceOperationError>): void {
    const pending = this.#pending;
    if (pending?.id !== id) return;
    this.#pending = null;
    pending.settle(result);
  }

  #scheduleIdleStop(): void {
    this.#cancelIdleStop();
    if (!this.#host) return;
    if (this.#keepLoadedModel !== null && this.#hostModel === this.#keepLoadedModel) return;
    this.#idleTimer = setTimeout(
      () => {
        this.#stopHost();
        this.#loadIfKept();
      },
      this.#usedOften() ? FREQUENT_USE_IDLE_MS : HOST_IDLE_MS,
    );
    this.#idleTimer.unref();
  }

  #usedOften(): boolean {
    const since = Date.now() - FREQUENT_USE_WINDOW_MS;
    return this.#recentReadings.filter((startedAt) => startedAt >= since).length >= FREQUENT_USE_READINGS;
  }

  #loadIfKept(): void {
    const modelId = this.#keepLoadedModel;
    if (modelId) void Effect.runPromise(this.#load(modelId)).catch(() => undefined);
  }

  #cancelIdleStop(): void {
    if (this.#idleTimer) clearTimeout(this.#idleTimer);
    this.#idleTimer = null;
  }

  #endHost(): Effect.Effect<void> {
    const host = this.#host;
    if (!host) return Effect.void;
    return Effect.callback<void>((resume) => {
      host.onExit(() => resume(Effect.void));
      this.#stopHost();
    });
  }

  #stopHost(): void {
    this.#cancelIdleStop();
    const host = this.#host;
    this.#host = null;
    this.#hostModel = null;
    host?.kill();
  }
}

function responseResult(response: VoiceSpeechResponse): Effect.Effect<SpeechAudio, VoiceOperationError> {
  if ("error" in response) return Effect.fail(new VoiceOperationError({ cause: new HostFailure(response.error) }));
  return Effect.succeed({ pcm: response.pcm, sampleRate: response.sampleRate });
}

function errorCategory(error: unknown): VoiceSpeechFailure | "host-exited" | "timeout" | "unknown" {
  if (error instanceof HostFailure) return error.category;
  if (error instanceof Error && error.message === sourceText("error.voice.speech.timedOut")) return "timeout";
  return "unknown";
}

function userFacingError(error: unknown): Error {
  if (error instanceof Error && error.message === sourceText("error.voice.speech.timedOut")) return error;
  if (error instanceof HostFailure && error.category === "runtime-unavailable")
    return new Error(sourceText("error.voice.speech.runtimeUnavailable"));
  return new Error(sourceText("error.voice.speech.failed"));
}
