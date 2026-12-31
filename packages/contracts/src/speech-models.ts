export interface SpeechModelFile {
  name: string;
  url: string;
  bytes: number;
  sha256: string;
}

const PARAKEET_MODEL_REVISION = "1b9656b62082e659d631466eedad15e7fa75b2e0";
const PARAKEET_MODEL_BASE_URL = `https://huggingface.co/csukuangfj/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8/resolve/${PARAKEET_MODEL_REVISION}`;

export const PARAKEET_MODEL_DIRECTORY = "parakeet-tdt-0.6b-v3-int8";

export const PARAKEET_MODEL_FILES: readonly SpeechModelFile[] = [
  {
    name: "encoder.int8.onnx",
    url: `${PARAKEET_MODEL_BASE_URL}/encoder.int8.onnx`,
    bytes: 653_312_901,
    sha256: "75746d7d8c3c386eb12e4a853f97bc821c577f2635aba078777ed3466c5dfd2f",
  },
  {
    name: "decoder.int8.onnx",
    url: `${PARAKEET_MODEL_BASE_URL}/decoder.int8.onnx`,
    bytes: 11_845_274,
    sha256: "0222a86147299d4dee90edf95b6d13827edb42ad8b7c9cf0b2582f030937c0b5",
  },
  {
    name: "joiner.int8.onnx",
    url: `${PARAKEET_MODEL_BASE_URL}/joiner.int8.onnx`,
    bytes: 6_355_277,
    sha256: "cbd02f3696e9944970111fb439d9c3fd365a80374565f13f2b9c7007d253fc98",
  },
  {
    name: "tokens.txt",
    url: `${PARAKEET_MODEL_BASE_URL}/tokens.txt`,
    bytes: 93_939,
    sha256: "d58544679ea4bc6ac563d1f545eb7d474bd6cfa467f0a6e2c1dc1c7d37e3c35d",
  },
];

const PARAKEET_UNIFIED_MODEL_REVISION = "8c3a10fb13408c7a7054f6898958bf1c64a8d6c7";
const PARAKEET_UNIFIED_MODEL_BASE_URL = `https://huggingface.co/csukuangfj2/sherpa-onnx-nemo-parakeet-unified-en-0.6b-int8-non-streaming/resolve/${PARAKEET_UNIFIED_MODEL_REVISION}`;

export const PARAKEET_UNIFIED_MODEL_DIRECTORY = "parakeet-unified-en-0.6b-int8";

export const PARAKEET_UNIFIED_MODEL_FILES: readonly SpeechModelFile[] = [
  {
    name: "encoder.int8.onnx",
    url: `${PARAKEET_UNIFIED_MODEL_BASE_URL}/encoder.int8.onnx`,
    bytes: 654_040_552,
    sha256: "6716910b7a0833997fec7a410494c995d70124001a0e9b66d6370d6aced577e0",
  },
  {
    name: "decoder.int8.onnx",
    url: `${PARAKEET_UNIFIED_MODEL_BASE_URL}/decoder.int8.onnx`,
    bytes: 7_257_753,
    sha256: "a5e223392c90e75f8144cdb5eb95af7625db389e39edef2bd1a9c872b3298fe6",
  },
  {
    name: "joiner.int8.onnx",
    url: `${PARAKEET_UNIFIED_MODEL_BASE_URL}/joiner.int8.onnx`,
    bytes: 1_735_860,
    sha256: "869f43f7d24595c55581ad3bf249a935fb8a71389fbdaa7504b9f46f93140f8a",
  },
  {
    name: "tokens.txt",
    url: `${PARAKEET_UNIFIED_MODEL_BASE_URL}/tokens.txt`,
    bytes: 8_952,
    sha256: "dc0b4584ab2e4ddbf888425c076c61b736e7356a015250db7d307e6f1a8188ff",
  },
];

const QWEN3_ASR_MODEL_REVISION = "68818b2313fe77bd06f6a7c5068ff3ef59d02b8a";
const QWEN3_ASR_MODEL_BASE_URL = `https://huggingface.co/csukuangfj2/sherpa-onnx-qwen3-asr-0.6B-int8-2026-03-25/resolve/${QWEN3_ASR_MODEL_REVISION}`;

export const QWEN3_ASR_MODEL_DIRECTORY = "qwen3-asr-0.6b-int8-2026-03-25";

