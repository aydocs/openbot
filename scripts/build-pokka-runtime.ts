import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";

const TARGETS = ["darwin-arm64", "darwin-x64", "win32-x64", "linux-x64", "linux-arm64"] as const;
export type PokkaTarget = (typeof TARGETS)[number];

interface PokkaReleaseArtifact {
  asset: string;
  sha256: string;
}

export interface PokkaRuntimeLock {
  schemaVersion: 1;
  recipeVersion: number;
  repository: string;
  commit: string;
  license: "Apache-2.0";
  licenseSha256: string;
  libraries: Record<PokkaTarget, string>;
  artifactRelease?: {
    repository: string;
    tag: string;
    inputDigest: string;
  };
  releaseArtifacts: Partial<Record<PokkaTarget, PokkaReleaseArtifact>>;
}

const SHA256_RE = /^[0-9a-f]{64}$/u;
const COMMIT_RE = /^[0-9a-f]{40}$/u;
const WINDOWS_RUST_FLAGS_VARIABLE = "CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_RUSTFLAGS";
const STATIC_C_RUNTIME_FLAG = "-C target-feature=+crt-static";

const POKKA_CAPI_CARGO_TOML = `[package]
name = "pokka-capi"
version = "0.1.0"
edition = "2021"
license = "Apache-2.0"

[lib]
name = "pokka"
crate-type = ["cdylib"]

[features]
default = ["parallel"]
parallel = ["pokka-core/parallel"]
wgpu-gpu = ["pokka-core/wgpu-gpu"]

[dependencies]
pokka-core = { path = "../pokka-core", default-features = false }
`;

