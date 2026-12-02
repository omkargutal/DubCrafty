/** Sample data for the mock engine. Fictional projects, enough to exercise every status. */

export const LANGUAGES = {
  en: "English",
  hi: "Hindi",
  mr: "Marathi",
  bn: "Bengali",
  ta: "Tamil",
  te: "Telugu",
  gu: "Gujarati",
  kn: "Kannada",
  ml: "Malayalam",
  pa: "Punjabi",
  ur: "Urdu",
  es: "Spanish",
  fr: "French",
  de: "German",
  it: "Italian",
  pt: "Portuguese",
  nl: "Dutch",
  ru: "Russian",
  uk: "Ukrainian",
  pl: "Polish",
  tr: "Turkish",
  ar: "Arabic",
  he: "Hebrew",
  fa: "Persian",
  zh: "Chinese",
  ja: "Japanese",
  ko: "Korean",
  vi: "Vietnamese",
  th: "Thai",
  id: "Indonesian",
  ms: "Malay",
  tl: "Filipino",
  sv: "Swedish",
  da: "Danish",
  no: "Norwegian",
  fi: "Finnish",
  el: "Greek",
  sw: "Swahili",
  cs: "Czech",
};

const model = (id, stage, label, license, commercial, size_gb, extra = {}) => ({
  id,
  stage,
  label,
  engine: id,
  license,
  commercial,
  note: "",
  repo: "",
  size_gb,
  languages: null,
  clones_voice: false,
  needs_mlx: false,
  default: false,
  available: true,
  reason: null,
  installed: true,
  ...extra,
});

export const MODELS = [
  model("whisper-turbo", "asr", "Whisper large-v3 turbo", "MIT", "yes", 1.6, { default: true }),
  model("whisper-small", "asr", "Whisper small", "MIT", "yes", 0.5, { installed: false }),
  model("hymt2-1.8b", "translate", "Hy-MT2 1.8B (8-bit)", "Apache-2.0", "yes", 1.9, { default: true }),
  model("nllb-600m", "translate", "NLLB-200 distilled 600M", "CC-BY-NC-4.0", "no", 2.5, { installed: false }),
  model("manual", "translate", "Manual (type it yourself)", "n/a", "yes", 0),
  model("chatterbox", "tts", "Chatterbox Multilingual", "MIT", "yes", 2.6, {
    default: true,
    clones_voice: true,
    languages: ["hi", "en", "fr", "de", "es"],
  }),
  model("omnivoice", "tts", "OmniVoice", "CC-BY-NC (weights)", "no", 1.7, {
    clones_voice: true,
    installed: false,
  }),
  model("mute", "separate", "Replace original voice", "n/a", "yes", 0, { default: true }),
  model("duck", "separate", "Duck original audio", "n/a", "yes", 0),
  model("wav2lip-gan", "lipsync", "Wav2Lip + GAN", "Research / non-commercial", "no", 0.44, {
    default: true,
  }),
  model("none", "lipsync", "No lip sync (audio only)", "n/a", "yes", 0),
];

export const DEFAULT_OPTIONS = {
  timing_mode: "preserve_original",
  max_speed: 1.3,
  max_slow: 0.85,
  allow_borrow: true,
  takes: 1,
  clone: true,
  av_offset_ms: 0,
  verify_words: true,
};

export const VIDEO = { duration: 72, has_video: true, has_audio: true, width: 1920, height: 1080, fps: 30 };

const SOURCE_LINES = [
  [1.2, 4.0, "Hello and welcome back to the channel.", "S1"],
  [4.3, 7.9, "Today we are going to talk about voices.", "S1"],
  [8.2, 10.6, "Why do they sound different?", "S2"],
  [11.0, 15.4, "Let's start with a simple experiment anyone can do at home.", "S1"],
];
const TRANSLATIONS = {
  hi: [
    "नमस्ते, चैनल पर वापस स्वागत है।",
    "आज हम आवाज़ों के बारे में बात करने जा रहे हैं।",
    "वे अलग क्यों सुनाई देती हैं?",
    "चलिए एक सरल प्रयोग से शुरू करते हैं।",
  ],
  mr: [
    "नमस्कार, चॅनेलवर पुन्हा स्वागत आहे.",
    "आज आपण आवाजांबद्दल बोलणार आहोत.",
    "त्या वेगळ्या का ऐकू येतात?",
    "चला एका सोप्या प्रयोगाने सुरुवात करूया.",
  ],
};