export const QWEN3_ASR_MODEL_FILES: readonly SpeechModelFile[] = [
  {
    name: "conv_frontend.onnx",
    url: `${QWEN3_ASR_MODEL_BASE_URL}/conv_frontend.onnx`,
    bytes: 44_148_281,
    sha256: "d22dc4423e0940e49884e903d2ea2f7e5567c14fc1aed97e4e26d6b8f208ef9e",
  },
  {
    name: "encoder.int8.onnx",
    url: `${QWEN3_ASR_MODEL_BASE_URL}/encoder.int8.onnx`,
    bytes: 182_491_662,
    sha256: "60748d3e6744a57c9c91e1b17424a6c2990567e8adceb0783940c03ed98fa9d9",
  },
  {
    name: "decoder.int8.onnx",
    url: `${QWEN3_ASR_MODEL_BASE_URL}/decoder.int8.onnx`,
    bytes: 755_914_231,
    sha256: "4f6885be5959ae26af3089d38ee7972c5fafbeeb1cf8d5e76eab6d8b61ca5771",
  },
  {
    name: "vocab.json",
    url: `${QWEN3_ASR_MODEL_BASE_URL}/tokenizer/vocab.json`,
    bytes: 2_776_833,
    sha256: "ca10d7e9fb3ed18575dd1e277a2579c16d108e32f27439684afa0e10b1440910",
  },
  {
    name: "merges.txt",
    url: `${QWEN3_ASR_MODEL_BASE_URL}/tokenizer/merges.txt`,
    bytes: 1_671_853,
    sha256: "8831e4f1a044471340f7c0a83d7bd71306a5b867e95fd870f74d0c5308a904d5",
  },
  {
    name: "tokenizer_config.json",
    url: `${QWEN3_ASR_MODEL_BASE_URL}/tokenizer/tokenizer_config.json`,
    bytes: 12_487,
    sha256: "4942d005604266809309cabc9f4e9cb89ce855d59b14681fdc0e1cc62ea26c4c",
  },
];

const WHISPER_TURBO_MODEL_REVISION = "2ca6ff69fc878651b770880507669577ac41c2ff";
const WHISPER_TURBO_MODEL_BASE_URL = `https://huggingface.co/csukuangfj/sherpa-onnx-whisper-turbo/resolve/${WHISPER_TURBO_MODEL_REVISION}`;

export const WHISPER_TURBO_MODEL_DIRECTORY = "whisper-turbo-int8";

export const WHISPER_TURBO_MODEL_FILES: readonly SpeechModelFile[] = [
  {
    name: "turbo-encoder.int8.onnx",
    url: `${WHISPER_TURBO_MODEL_BASE_URL}/turbo-encoder.int8.onnx`,
    bytes: 674_716_297,
    sha256: "b02dcdf54f348741e93fe732b67d933c8dcb6735655f710640143081db38878b",
  },
  {
    name: "turbo-decoder.onnx",
    url: `${WHISPER_TURBO_MODEL_BASE_URL}/turbo-decoder.onnx`,
    bytes: 636_209_532,
    sha256: "b24db5d90fa230c5eaa6b823d74862ced9e0d1dc3e01ec46601968e8db0e09ec",
  },
  {
    name: "turbo-tokens.txt",
    url: `${WHISPER_TURBO_MODEL_BASE_URL}/turbo-tokens.txt`,
    bytes: 816_730,
    sha256: "b34b360dbb493e781e479794586d661700670d65564001f23024971d1f2fa126",
  },
];

const PARAKEET_ULTRA_MODEL_REVISION = "b86784a3a5356cbd126f710b61cd90c5fe5898f1";
const PARAKEET_ULTRA_MODEL_BASE_URL = `https://huggingface.co/tpmaerk/parakeet-ultra-sherpa-onnx-int8/resolve/${PARAKEET_ULTRA_MODEL_REVISION}`;

export const PARAKEET_ULTRA_MODEL_DIRECTORY = "parakeet-ultra-int8";

export const PARAKEET_ULTRA_MODEL_FILES: readonly SpeechModelFile[] = [
  {
    name: "encoder.int8.onnx",
    url: `${PARAKEET_ULTRA_MODEL_BASE_URL}/encoder.int8.onnx`,
    bytes: 652_282_347,
    sha256: "f4d06712d32431b1718eceba2153c314ac4425e8fe708a3534f5e56c5ad53697",
  },
  {
    name: "decoder.int8.onnx",
    url: `${PARAKEET_ULTRA_MODEL_BASE_URL}/decoder.int8.onnx`,
    bytes: 11_845_275,
    sha256: "94373c6405c8149d1c9d1e9862514e0e3e88dab1c7de18fac9d5df9c6ba5efdd",
  },
  {
    name: "joiner.int8.onnx",
    url: `${PARAKEET_ULTRA_MODEL_BASE_URL}/joiner.int8.onnx`,
    bytes: 6_355_277,
    sha256: "8a71aaccfdba3d451775507a889afd2257d2e754463fd81095a8c8f290f924c2",
  },
  {
    name: "tokens.txt",
    url: `${PARAKEET_ULTRA_MODEL_BASE_URL}/tokens.txt`,
    bytes: 93_939,
    sha256: "d58544679ea4bc6ac563d1f545eb7d474bd6cfa467f0a6e2c1dc1c7d37e3c35d",
  },
];

const ZIPFORMER_THAI_MODEL_REVISION = "e33c75c3e75fd0830acec75bc41f4e5d711bbec9";
const ZIPFORMER_THAI_MODEL_BASE_URL = `https://huggingface.co/yfyeung/icefall-asr-gigaspeech2-th-zipformer-2024-06-20/resolve/${ZIPFORMER_THAI_MODEL_REVISION}`;

export const ZIPFORMER_THAI_MODEL_DIRECTORY = "zipformer-thai-2024-06-20";