const POKKA_CAPI_LIB_RS = `use pokka_core::{
    chunking, default_chunk_max_steps, short_chunk_silence_samples, ChunkAccumulator, GenParams,
    PokkaFrontend, Runtime, DEFAULT_FADE_SAMPLES, DEFAULT_MAX_PAUSE_SAMPLES, SAMPLE_RATE,
};
use std::any::Any;
use std::collections::HashMap;
use std::ffi::CStr;
use std::os::raw::c_char;
use std::panic::{catch_unwind, AssertUnwindSafe};
use std::ptr;

pub struct PokkaHandle {
    runtime: Runtime,
    frontend: PokkaFrontend,
}

fn panic_message(payload: Box<dyn Any + Send>) -> String {
    if let Some(msg) = payload.downcast_ref::<&str>() {
        (*msg).to_string()
    } else if let Some(msg) = payload.downcast_ref::<String>() {
        msg.clone()
    } else {
        "Pokka runtime panicked.".to_string()
    }
}

unsafe fn write_err(err: *mut c_char, err_len: usize, msg: &str) {
    if err.is_null() || err_len == 0 {
        return;
    }
    let bytes = msg.as_bytes();
    let copy_len = bytes.len().min(err_len - 1);
    ptr::copy_nonoverlapping(bytes.as_ptr(), err as *mut u8, copy_len);
    *err.add(copy_len) = 0;
}

unsafe fn read_cstr<'a>(ptr: *const c_char) -> Option<&'a str> {
    if ptr.is_null() {
        return None;
    }
    CStr::from_ptr(ptr).to_str().ok()
}

#[no_mangle]
pub unsafe extern "C" fn pokka_load(
    bundle_dir: *const c_char,
    backend: *const c_char,
    err: *mut c_char,
    err_len: usize,
) -> *mut PokkaHandle {
    match catch_unwind(AssertUnwindSafe(|| {
        let dir = match read_cstr(bundle_dir) {
            Some(s) if !s.is_empty() => s,
            _ => {
                write_err(err, err_len, "Invalid bundle directory.");
                return ptr::null_mut();
            }
        };
        let backend_str = read_cstr(backend).filter(|s| !s.is_empty()).unwrap_or("auto");
        let runtime = match Runtime::new(dir, true, backend_str) {
            Ok(r) => r,
            Err(e) => {
                write_err(err, err_len, &e);
                return ptr::null_mut();
            }
        };
        let frontend = match PokkaFrontend::from_bundle_dir(dir) {
            Ok(f) => f,
            Err(e) => {
                write_err(err, err_len, &e);
                return ptr::null_mut();
            }
        };
        Box::into_raw(Box::new(PokkaHandle { runtime, frontend }))
    })) {
        Ok(handle) => handle,
        Err(payload) => {
            write_err(err, err_len, &panic_message(payload));
            ptr::null_mut()
        }
    }
}

#[no_mangle]
pub unsafe extern "C" fn pokka_free(handle: *mut PokkaHandle) {
    if !handle.is_null() {
        let _ = catch_unwind(AssertUnwindSafe(|| {
            drop(Box::from_raw(handle));
        }));
    }
}

#[no_mangle]
pub unsafe extern "C" fn pokka_free_samples(ptr: *mut f32, len: usize) {
    if !ptr.is_null() && len > 0 {
        let _ = catch_unwind(AssertUnwindSafe(|| {
            drop(Box::from_raw(ptr::slice_from_raw_parts_mut(ptr, len)));
        }));
    }
}

#[no_mangle]
pub unsafe extern "C" fn pokka_speak(
    handle: *const PokkaHandle,
    text: *const c_char,
    lang: *const c_char,
    voice: *const c_char,
    variety: *const c_char,
    temp: f32,
    seed: u64,
    out_samples: *mut *mut f32,
    out_len: *mut usize,
    out_sample_rate: *mut u32,
    err: *mut c_char,
    err_len: usize,
) -> i32 {
    match catch_unwind(AssertUnwindSafe(|| {
        if handle.is_null() || out_samples.is_null() || out_len.is_null() || out_sample_rate.is_null() {
            write_err(err, err_len, "Null pointer argument.");
            return -1;
        }
        *out_samples = ptr::null_mut();
        *out_len = 0;
        *out_sample_rate = SAMPLE_RATE as u32;

        let text_str = match read_cstr(text) {
            Some(s) => s,
            None => {
                write_err(err, err_len, "Invalid UTF-8 text.");
                return -1;
            }
        };
        let raw_lang = read_cstr(lang).filter(|s| !s.is_empty()).unwrap_or("auto");
        let lang_str = if raw_lang == "auto" {
            pokka_core::language::detect(text_str).unwrap_or("en")
        } else {
            raw_lang
        };
        let voice_opt = read_cstr(voice).filter(|s| !s.is_empty());
        let variety_opt = read_cstr(variety).filter(|s| !s.is_empty());
        let eff_var = variety_opt.or((lang_str == "en").then_some("en-US"));
        let mapped_voice = match (lang_str, voice_opt) {
            ("en", Some("F1")) => Some("en-us-f"),
            ("en", Some("F2")) => Some("en-us-f2"),
            ("en", Some("F3")) => Some("en-gb-f"),
            ("en", Some("F4")) => Some("en-intl-f"),
            ("en", Some("F5")) => Some("en-us-f"),
            ("en", Some("M1")) => Some("en-us-m"),
            ("en", Some("M2")) => Some("en-us-m2"),
            ("en", Some("M3")) => Some("en-gb-m"),
            ("en", Some("M4")) => Some("en-au-m"),
            ("en", Some("M5")) => Some("en-intl-m"),
            ("es", Some(v)) if v.starts_with('M') => Some("es-m"),
            ("hi", Some(v)) if v.starts_with('M') => Some("hi-m"),
            ("ja", Some(v)) if v.starts_with('F') => Some("ja-f"),
            ("ko", Some(v)) if v.starts_with('F') => Some("ko-f"),
            ("ru", Some(v)) if v.starts_with('F') => Some("ru-f"),
            (_, Some(v)) if (v.starts_with('F') || v.starts_with('M')) && v.len() == 2 => Some(lang_str),
            (_, other) => other,
        };
        let voice_key = mapped_voice.unwrap_or(lang_str);

        let h = &*handle;
        let (_, v_lat) = match h.runtime.resolve_voice(voice_key, eff_var) {
            Ok(v) => v,
            Err(_) => match h.runtime.resolve_voice(lang_str, eff_var) {
                Ok(v) => v,
                Err(e) => {
                    write_err(err, err_len, &e);
                    return -1;
                }
            },
        };

        let max_tok = chunking::default_max_tokens(lang_str);
        let mut encode_cache: HashMap<String, Vec<u32>> = HashMap::new();
        let count = |s: &str| -> Result<usize, String> {
            if let Some(ids) = encode_cache.get(s) {
                return Ok(ids.len());
            }
            let ids = h.frontend.encode(lang_str, s, eff_var);
            let len = ids.len();
            encode_cache.insert(s.to_string(), ids);
            Ok(len)
        };
        let plan = match chunking::split_chunks(text_str, max_tok, true, 25, false, count) {
            Ok(p) => p,
            Err(e) => {
                write_err(err, err_len, &e);
                return -1;
            }
        };

        let mut acc = ChunkAccumulator::new(DEFAULT_FADE_SAMPLES, Some(DEFAULT_MAX_PAUSE_SAMPLES));
        let n_chunks = plan.len();
        for (ci, chunk) in plan.into_iter().enumerate() {
            let toks = match encode_cache.remove(&chunk.text) {
                Some(ids) => ids,
                None => h.frontend.encode(lang_str, &chunk.text, eff_var),
            };
            if toks.is_empty() {
                continue;
            }
            let max_sil = short_chunk_silence_samples(&chunk.text, toks.len());
            let params = GenParams {
                temp: if temp.is_finite() && temp >= 0.0 { temp } else { 0.25 },
                max_steps: default_chunk_max_steps(toks.len()),
                chunk_frames: 8,
                seed: seed + ci as u64,
                ..GenParams::default()
            };
            let (w_raw, _st, _cap) = match h.runtime.synthesize_with_attn(&toks, v_lat, &params, max_sil, false) {
                Ok(res) => res,
                Err(e) => {
                    write_err(err, err_len, &e);
                    return -1;
                }
            };
            acc.push_chunk(&w_raw, None, &[], chunk.paragraph_end, ci + 1 == n_chunks);
        }

        let boxed = acc.pcm.into_boxed_slice();
        let len = boxed.len();
        let ptr = if len == 0 {
            ptr::null_mut()
        } else {
            Box::into_raw(boxed) as *mut f32
        };
        *out_samples = ptr;
        *out_len = len;
        *out_sample_rate = SAMPLE_RATE as u32;
        0
    })) {
        Ok(status) => status,
        Err(payload) => {
            write_err(err, err_len, &panic_message(payload));
            -1
        }
    }
}
`;

