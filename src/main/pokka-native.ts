import { createRequire } from "node:module";
import type * as Koffi from "koffi";
import type { VoiceSpeechFailure } from "./voice-speech-protocol";

const ERROR_BUFFER_BYTES = 512;
const POKKA_TEMP = 0.25;
const POKKA_SEED = 470;
const requireModule = createRequire(import.meta.url);

interface PokkaFfi {
  pokka_load: (bundleDir: string, backend: string, err: Buffer, errLen: number) => unknown;
  pokka_free: (handle: unknown) => void;
  pokka_free_samples: (ptr: unknown, len: number) => void;
  pokka_speak: (
    handle: unknown,
    text: string,
    lang: string,
    voice: string,
    variety: string,
    temp: number,
    seed: bigint,
    outSamples: unknown[],
    outLen: number[],
    outSampleRate: number[],
    err: Buffer,
    errLen: number,
  ) => number;
}

interface LoadedPokkaLibrary {
  path: string;
  koffi: typeof Koffi;
  ffi: PokkaFfi;
}

interface LoadedPokkaModel {
  key: string;
  library: LoadedPokkaLibrary;
  handle: unknown;
}

export class PokkaNativeFailure extends Error {
  readonly category: VoiceSpeechFailure;

  constructor(category: VoiceSpeechFailure, message?: string) {
    super(message ?? category);
    this.category = category;
  }
}

let loadedLibrary: LoadedPokkaLibrary | null = null;
let loadedModel: LoadedPokkaModel | null = null;

function readCString(buffer: Buffer): string {
  const zero = buffer.indexOf(0);
  return buffer.subarray(0, zero >= 0 ? zero : buffer.length).toString("utf8");
}

function loadLibrary(libraryPath: string): LoadedPokkaLibrary {
  if (loadedLibrary?.path === libraryPath) return loadedLibrary;
  try {
    const koffi: typeof Koffi = requireModule("koffi");
    const library = koffi.load(libraryPath);
    const ffi: PokkaFfi = {
      pokka_load: library.func("void* pokka_load(const char*, const char*, char*, size_t)"),
      pokka_free: library.func("void pokka_free(void*)"),
      pokka_free_samples: library.func("void pokka_free_samples(void*, size_t)"),
      pokka_speak: library.func(
        "int32_t pokka_speak(const void*, const char*, const char*, const char*, const char*, float, uint64_t, _Out_ void**, _Out_ size_t*, _Out_ uint32_t*, char*, size_t)",
      ),
    };
    loadedLibrary = { path: libraryPath, koffi, ffi };
    return loadedLibrary;
  } catch {
    throw new PokkaNativeFailure("runtime-unavailable");
  }
}

export function unloadPokka(): void {
  if (!loadedModel) return;
  const { library, handle } = loadedModel;
  loadedModel = null;
  library.ffi.pokka_free(handle);
}

function ensureModel(libraryPath: string, modelDirectory: string): { library: LoadedPokkaLibrary; handle: unknown } {
  const library = loadLibrary(libraryPath);
  const key = `${libraryPath}\n${modelDirectory}`;
  if (loadedModel?.key === key) return { library, handle: loadedModel.handle };
  unloadPokka();
  const err = Buffer.alloc(ERROR_BUFFER_BYTES);
  const handle = library.ffi.pokka_load(modelDirectory, "auto", err, err.length);
  if (!handle) throw new PokkaNativeFailure("model-load-failed", readCString(err) || "model-load-failed");
  loadedModel = { key, library, handle };
  return { library, handle };
}

export function speakWithPokka(input: {
  libraryPath: string;
  modelDirectory: string;
  text: string;
  language: string;
  voice: string;
  loadOnly: boolean;
}): { samples: Float32Array; sampleRate: number } {
  const { library, handle } = ensureModel(input.libraryPath, input.modelDirectory);
  if (input.loadOnly) return { samples: new Float32Array(0), sampleRate: 0 };
  const outSamples: unknown[] = [null];
  const outLen: number[] = [0];
  const outSampleRate: number[] = [24_000];
  const err = Buffer.alloc(ERROR_BUFFER_BYTES);
  const status = library.ffi.pokka_speak(
    handle,
    input.text,
    input.language,
    input.voice,
    "",
    POKKA_TEMP,
    BigInt(POKKA_SEED),
    outSamples,
    outLen,
    outSampleRate,
    err,
    err.length,
  );
  const ptr = outSamples[0];
  const length = outLen[0] ?? 0;
  const sampleRate = outSampleRate[0] ?? 24_000;
  if (status !== 0) {
    if (ptr && length > 0) library.ffi.pokka_free_samples(ptr, length);
    throw new PokkaNativeFailure("inference-failed", readCString(err) || "inference-failed");
  }
  if (!ptr || length <= 0) return { samples: new Float32Array(0), sampleRate };
  try {
    const decoded = library.koffi.decode(ptr, "float", length);
    const samples = decoded instanceof Float32Array ? new Float32Array(decoded) : Float32Array.from(decoded);
    return { samples, sampleRate };
  } finally {
    library.ffi.pokka_free_samples(ptr, length);
  }
}