export const ZIPFORMER_THAI_MODEL_FILES: readonly SpeechModelFile[] = [
  {
    name: "encoder.int8.onnx",
    url: `${ZIPFORMER_THAI_MODEL_BASE_URL}/exp/encoder-epoch-12-avg-5.int8.onnx`,
    bytes: 154_671_320,
    sha256: "9ceb14519103b854bafb41b952ac0aaedc037825c9d5aa991a8849f93d8cfc7d",
  },
  {
    name: "decoder.onnx",
    url: `${ZIPFORMER_THAI_MODEL_BASE_URL}/exp/decoder-epoch-12-avg-5.onnx`,
    bytes: 5_165_084,
    sha256: "21ebb9302e1c72b352a4d14a4ae2cf0364dc741d1007dded5110e720b6e17ef4",
  },
  {
    name: "joiner.int8.onnx",
    url: `${ZIPFORMER_THAI_MODEL_BASE_URL}/exp/joiner-epoch-12-avg-5.int8.onnx`,
    bytes: 1_033_417,
    sha256: "6ee983924b39ed7d5a57a57963daeaaeafcfc2095f0eae5bb0446fbba34842cf",
  },
  {
    name: "tokens.txt",
    url: `${ZIPFORMER_THAI_MODEL_BASE_URL}/data/lang_bpe_2000/tokens.txt`,
    bytes: 39_142,
    sha256: "dd5fc99e7251a7dff28d459d812607c6dd4a3acfd248bdd8d869a5c251fc44f5",
  },
];

const LOMASUB_OPEN_MODEL_REVISION = "dbddd3ea9c46022ef552192d2c35de3c7db7a1cf";
const LOMASUB_OPEN_MODEL_BASE_URL = `https://huggingface.co/lomasub/lomasub-open-onnx/resolve/${LOMASUB_OPEN_MODEL_REVISION}`;

export const LOMASUB_OPEN_MODEL_DIRECTORY = "lomasub-open-int8";

export const LOMASUB_OPEN_MODEL_FILES: readonly SpeechModelFile[] = [
  {
    name: "turbo-encoder.int8.onnx",
    url: `${LOMASUB_OPEN_MODEL_BASE_URL}/encoder.int8.onnx`,
    bytes: 102_931_055,
    sha256: "3c5eeb3fde0c90c3b2a6e3f14aa0e100e8e2c7c7cafcc48af07ac8767b6a1e2e",
  },
  {
    name: "turbo-decoder.onnx",
    url: `${LOMASUB_OPEN_MODEL_BASE_URL}/decoder.int8.onnx`,
    bytes: 195_073_226,
    sha256: "2335e4a1ff1facc9140b9ee86f22223805c8ff47b31842059bff4a27ee75d5cd",
  },
  {
    name: "turbo-tokens.txt",
    url: `${LOMASUB_OPEN_MODEL_BASE_URL}/tokens.txt`,
    bytes: 929_249,
    sha256: "12ac9ded40445e34742114b62859ddbfe4c759b9a853c697f58ed1d18a82c7ae",
  },
];

const SENSE_VOICE_MODEL_REVISION = "2365baeacb507f821a0c8120fcee3d484dba7a07";
const SENSE_VOICE_MODEL_BASE_URL = `https://huggingface.co/csukuangfj/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-2024-07-17/resolve/${SENSE_VOICE_MODEL_REVISION}`;

export const SENSE_VOICE_MODEL_DIRECTORY = "sense-voice-small-int8-2024-07-17";

export const SENSE_VOICE_MODEL_FILES: readonly SpeechModelFile[] = [
  {
    name: "model.int8.onnx",
    url: `${SENSE_VOICE_MODEL_BASE_URL}/model.int8.onnx`,
    bytes: 239_233_841,
    sha256: "c71f0ce00bec95b07744e116345e33d8cbbe08cef896382cf907bf4b51a2cd51",
  },
  {
    name: "tokens.txt",
    url: `${SENSE_VOICE_MODEL_BASE_URL}/tokens.txt`,
    bytes: 315_894,
    sha256: "f449eb28dc567533d7fa59be34e2abca8784f771850c78a47fb731a31429a1dc",
  },
];

const SUPERTONIC_MODEL_REVISION = "cca5a0e6c96e1d2c720986bf7e75fcc81dee3ae4";
const SUPERTONIC_MODEL_BASE_URL = `https://huggingface.co/csukuangfj2/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/resolve/${SUPERTONIC_MODEL_REVISION}`;

export const SUPERTONIC_MODEL_DIRECTORY = "supertonic-3-int8";