function expectNonEmptyString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.length === 0) throw new Error(`Invalid Pokka lock field: ${field}.`);
  return value;
}

function expectMatch(value: unknown, pattern: RegExp, field: string): string {
  const text = expectNonEmptyString(value, field);
  if (!pattern.test(text)) throw new Error(`Invalid Pokka lock field: ${field}.`);
  return text;
}

function parseReleaseArtifact(entry: unknown, key: string): PokkaReleaseArtifact {
  if (typeof entry !== "object" || entry === null || !("asset" in entry) || !("sha256" in entry)) {
    throw new Error(`Invalid Pokka lock field: releaseArtifacts.${key}.`);
  }
  return {
    asset: expectNonEmptyString(entry.asset, `releaseArtifacts.${key}.asset`),
    sha256: expectMatch(entry.sha256, SHA256_RE, `releaseArtifacts.${key}.sha256`),
  };
}

function parsePokkaRuntimeLock(raw: unknown): PokkaRuntimeLock {
  if (
    typeof raw !== "object" ||
    raw === null ||
    !("schemaVersion" in raw) ||
    !("recipeVersion" in raw) ||
    !("repository" in raw) ||
    !("commit" in raw) ||
    !("license" in raw) ||
    !("licenseSha256" in raw) ||
    !("libraries" in raw) ||
    !("releaseArtifacts" in raw)
  ) {
    throw new Error("Pokka lock file is missing required fields.");
  }
  if (raw.schemaVersion !== 1) throw new Error("Unsupported Pokka lock schemaVersion.");
  if (typeof raw.recipeVersion !== "number" || !Number.isInteger(raw.recipeVersion) || raw.recipeVersion <= 0) {
    throw new Error("Invalid Pokka lock field: recipeVersion.");
  }
  const repository = expectNonEmptyString(raw.repository, "repository");
  new URL(repository);
  const commit = expectMatch(raw.commit, COMMIT_RE, "commit");
  if (raw.license !== "Apache-2.0") throw new Error("Invalid Pokka lock field: license.");
  const licenseSha256 = expectMatch(raw.licenseSha256, SHA256_RE, "licenseSha256");
  const rawLibraries = raw.libraries;
  if (
    typeof rawLibraries !== "object" ||
    rawLibraries === null ||
    !("darwin-arm64" in rawLibraries) ||
    !("darwin-x64" in rawLibraries) ||
    !("win32-x64" in rawLibraries) ||
    !("linux-x64" in rawLibraries) ||
    !("linux-arm64" in rawLibraries)
  ) {
    throw new Error("Invalid Pokka lock field: libraries.");
  }
  const libraries: Record<PokkaTarget, string> = {
    "darwin-arm64": expectNonEmptyString(rawLibraries["darwin-arm64"], "libraries.darwin-arm64"),
    "darwin-x64": expectNonEmptyString(rawLibraries["darwin-x64"], "libraries.darwin-x64"),
    "win32-x64": expectNonEmptyString(rawLibraries["win32-x64"], "libraries.win32-x64"),
    "linux-x64": expectNonEmptyString(rawLibraries["linux-x64"], "libraries.linux-x64"),
    "linux-arm64": expectNonEmptyString(rawLibraries["linux-arm64"], "libraries.linux-arm64"),
  };
  let artifactRelease: PokkaRuntimeLock["artifactRelease"];
  if ("artifactRelease" in raw && raw.artifactRelease !== undefined) {
    const rel = raw.artifactRelease;
    if (
      typeof rel !== "object" ||
      rel === null ||
      !("repository" in rel) ||
      !("tag" in rel) ||
      !("inputDigest" in rel)
    ) {
      throw new Error("Invalid Pokka lock field: artifactRelease.");
    }
    artifactRelease = {
      repository: expectNonEmptyString(rel.repository, "artifactRelease.repository"),
      tag: expectNonEmptyString(rel.tag, "artifactRelease.tag"),
      inputDigest: expectMatch(rel.inputDigest, SHA256_RE, "artifactRelease.inputDigest"),
    };
  }
  const rawArtifacts = raw.releaseArtifacts;
  if (typeof rawArtifacts !== "object" || rawArtifacts === null || Array.isArray(rawArtifacts)) {
    throw new Error("Invalid Pokka lock field: releaseArtifacts.");
  }
  const releaseArtifacts: Partial<Record<PokkaTarget, PokkaReleaseArtifact>> = {};
  for (const [key, entry] of Object.entries(rawArtifacts)) {
    if (!isPokkaTarget(key)) throw new Error(`Invalid Pokka lock field: releaseArtifacts.${key}.`);
    releaseArtifacts[key] = parseReleaseArtifact(entry, key);
  }
  return {
    schemaVersion: 1,
    recipeVersion: raw.recipeVersion,
    repository,
    commit,
    license: "Apache-2.0",
    licenseSha256,
    libraries,
    ...(artifactRelease ? { artifactRelease } : {}),
    releaseArtifacts,
  };
}