export function makeSegments(langs) {
  return SOURCE_LINES.map(([start, end, source, speaker], i) => ({
    id: `5e9${i}00000000`.slice(0, 12),
    start,
    end,
    source,
    speaker,
    selected: true,
    pace: null,
    text: Object.fromEntries(langs.filter((l) => TRANSLATIONS[l]).map((l) => [l, TRANSLATIONS[l][i]])),
  }));
}

export function makeVersion(id, lang, number, createdSeconds) {
  return {
    id,
    lang,
    number,
    created: createdSeconds,
    seconds: 94.2,
    models: { translate: "hymt2-1.8b", tts: "chatterbox", separate: "mute", lipsync: "wav2lip-gan" },
    voice: { S1: { mode: "cloned", reference: "refs/S1.wav" }, S2: { mode: "standard", reference: null } },
    settings: { ...DEFAULT_OPTIONS },
    lines: [
      { id: "5e9000000000", status: "exact", face_coverage: 0.96 },
      { id: "5e9100000000", status: "borrowed", face_coverage: 0.94 },
      { id: "5e9200000000", status: "exact", face_coverage: 0.91 },
      { id: "5e9300000000", status: "rushed", face_coverage: 0.93 },
    ],
    unscripted: [],
    video: `renders/${id}/dubbed.mp4`,
    subtitles: `renders/${id}/subtitles.srt`,
    audio: `renders/${id}/mix.wav`,
  };
}

/** Seven fictional projects covering every overall status. Times are relative to `now` (seconds). */
export function seedProjects(now) {
  const base = (id, name, extra) => ({
    id,
    name,
    created: now - 86_400 * 10,
    updated: now - 3600,
    ready: true,
    original_name: `${name}.mp4`,
    size: 84_000_000,
    video: { ...VIDEO },
    source_lang: "en",
    target_langs: ["hi"],
    consent: false,
    models: Object.fromEntries(MODELS.filter((m) => m.default).map((m) => [m.stage, m.id])),
    options: { ...DEFAULT_OPTIONS },
    speakers: { S1: { name: "Speaker 1" }, S2: { name: "Speaker 2" } },
    segments: [],
    unscripted: [],
    renders: [],
    completed: false,
    ...extra,
  });
  const hiMr = ["hi", "mr"];
  return [
    base("a1b2c3d4e5f6", "Product demo", {
      updated: now - 120,
      target_langs: hiMr,
      segments: makeSegments(hiMr),
      renders: [makeVersion("c0ffee000001", "hi", 1, now - 86_400)],
      seedJob: "render",
    }),
    base("a1b2c3d4e5f7", "Self intro, English", {
      updated: now - 2 * 3600,
      target_langs: hiMr,
      segments: makeSegments(hiMr),
    }),
    base("a1b2c3d4e5f8", "Launch announcement", {
      updated: now - 26 * 3600,
      target_langs: ["hi", "mr", "fr"],
      segments: makeSegments(["hi", "mr"]),
      completed: true,
      renders: [
        makeVersion("c0ffee000004", "mr", 1, now - 30 * 3600),
        makeVersion("c0ffee000003", "hi", 2, now - 28 * 3600),
        makeVersion("c0ffee000002", "hi", 1, now - 50 * 3600),
      ],
    }),
    base("a1b2c3d4e5f9", "Cooking tutorial", {
      updated: now - 3 * 86_400,
      ready: false,
      video: null,
      seedJob: "failed-import",
    }),
    base("a1b2c3d4e5fa", "Podcast clip 14", { updated: now - 4 * 86_400 }),
    base("a1b2c3d4e5fb", "Team update Q3", {
      updated: now - 6 * 86_400,
      target_langs: ["de"],
      segments: makeSegments(["hi"]),
      renders: [makeVersion("c0ffee000005", "de", 1, now - 6 * 86_400)],
    }),
    base("a1b2c3d4e5fc", "Customer story", {
      updated: now - 20 * 86_400,
      created: now - 40 * 86_400,
      target_langs: ["mr"],
      cancelledLast: true,
    }),
  ];
}