export const SUPERTONIC_MODEL_FILES: readonly SpeechModelFile[] = [
  {
    name: "duration_predictor.int8.onnx",
    url: `${SUPERTONIC_MODEL_BASE_URL}/duration_predictor.int8.onnx`,
    bytes: 3_700_147,
    sha256: "c3eb91414d5ff8a7a239b7fe9e34e7e2bf8a8140d8375ffb14718b1c639325db",
  },
  {
    name: "text_encoder.int8.onnx",
    url: `${SUPERTONIC_MODEL_BASE_URL}/text_encoder.int8.onnx`,
    bytes: 36_416_150,
    sha256: "c7befd5ea8c3119769e8a6c1486c4edc6a3bc8365c67621c881bbb774b9902ff",
  },
  {
    name: "vector_estimator.int8.onnx",
    url: `${SUPERTONIC_MODEL_BASE_URL}/vector_estimator.int8.onnx`,
    bytes: 78_400_833,
    sha256: "20cd86fa5c6effedfda0e7cffe5b0569ca401c440a0c3a1d72bf39286c0db3fd",
  },
  {
    name: "vocoder.int8.onnx",
    url: `${SUPERTONIC_MODEL_BASE_URL}/vocoder.int8.onnx`,
    bytes: 25_991_073,
    sha256: "e923d60f53f95eb1ce235f1dc33ec56d9c057823c96fa6f8acf98f32b0da6152",
  },
  {
    name: "unicode_indexer.bin",
    url: `${SUPERTONIC_MODEL_BASE_URL}/unicode_indexer.bin`,
    bytes: 262_144,
    sha256: "8402ca48e5189a8950138580b0fff64db6f072f24ac07cd54ba8b2fbb9883b30",
  },
  {
    name: "voice.bin",
    url: `${SUPERTONIC_MODEL_BASE_URL}/voice.bin`,
    bytes: 517_168,
    sha256: "67d5209b0ee8ce6c74105ffbe12fe6a7628aea3b4ba2fcb308a4a67938a93ce8",
  },
  {
    name: "tts.json",
    url: `${SUPERTONIC_MODEL_BASE_URL}/tts.json`,
    bytes: 8_253,
    sha256: "42078d3aef1cd43ab43021f3c54f47d2d75ceb4e75f627f118890128b06a0d09",
  },
  {
    name: "LICENSE",
    url: `${SUPERTONIC_MODEL_BASE_URL}/LICENSE`,
    bytes: 1_070,
    sha256: "0dfe0d0ba84416fe3879d9a34f4909d8d0137c78d1e95834177b0414ac096fa2",
  },
];

export const SUPERTONIC_DENOISING_STEPS = 8;

const POKKA_MODEL_REVISION = "1d01f1defb43f71f35869675f0dd00be3a366ed1";
const POKKA_MODEL_REPO_URL = `https://huggingface.co/bgub/pokka/resolve/${POKKA_MODEL_REVISION}`;

export const POKKA_MINI_MODEL_DIRECTORY = "pokka-mini-1.1-q8";