export function isPokkaTarget(value: string): value is PokkaTarget {
  return TARGETS.some((target) => target === value);
}

export async function loadPokkaRuntimeLock(root = process.cwd()): Promise<PokkaRuntimeLock> {
  return parsePokkaRuntimeLock(JSON.parse(await readFile(resolve(root, "pokka-runtime.lock.json"), "utf8")));
}

export function createPokkaInputDigest(lock: PokkaRuntimeLock): string {
  return createHash("sha256")
    .update(JSON.stringify({ recipeVersion: lock.recipeVersion, repository: lock.repository, commit: lock.commit }))
    .digest("hex");
}

function sha256Buffer(buffer: Buffer): string {
  return createHash("sha256").update(buffer).digest("hex");
}

function libraryExtension(platform: NodeJS.Platform): ".dylib" | ".dll" | ".so" {
  if (platform === "darwin") return ".dylib";
  if (platform === "win32") return ".dll";
  return ".so";
}

function hostTarget(): PokkaTarget {
  const key = `${process.platform}-${process.arch}`;
  if (isPokkaTarget(key)) return key;
  throw new Error(`Unsupported Pokka target: ${key}.`);
}

function cargoToolchainArgs(): string[] {
  try {
    const version = execFileSync("rustc", ["--version"], { encoding: "utf8" });
    const match = /rustc\s+(\d+)\.(\d+)/u.exec(version);
    if (match && (Number(match[1]) > 1 || Number(match[2]) >= 94)) return [];
    const toolchains = execFileSync("rustup", ["toolchain", "list"], { encoding: "utf8" })
      .split("\n")
      .map((line) => line.trim().split(/\s+/u)[0] ?? "")
      .filter((name) => {
        const m = /^(\d+)\.(\d+)/u.exec(name);
        return m !== null && (Number(m[1]) > 1 || Number(m[2]) >= 94);
      })
      .sort()
      .reverse();
    if (toolchains[0]) return [`+${toolchains[0]}`];
  } catch {
    return [];
  }
  return [];
}