export const POKKA_MINI_MODEL_FILES: readonly SpeechModelFile[] = [
  {
    name: "assets/LICENSES.md",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/assets/LICENSES.md`,
    bytes: 1_729,
    sha256: "d5898d84283c4c819a9fd378bc82f52bda6e7d1181421c2a082b26755b1969c5",
  },
  {
    name: "assets/READINGS-LICENSES.txt",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/assets/READINGS-LICENSES.txt`,
    bytes: 2_691,
    sha256: "8b7ba498bd23943bc21c371ff73086cb40c43b8261a3012d3488975e7a368b53",
  },
  {
    name: "assets/en_gb.json.gz",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/assets/en_gb.json.gz`,
    bytes: 1_425_942,
    sha256: "d428710d59953a0025471750112ba8c60f2e9c355d6127cc3341d49097242a55",
  },
  {
    name: "assets/en_pos.bin.gz",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/assets/en_pos.bin.gz`,
    bytes: 1_217_674,
    sha256: "bc01b62dbef62ebc5620f0b43671598dd4b2543bba663fc7e4ff4c46a21f5327",
  },
  {
    name: "assets/en_us.json.gz",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/assets/en_us.json.gz`,
    bytes: 1_347_651,
    sha256: "321b89f9cb51f374bee52c06d29a12af8bace6319266568d37c61185163f99b0",
  },
  {
    name: "assets/fr_ipa.json.gz",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/assets/fr_ipa.json.gz`,
    bytes: 1_087_353,
    sha256: "48d90776a0cbcf27e947a4a48f24c73117ae3a2aba37d53ea1568740a9e3dae9",
  },
  {
    name: "assets/ru_stress.json.gz",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/assets/ru_stress.json.gz`,
    bytes: 2_319_790,
    sha256: "c90d5eb5144d828b1ba92b423ead39d18c765eef3060e3345f5afb5688539901",
  },
  {
    name: "assets/zh_phrases.json.gz",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/assets/zh_phrases.json.gz`,
    bytes: 1_803_247,
    sha256: "b96fcd897a3e9c58260b51afbac017f6c9994fb1e1851205fc45f6a199a97837",
  },
  {
    name: "config.json",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/config.json`,
    bytes: 1_687,
    sha256: "315296e750449ce832c087687698a7d61ffd7b29407d9e45d9b91c1812931cdf",
  },
  {
    name: "frontend-pin.json",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/frontend-pin.json`,
    bytes: 22_034,
    sha256: "a3079a793bba5eaf3c02d3e2b0283503d0d7a0dc83861bd37286e7e7d1cd40b1",
  },
  {
    name: "model.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/model.safetensors`,
    bytes: 151_480_484,
    sha256: "67bc4bab4f51d418e4252bb4cdacfe4f68e52df6de38977519cc12731d7d869c",
  },
  {
    name: "tokenizer-v5.json",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/tokenizer-v5.json`,
    bytes: 961_201,
    sha256: "631b948cc618319785a833f1d210b2d4c4278e7a2690cc0d559578e771036b46",
  },
  {
    name: "voices/ATTRIBUTION.md",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/ATTRIBUTION.md`,
    bytes: 7_961,
    sha256: "17b1ce618419fe2aa438b66138e4d65997b3bfd3c0bc01f5ea571c72f81e836a",
  },
  {
    name: "voices/presets/ar.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/ar.safetensors`,
    bytes: 8_624,
    sha256: "7cd2e8bf1fd64ee7e47c80219743727228f167bb92a3137eaad19eb292c3b87d",
  },
  {
    name: "voices/presets/cs.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/cs.safetensors`,
    bytes: 8_600,
    sha256: "5d13434450fb7aec5ecc6e247b5f42595e785e9e1e0914864de981dba593e779",
  },
  {
    name: "voices/presets/de.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/de.safetensors`,
    bytes: 8_064,
    sha256: "ae3b7cd063d6e46017d70959df4f44ddc490850fa3519c76105e3f3490f08949",
  },
  {
    name: "voices/presets/en-au-m.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/en-au-m.safetensors`,
    bytes: 8_608,
    sha256: "55945123010e36f855275dfdda94ac04ca15f609497daad2ef555a25b3fef396",
  },
  {
    name: "voices/presets/en-gb-f.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/en-gb-f.safetensors`,
    bytes: 8_608,
    sha256: "a751f195ef83bce4785d766a00def0a60134a8dc4699115de21ad01098ae3497",
  },
  {
    name: "voices/presets/en-gb-m.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/en-gb-m.safetensors`,
    bytes: 8_608,
    sha256: "4c4d727291d330dc415f79d0b247a0d00ca6677477eb75eb9fc30677f5159f1f",
  },
  {
    name: "voices/presets/en-gb-m2.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/en-gb-m2.safetensors`,
    bytes: 8_608,
    sha256: "151a3a720d9350896836b28ef1ecafd3e61956b8bc072d43d31fbe1b6c9925b1",
  },
  {
    name: "voices/presets/en-gb-m3.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/en-gb-m3.safetensors`,
    bytes: 6_296,
    sha256: "bf5104d9a2a7984f06797330b73848f049da648324b34b21afc5704e338b7d2c",
  },
  {
    name: "voices/presets/en-intl-f.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/en-intl-f.safetensors`,
    bytes: 8_608,
    sha256: "46e70765937a0d45d8a5e59133f45fec5f53676e48c603828c97f83a7b5c13b8",
  },
  {
    name: "voices/presets/en-intl-m.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/en-intl-m.safetensors`,
    bytes: 8_616,
    sha256: "2882f57827e82754390c290779cac03889acde3407a97132f44e582796eab0b5",
  },
  {
    name: "voices/presets/en-us-f.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/en-us-f.safetensors`,
    bytes: 8_608,
    sha256: "be449ded6dae9556589dde9accdc56328596982e68df619246ee73a526fd2989",
  },
  {
    name: "voices/presets/en-us-f2.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/en-us-f2.safetensors`,
    bytes: 8_616,
    sha256: "b47676c4fb205cb32ae8b869f8787d30d54c2ded50cd62e2a0730eb6b257ab5a",
  },
  {
    name: "voices/presets/en-us-m.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/en-us-m.safetensors`,
    bytes: 7_112,
    sha256: "c6087d75fbc9541d9a7697be533c83bc1f32cb2960104d879ecab9a6cdc207f5",
  },
  {
    name: "voices/presets/en-us-m2.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/en-us-m2.safetensors`,
    bytes: 8_616,
    sha256: "602350dde103ab48ba053445220bbbf92c23f1a3854cf4f312ee56c93b738247",
  },
  {
    name: "voices/presets/es-m.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/es-m.safetensors`,
    bytes: 8_624,
    sha256: "9ab9640f3fac9adf05f9907c8b01f0c81a928f1fac09db6e4378f669cabfc6f1",
  },
  {
    name: "voices/presets/es.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/es.safetensors`,
    bytes: 8_624,
    sha256: "287ce6401fcf41cd360a6396a89200ef327c99a036b8200f37f299bf1df0113c",
  },
  {
    name: "voices/presets/fa.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/fa.safetensors`,
    bytes: 8_568,
    sha256: "a833a0831d6aead58444c5a7dd1129a2ea5dec3543ac988719a14bff5df32ee4",
  },
  {
    name: "voices/presets/fr.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/fr.safetensors`,
    bytes: 8_056,
    sha256: "a58e1569d61615b6ee6ae48aa056803d665b25b8410e0bbcf7aaa403a100d006",
  },
  {
    name: "voices/presets/hi-m.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/hi-m.safetensors`,
    bytes: 8_584,
    sha256: "e64ce90eedf07c4950ccc3dd25dc087e1619e18a4f05e0ba82c3fad12e0a6d56",
  },
  {
    name: "voices/presets/hi.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/hi.safetensors`,
    bytes: 8_592,
    sha256: "143362e6ece2635639f54adcc57bd1920c9fe2497087d3bccb70d70b7a67762b",
  },
  {
    name: "voices/presets/it.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/it.safetensors`,
    bytes: 8_616,
    sha256: "679f524fe0769eb3428b3fc3ad2fe53ce3591c514bb44804a65a704597390140",
  },
  {
    name: "voices/presets/ja-f.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/ja-f.safetensors`,
    bytes: 8_616,
    sha256: "5329c32d0710a25a4c457f90adb0cb001a443514fc9cad785f3f3724ceac2c0f",
  },
  {
    name: "voices/presets/ja.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/ja.safetensors`,
    bytes: 8_624,
    sha256: "8f2c217fc7eee69649d3f1cc82cb0aa01ac18f4c01e96ca7f800b06b128bdce1",
  },
  {
    name: "voices/presets/ko-f.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/ko-f.safetensors`,
    bytes: 7_344,
    sha256: "92e967f29a475d6794d9d37f1828f2fa189dc04b0da66957182defb7d3fd5459",
  },
  {
    name: "voices/presets/ko.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/ko.safetensors`,
    bytes: 8_616,
    sha256: "25680205d3c3cdc4ff418db7b933719a036a5147e675441df437c59316688881",
  },
  {
    name: "voices/presets/pt.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/pt.safetensors`,
    bytes: 8_624,
    sha256: "aa40e47ef166b881b024610d92178f53052787a0915748ae0533231f1c4d0fee",
  },
  {
    name: "voices/presets/ru-f.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/ru-f.safetensors`,
    bytes: 8_624,
    sha256: "2f5ef3e780ac2237c9b8bbee7a078979db67bf267f956a0d16363f615a2fd3c6",
  },
  {
    name: "voices/presets/ru.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/ru.safetensors`,
    bytes: 8_616,
    sha256: "dfd2c49b874690cab695c092841577facddf1063d36a2c009642852f34d17783",
  },
  {
    name: "voices/presets/uk.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/uk.safetensors`,
    bytes: 8_584,
    sha256: "535c1d68a21f67aa22550fc5009871597b36f57b7b258ac15d2e036ee54f4099",
  },
  {
    name: "voices/presets/zh.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/presets/zh.safetensors`,
    bytes: 8_584,
    sha256: "ac9671f4f53fc58dc59d0d48b495043d9fea882678dc3a10547a15b78a501b2f",
  },
  {
    name: "voices/voices.json",
    url: `${POKKA_MODEL_REPO_URL}/pokka-mini-q8/voices/voices.json`,
    bytes: 19_620,
    sha256: "59790571d77d2a0755769f8ffa9c86dd56fbc0e2f5da89b153944ced31081058",
  },
];

export const POKKA_MODEL_DIRECTORY = "pokka-1.1-q8";

export const POKKA_MODEL_FILES: readonly SpeechModelFile[] = [
  {
    name: "assets/LICENSES.md",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/assets/LICENSES.md`,
    bytes: 1_729,
    sha256: "d5898d84283c4c819a9fd378bc82f52bda6e7d1181421c2a082b26755b1969c5",
  },
  {
    name: "assets/READINGS-LICENSES.txt",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/assets/READINGS-LICENSES.txt`,
    bytes: 2_691,
    sha256: "8b7ba498bd23943bc21c371ff73086cb40c43b8261a3012d3488975e7a368b53",
  },
  {
    name: "assets/en_gb.json.gz",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/assets/en_gb.json.gz`,
    bytes: 1_425_942,
    sha256: "d428710d59953a0025471750112ba8c60f2e9c355d6127cc3341d49097242a55",
  },
  {
    name: "assets/en_pos.bin.gz",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/assets/en_pos.bin.gz`,
    bytes: 1_217_674,
    sha256: "bc01b62dbef62ebc5620f0b43671598dd4b2543bba663fc7e4ff4c46a21f5327",
  },
  {
    name: "assets/en_us.json.gz",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/assets/en_us.json.gz`,
    bytes: 1_347_651,
    sha256: "321b89f9cb51f374bee52c06d29a12af8bace6319266568d37c61185163f99b0",
  },
  {
    name: "assets/fr_ipa.json.gz",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/assets/fr_ipa.json.gz`,
    bytes: 1_087_353,
    sha256: "48d90776a0cbcf27e947a4a48f24c73117ae3a2aba37d53ea1568740a9e3dae9",
  },
  {
    name: "assets/ru_stress.json.gz",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/assets/ru_stress.json.gz`,
    bytes: 2_319_790,
    sha256: "c90d5eb5144d828b1ba92b423ead39d18c765eef3060e3345f5afb5688539901",
  },
  {
    name: "assets/zh_phrases.json.gz",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/assets/zh_phrases.json.gz`,
    bytes: 1_803_247,
    sha256: "b96fcd897a3e9c58260b51afbac017f6c9994fb1e1851205fc45f6a199a97837",
  },
  {
    name: "config.json",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/config.json`,
    bytes: 1_683,
    sha256: "183e9f4f1f28b9685738e921cbb7b7d7678fb9758fb85e503b3e94f42cc7807d",
  },
  {
    name: "frontend-pin.json",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/frontend-pin.json`,
    bytes: 22_034,
    sha256: "a3079a793bba5eaf3c02d3e2b0283503d0d7a0dc83861bd37286e7e7d1cd40b1",
  },
  {
    name: "model.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/model.safetensors`,
    bytes: 486_576_568,
    sha256: "6283fb01fecf1e36088b493928cdfebee317fa2e717dec37798f9823c4264e90",
  },
  {
    name: "tokenizer-v5.json",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/tokenizer-v5.json`,
    bytes: 961_201,
    sha256: "631b948cc618319785a833f1d210b2d4c4278e7a2690cc0d559578e771036b46",
  },
  {
    name: "voices/ATTRIBUTION.md",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/ATTRIBUTION.md`,
    bytes: 7_961,
    sha256: "17b1ce618419fe2aa438b66138e4d65997b3bfd3c0bc01f5ea571c72f81e836a",
  },
  {
    name: "voices/presets/ar.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/ar.safetensors`,
    bytes: 8_624,
    sha256: "7cd2e8bf1fd64ee7e47c80219743727228f167bb92a3137eaad19eb292c3b87d",
  },
  {
    name: "voices/presets/bn.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/bn.safetensors`,
    bytes: 8_552,
    sha256: "28af1a02da5e5cf2c6cd9dde54934e20f727be27a8957d07ad41c0701e758c4e",
  },
  {
    name: "voices/presets/cs.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/cs.safetensors`,
    bytes: 8_600,
    sha256: "5d13434450fb7aec5ecc6e247b5f42595e785e9e1e0914864de981dba593e779",
  },
  {
    name: "voices/presets/de.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/de.safetensors`,
    bytes: 8_064,
    sha256: "ae3b7cd063d6e46017d70959df4f44ddc490850fa3519c76105e3f3490f08949",
  },
  {
    name: "voices/presets/en-au-m.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/en-au-m.safetensors`,
    bytes: 8_608,
    sha256: "55945123010e36f855275dfdda94ac04ca15f609497daad2ef555a25b3fef396",
  },
  {
    name: "voices/presets/en-gb-f.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/en-gb-f.safetensors`,
    bytes: 8_608,
    sha256: "a751f195ef83bce4785d766a00def0a60134a8dc4699115de21ad01098ae3497",
  },
  {
    name: "voices/presets/en-gb-m.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/en-gb-m.safetensors`,
    bytes: 8_608,
    sha256: "4c4d727291d330dc415f79d0b247a0d00ca6677477eb75eb9fc30677f5159f1f",
  },
  {
    name: "voices/presets/en-gb-m2.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/en-gb-m2.safetensors`,
    bytes: 8_608,
    sha256: "151a3a720d9350896836b28ef1ecafd3e61956b8bc072d43d31fbe1b6c9925b1",
  },
  {
    name: "voices/presets/en-gb-m3.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/en-gb-m3.safetensors`,
    bytes: 6_296,
    sha256: "bf5104d9a2a7984f06797330b73848f049da648324b34b21afc5704e338b7d2c",
  },
  {
    name: "voices/presets/en-intl-f.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/en-intl-f.safetensors`,
    bytes: 8_608,
    sha256: "46e70765937a0d45d8a5e59133f45fec5f53676e48c603828c97f83a7b5c13b8",
  },
  {
    name: "voices/presets/en-intl-m.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/en-intl-m.safetensors`,
    bytes: 8_616,
    sha256: "2882f57827e82754390c290779cac03889acde3407a97132f44e582796eab0b5",
  },
  {
    name: "voices/presets/en-us-f.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/en-us-f.safetensors`,
    bytes: 8_608,
    sha256: "be449ded6dae9556589dde9accdc56328596982e68df619246ee73a526fd2989",
  },
  {
    name: "voices/presets/en-us-f2.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/en-us-f2.safetensors`,
    bytes: 8_616,
    sha256: "b47676c4fb205cb32ae8b869f8787d30d54c2ded50cd62e2a0730eb6b257ab5a",
  },
  {
    name: "voices/presets/en-us-m.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/en-us-m.safetensors`,
    bytes: 7_112,
    sha256: "c6087d75fbc9541d9a7697be533c83bc1f32cb2960104d879ecab9a6cdc207f5",
  },
  {
    name: "voices/presets/en-us-m2.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/en-us-m2.safetensors`,
    bytes: 8_616,
    sha256: "602350dde103ab48ba053445220bbbf92c23f1a3854cf4f312ee56c93b738247",
  },
  {
    name: "voices/presets/es-m.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/es-m.safetensors`,
    bytes: 8_624,
    sha256: "9ab9640f3fac9adf05f9907c8b01f0c81a928f1fac09db6e4378f669cabfc6f1",
  },
  {
    name: "voices/presets/es.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/es.safetensors`,
    bytes: 8_624,
    sha256: "287ce6401fcf41cd360a6396a89200ef327c99a036b8200f37f299bf1df0113c",
  },
  {
    name: "voices/presets/fa.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/fa.safetensors`,
    bytes: 8_568,
    sha256: "a833a0831d6aead58444c5a7dd1129a2ea5dec3543ac988719a14bff5df32ee4",
  },
  {
    name: "voices/presets/fr.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/fr.safetensors`,
    bytes: 8_056,
    sha256: "a58e1569d61615b6ee6ae48aa056803d665b25b8410e0bbcf7aaa403a100d006",
  },
  {
    name: "voices/presets/hi-m.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/hi-m.safetensors`,
    bytes: 8_584,
    sha256: "e64ce90eedf07c4950ccc3dd25dc087e1619e18a4f05e0ba82c3fad12e0a6d56",
  },
  {
    name: "voices/presets/hi.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/hi.safetensors`,
    bytes: 8_592,
    sha256: "143362e6ece2635639f54adcc57bd1920c9fe2497087d3bccb70d70b7a67762b",
  },
  {
    name: "voices/presets/id.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/id.safetensors`,
    bytes: 8_600,
    sha256: "31543bb7c389cdcb39120674329ab41b85207ad49d97db08fb5eaae747d43d92",
  },
  {
    name: "voices/presets/it.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/it.safetensors`,
    bytes: 8_616,
    sha256: "679f524fe0769eb3428b3fc3ad2fe53ce3591c514bb44804a65a704597390140",
  },
  {
    name: "voices/presets/ja-f.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/ja-f.safetensors`,
    bytes: 8_616,
    sha256: "5329c32d0710a25a4c457f90adb0cb001a443514fc9cad785f3f3724ceac2c0f",
  },
  {
    name: "voices/presets/ja.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/ja.safetensors`,
    bytes: 8_624,
    sha256: "8f2c217fc7eee69649d3f1cc82cb0aa01ac18f4c01e96ca7f800b06b128bdce1",
  },
  {
    name: "voices/presets/ko-f.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/ko-f.safetensors`,
    bytes: 7_344,
    sha256: "92e967f29a475d6794d9d37f1828f2fa189dc04b0da66957182defb7d3fd5459",
  },
  {
    name: "voices/presets/ko.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/ko.safetensors`,
    bytes: 8_616,
    sha256: "25680205d3c3cdc4ff418db7b933719a036a5147e675441df437c59316688881",
  },
  {
    name: "voices/presets/nl.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/nl.safetensors`,
    bytes: 8_592,
    sha256: "21e470b7c00ca2e3fb3f404b6dec0b0f18bc832b3d64ebe9a07fe78f78542fee",
  },
  {
    name: "voices/presets/pl.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/pl.safetensors`,
    bytes: 8_592,
    sha256: "94f32d073c1318cba8c482df269284af08f12d7a76bcaef3cd76ba8fc32d79fa",
  },
  {
    name: "voices/presets/pt.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/pt.safetensors`,
    bytes: 8_624,
    sha256: "aa40e47ef166b881b024610d92178f53052787a0915748ae0533231f1c4d0fee",
  },
  {
    name: "voices/presets/ru-f.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/ru-f.safetensors`,
    bytes: 8_624,
    sha256: "2f5ef3e780ac2237c9b8bbee7a078979db67bf267f956a0d16363f615a2fd3c6",
  },
  {
    name: "voices/presets/ru.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/ru.safetensors`,
    bytes: 8_616,
    sha256: "dfd2c49b874690cab695c092841577facddf1063d36a2c009642852f34d17783",
  },
  {
    name: "voices/presets/sv.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/sv.safetensors`,
    bytes: 8_592,
    sha256: "1b28c02c1fd12fdf1276fa3813e3837e4fac8ae57c21c30bf43403800e925bd9",
  },
  {
    name: "voices/presets/th.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/th.safetensors`,
    bytes: 8_592,
    sha256: "faf329f46ea5a6761db492c095761f9ee17e62ce8ed97354315558c117c3a12b",
  },
  {
    name: "voices/presets/tr.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/tr.safetensors`,
    bytes: 8_592,
    sha256: "ba19b2061113bbd51a2b43376e2fa894689860182e1cb1ccee1afc486ae7a489",
  },
  {
    name: "voices/presets/uk.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/uk.safetensors`,
    bytes: 8_584,
    sha256: "535c1d68a21f67aa22550fc5009871597b36f57b7b258ac15d2e036ee54f4099",
  },
  {
    name: "voices/presets/ur.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/ur.safetensors`,
    bytes: 8_592,
    sha256: "f74030d1a6c9b0f2addc87031c11de1fa15acb385b73e58d6ee51eb582491565",
  },
  {
    name: "voices/presets/vi.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/vi.safetensors`,
    bytes: 8_088,
    sha256: "76122734ab24c52a1baed597fddade3b72751a80833299bcd87c3ea4137668d3",
  },
  {
    name: "voices/presets/yue.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/yue.safetensors`,
    bytes: 8_600,
    sha256: "3e286f38d1dd35591308b836ae2c426315869beb2e17f8c6e98ae20e3f5286af",
  },
  {
    name: "voices/presets/zh.safetensors",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/presets/zh.safetensors`,
    bytes: 8_584,
    sha256: "ac9671f4f53fc58dc59d0d48b495043d9fea882678dc3a10547a15b78a501b2f",
  },
  {
    name: "voices/voices.json",
    url: `${POKKA_MODEL_REPO_URL}/pokka-q8/voices/voices.json`,
    bytes: 25_971,
    sha256: "615dabde306764eafbd84afba8a6a74f51e4f7ad661e0b83fb7453d7155beb7d",
  },
];