export async function buildPokkaSharedLibrary(outputPath: string, root = process.cwd()): Promise<string> {
  const lock = await loadPokkaRuntimeLock(root);
  const workRoot = await mkdtemp(join(tmpdir(), "openbot-pokka-build-"));
  try {
    const repoDir = join(workRoot, "pokka");
    execFileSync(
      "git",
      [
        "clone",
        "-c",
        "core.autocrlf=false",
        "--depth",
        "1",
        "--filter=blob:none",
        "--sparse",
        lock.repository,
        repoDir,
      ],
      { stdio: "inherit" },
    );
    execFileSync("git", ["-C", repoDir, "fetch", "--depth", "1", "origin", lock.commit], { stdio: "inherit" });
    execFileSync("git", ["-C", repoDir, "checkout", "--detach", lock.commit], { stdio: "inherit" });
    execFileSync(
      "git",
      [
        "-C",
        repoDir,
        "sparse-checkout",
        "set",
        "--no-cone",
        "/LICENSE",
        "/rust/Cargo.toml",
        "/rust/Cargo.lock",
        "/rust/pokka-core/**",
      ],
      { stdio: "inherit" },
    );
    const head = execFileSync("git", ["-C", repoDir, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    if (head !== lock.commit) throw new Error(`Expected Pokka commit ${lock.commit}, found ${head}.`);
    const licenseHash = sha256Buffer(await readFile(join(repoDir, "LICENSE")));
    if (licenseHash !== lock.licenseSha256) throw new Error("Pokka LICENSE SHA-256 mismatch.");

    const rustDir = join(repoDir, "rust");
    const coreLibPath = join(rustDir, "pokka-core", "src", "lib.rs");
    const coreLib = await readFile(coreLibPath, "utf8");
    await writeFile(
      coreLibPath,
      `#![allow(stable_features)]\n#![cfg_attr(target_arch = "aarch64", feature(stdarch_neon_dotprod))]\n${coreLib}`,
    );
    const capiDir = join(rustDir, "pokka-capi");
    await mkdir(join(capiDir, "src"), { recursive: true });
    await writeFile(join(capiDir, "Cargo.toml"), POKKA_CAPI_CARGO_TOML);
    await writeFile(join(capiDir, "src", "lib.rs"), POKKA_CAPI_LIB_RS);
    const workspaceCargoPath = join(rustDir, "Cargo.toml");
    await writeFile(
      workspaceCargoPath,
      `[workspace]\nresolver = "2"\nmembers = ["pokka-core", "pokka-capi"]\n\n[profile.release]\nopt-level = 3\nlto = "thin"\ncodegen-units = 1\n`,
    );

    const features = process.platform === "darwin" && process.arch === "arm64" ? "parallel,wgpu-gpu" : "parallel";
    const targetDir = join(workRoot, "cargo-target");
    const env: NodeJS.ProcessEnv = { ...process.env, RUSTC_BOOTSTRAP: "1" };
    if (process.platform === "win32") {
      const existing = env[WINDOWS_RUST_FLAGS_VARIABLE] ?? "";
      env[WINDOWS_RUST_FLAGS_VARIABLE] = existing.includes(STATIC_C_RUNTIME_FLAG)
        ? existing
        : [existing, STATIC_C_RUNTIME_FLAG].filter(Boolean).join(" ");
    }
    const stdout = execFileSync(
      "cargo",
      [
        ...cargoToolchainArgs(),
        "build",
        "--release",
        "-p",
        "pokka-capi",
        "--features",
        features,
        "--lib",
        "--message-format=json-render-diagnostics",
        "--target-dir",
        targetDir,
      ],
      {
        cwd: rustDir,
        encoding: "utf8",
        env,
        stdio: ["ignore", "pipe", "inherit"],
      },
    );
    const extension = libraryExtension(process.platform);
    let builtPath: string | undefined;
    for (const line of stdout.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("{")) continue;
      const event = JSON.parse(trimmed);
      if (
        typeof event === "object" &&
        event !== null &&
        "reason" in event &&
        event.reason === "compiler-artifact" &&
        "target" in event &&
        typeof event.target === "object" &&
        event.target !== null &&
        "name" in event.target &&
        event.target.name === "pokka" &&
        "kind" in event.target &&
        Array.isArray(event.target.kind) &&
        event.target.kind.includes("cdylib") &&
        "filenames" in event &&
        Array.isArray(event.filenames)
      ) {
        for (const candidate of event.filenames) {
          if (typeof candidate === "string" && candidate.endsWith(extension) && existsSync(candidate)) {
            builtPath = candidate;
          }
        }
      }
    }
    if (!builtPath) throw new Error(`Unable to find built Pokka shared library (${extension}) in ${targetDir}.`);
    await mkdir(resolve(outputPath, ".."), { recursive: true });
    copyFileSync(builtPath, outputPath);
    if (process.platform === "darwin") {
      execFileSync("install_name_tool", ["-id", `@rpath/${basename(outputPath)}`, outputPath], { stdio: "inherit" });
    }
    return sha256Buffer(await readFile(outputPath));
  } finally {
    await rm(workRoot, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  const lock = await loadPokkaRuntimeLock();
  const target = hostTarget();
  const outputDirectory = resolve("build/pokka-runtime", target);
  const libraryName = lock.libraries[target];
  const outputPath = join(outputDirectory, libraryName);
  const sha256 = await buildPokkaSharedLibrary(outputPath);
  if (!existsSync(outputPath)) throw new Error(`Expected Pokka output at ${outputPath}.`);
  await writeFile(join(outputDirectory, `${libraryName}.sha256`), `${sha256}  ${libraryName}\n`);
  process.stdout.write(`Built ${outputPath} (sha256: ${sha256})\n`);
}
