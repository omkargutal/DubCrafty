/**
 * Mock DubCrafty engine. Implements ../contracts/openapi.yaml with in-memory state so the frontend can be built
 * and tested before the real engine meets the contract. It must not invent behaviour: every response is checked
 * against the contract in server.test.mjs, and operations it does not implement answer 501.
 *
 * Mock-only conventions (not part of the contract): an upload whose file name contains "corrupt" fails its import
 * job, which is how the failed state is demonstrated. `POST /__mock/clone {from, name}` copies a seeded project under
 * a new name so browser tests running in parallel never share state; the real engine has nothing like it.
 */
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";

const TIMING_MODES = ["preserve_original", "natural_speech", "fit_original_duration"];
import {
  DEFAULT_OPTIONS,
  LANGUAGES,
  MODELS,
  VIDEO,
  makeSegments,
  makeVersion,
  seedProjects,
} from "./seed.mjs";

const VIDEO_TYPES = new Set([".mp4", ".mov", ".m4v", ".mkv", ".webm", ".avi"]);
const ID = /^[a-f0-9]{12}$/;
const hex = () => randomBytes(6).toString("hex");

/** Operations the mock implements. Anything else in the contract answers 501 until it is built. */
export const IMPLEMENTED = [
  "listProjects",
  "createProject",
  "getProject",
  "updateProject",
  "deleteProject",
  "retryImport",
  "completeProject",
  "getMedia",
  "getCatalog",
  "downloadModel",
  "replaceSegments",
  "transcribe",
  "resetScript",
  "uploadVoiceReference",
  "clearVoiceReference",
  "renameSpeaker",
  "renderVersion",
  "deleteVersion",
  "listJobs",
  "getJob",
  "cancelJob",
];

const STAGES = {
  ingest: ["audio_extraction", "completed"],
  transcribe: ["transcription", "translation", "completed"],
  translate: ["translation", "completed"],
  preview: ["voice_generation", "completed"],
  render: [
    "voice_generation",
    "audio_synchronization",
    "lip_synchronization",
    "final_rendering",
    "completed",
  ],
  download: ["completed"],
};
const PLAN = {
  ingest: [
    [0.1, "Converting to constant frame rate", "audio_extraction"],
    [0.8, "Reading waveform", "audio_extraction"],
  ],
  transcribe: [
    [0.2, "Listening to the original audio", "transcription"],
    [0.6, "Translating 4 lines", "translation"],
  ],
  translate: [[0.5, "Translating lines", "translation"]],
  preview: [[0.5, "Speaking the line", "voice_generation"]],
  render: [
    [0.2, "Voicing line 1 of 4", "voice_generation"],
    [0.5, "Mixing the soundtrack", "audio_synchronization"],
    [0.75, "Syncing lips", "lip_synchronization"],
    [0.95, "Writing the final video", "final_rendering"],
  ],
  download: [[0.5, "Downloading", ""]],
};

export function createMockServer({
  tickMs = 700,
  now = () => Date.now() / 1000,
  maxUpload = 2 * 1024 ** 3,
} = {}) {
  const projects = new Map(seedProjects(now()).map((p) => [p.id, p]));
  const jobs = new Map();

  const error = (res, status, detail) => send(res, status, { detail });
  const send = (res, status, body) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  };

  // ---------------------------------------------------------------- jobs
  const lipSyncOn = (p) => p.models.lipsync !== "none";
  function stagesFor(kind, p) {
    const list = STAGES[kind];
    return list.filter((s) => s !== "lip_synchronization" || (p && lipSyncOn(p)));
  }
  function makeJob(kind, project, meta = {}) {
    const p = project ? projects.get(project) : null;
    const job = {
      id: hex(),
      kind,
      project: project ?? null,
      meta,
      status: "queued",
      progress: 0,
      message: "Waiting",
      step: "",
      stage: null,
      stages: stagesFor(kind, p),
      error: null,
      result: null,
      created: now(),
      _i: 0,
      _fail: p && p.original_name?.includes("corrupt") && kind === "ingest",
    };
    jobs.set(job.id, job);
    if (p) p.updated = now();
    return job;
  }
  const publicJob = (job) => Object.fromEntries(Object.entries(job).filter(([k]) => !k.startsWith("_")));
  const busy = (pid) =>
    [...jobs.values()].some((j) => j.project === pid && ["queued", "running"].includes(j.status));

  function finish(job) {
    const p = job.project ? projects.get(job.project) : null;
    job.status = "done";
    job.progress = 1;
    job.message = "Done";
    job.stage = "completed";
    if (p) p.updated = now();
    if (job.kind === "ingest" && p) {
      p.ready = true;
      p.video = { ...VIDEO };
    }
    if (job.kind === "transcribe" && p) p.segments = makeSegments(p.target_langs);
    if (job.kind === "render" && p) {
      const next = Math.max(0, ...p.renders.filter((v) => v.lang === job.meta.lang).map((v) => v.number)) + 1;
      const version = makeVersion(hex(), job.meta.lang, next, now());
      version.models = { ...p.models };
      version.settings = { ...p.options };
      p.renders.unshift(version);
      p.completed = false;
      job.result = { render: version.id };
    }
  }
  function tick() {
    const modelsBusy = [...jobs.values()].some((j) => j.status === "running" && j.kind !== "download");
    for (const job of jobs.values()) {
      if (job.status === "queued" && (job.kind === "download" || !modelsBusy)) {
        job.status = "running";
        job.message = "Starting";
        break; // one model job at a time
      }
    }
    for (const job of jobs.values()) {
      if (job.status !== "running") continue;
      if (job._cancel) {
        job.status = "cancelled";
        job.message = "Cancelled";
        continue;
      }
      const plan = PLAN[job.kind];
      if (job._fail && job._i === 1) {
        job.status = "error";
        job.error = "RuntimeError: The file could not be read as a video.";
        continue;
      }
      if (job._i < plan.length) {
        const [progress, message, stage] = plan[job._i++];
        job.progress = progress;
        job.message = message;
        job.step = stage;
        job.stage = stage || null;
      } else finish(job);
    }
  }
  const timer = setInterval(tick, tickMs);
  timer.unref();

  // Seeded jobs: one render running now, one failed import.
  for (const p of projects.values()) {
    if (p.seedJob === "render") {
      const job = makeJob("render", p.id, { lang: "hi" });
      job.status = "running";
      job.progress = 0.62;
      job.message = "Mixing the soundtrack";
      job.stage = "audio_synchronization";
      job._i = 2;
    }
    if (p.seedJob === "failed-import") {
      const job = makeJob("ingest", p.id);
      job.status = "error";
      job.error = "RuntimeError: The file could not be read as a video.";
      job.progress = 0.1;
    }
    delete p.seedJob;
  }

  // ---------------------------------------------------------------- projects
  function statusOf(p) {
    const last = [...jobs.values()]
      .filter((j) => j.project === p.id)
      .sort((a, b) => b.created - a.created)[0];
    if (last?.status === "queued") return "queued";
    if (last?.status === "running") return "processing";
    if (last?.status === "error") return "failed";
    if (p.cancelledLast || last?.status === "cancelled") return "cancelled";
    if (p.completed) return "completed";
    if (p.renders.length || p.segments.length) return "review_required";
    return "draft";
  }
  const activeJob = (pid) => {
    const j = [...jobs.values()].find((x) => x.project === pid && ["queued", "running"].includes(x.status));
    return j ? publicJob(j) : null;
  };
  const flagged = (p) => {
    const newest = new Map();
    for (const v of p.renders)
      if (!newest.has(v.lang) || newest.get(v.lang).number < v.number) newest.set(v.lang, v);
    return [...newest.values()]
      .flatMap((v) => v.lines)
      .filter((l) => ["rushed", "clipped", "borrowed"].includes(l.status)).length;
  };
  const full = (p) => {
    const rest = Object.fromEntries(
      Object.entries(p).filter(([k]) => k !== "completed" && k !== "cancelledLast"),
    );
    return {
      ...rest,
      status: statusOf(p),
      active_jobs: [...jobs.values()]
        .filter((j) => j.project === p.id && ["queued", "running"].includes(j.status))
        .map(publicJob),
    };
  };
  const summary = (p) => ({
    id: p.id,
    name: p.name,
    created: p.created,
    updated: p.updated,
    status: statusOf(p),
    source_lang: p.source_lang,
    target_langs: p.target_langs,
    video: p.video,
    lines: p.segments.length,
    renders: p.renders.length,
    dubbed_langs: [...new Set(p.renders.map((v) => v.lang))],
    flagged_lines: flagged(p),
    active_job: activeJob(p.id),
  });
  const need = (res, pid) => {
    const p = projects.get(pid);
    if (!ID.test(pid) || !p) return error(res, 404, "Unknown project");
    return p;
  };
  const idle = (res, pid) =>
    busy(pid) ? error(res, 409, "A job is still running for this project.") || null : true;
  const checkLangs = (res, codes) => {
    for (const c of codes) if (!LANGUAGES[c]) return error(res, 422, `Unsupported language: ${c}`) || false;
    return true;
  };

  // ---------------------------------------------------------------- requests
  async function body(req) {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    return Buffer.concat(chunks);
  }
  const json = async (req) => {
    const raw = await body(req);
    return raw.length ? JSON.parse(raw.toString("utf8")) : {};
  };
  function parseMultipart(buffer, contentType) {
    const boundary = /boundary=(?:"([^"]+)"|([^;]+))/.exec(contentType)?.slice(1).find(Boolean);
    const fields = {};
    let file = null;
    if (!boundary) return { fields, file };
    for (const part of buffer.toString("latin1").split(`--${boundary}`).slice(1, -1)) {
      const [head, ...rest] = part.split("\r\n\r\n");
      const content = rest.join("\r\n\r\n").replace(/\r\n$/, "");
      const name = /name="([^"]*)"/.exec(head)?.[1];
      const filename = /filename="([^"]*)"/.exec(head)?.[1];
      if (filename !== undefined) file = { name, filename, size: Buffer.byteLength(content, "latin1") };
      else if (name) fields[name] = Buffer.from(content, "latin1").toString("utf8");
    }
    return { fields, file };
  }
  const svg = (p) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" fill="#1a212d"/><text x="160" y="100" font-size="56" text-anchor="middle" fill="#9aa6b8" font-family="sans-serif">${(p.name[0] || "?").toUpperCase()}</text></svg>`;

  const server = createServer(async (req, res) => {
    const origin = req.headers.origin;
    if (origin) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    }
    if (req.method === "OPTIONS") return res.writeHead(204).end();

    const url = new URL(req.url, "http://mock");
    const path = url.pathname;
    const m = req.method;
    let hit;
    try {
      // ---- media
      if ((hit = path.match(/^\/media\/([^/]+)\/(.+)$/)) && m === "GET") {
        const p = need(res, hit[1]);
        if (!p?.id) return;
        if (hit[2] === "thumb.jpg") {
          res.writeHead(200, { "Content-Type": "image/svg+xml" });
          return res.end(svg(p));
        }
        if (hit[2] === "peaks.json") {
          const peaks = Array.from(
            { length: 40 * 72 },
            (_, i) => Math.round((0.15 + 0.85 * Math.abs(Math.sin(i / 7) * Math.cos(i / 31))) * 1000) / 1000,
          );
          return send(res, 200, peaks);
        }
        return error(res, 404, "File not found");
      }
      if (path === "/__mock/clone" && m === "POST") {
        const { from, name } = await json(req);
        const source = [...projects.values()].find((x) => x.name === from);
        if (!source) return error(res, 404, "No such seeded project");
        const copy = structuredClone(source);
        copy.id = hex();
        copy.name = name || `${from} copy`;
        copy.created = copy.updated = now();
        projects.set(copy.id, copy);
        return send(res, 200, full(copy));
      }
      if (path === "/api/catalog" && m === "GET") {
        return send(res, 200, {
          stages: ["asr", "translate", "tts", "separate", "lipsync"],
          models: MODELS,
          defaults: Object.fromEntries(MODELS.filter((x) => x.default).map((x) => [x.stage, x.id])),
          languages: LANGUAGES,
          options: DEFAULT_OPTIONS,
        });
      }
      if ((hit = path.match(/^\/api\/models\/(.+)\/download$/)) && m === "POST") {
        const model = MODELS.find((x) => x.id === decodeURIComponent(hit[1]));
        if (!model) return error(res, 400, "Unknown model");
        const running = [...jobs.values()].find(
          (j) =>
            j.kind === "download" && j.meta.model === model.id && ["queued", "running"].includes(j.status),
        );
        return send(res, 200, publicJob(running ?? makeJob("download", null, { model: model.id })));
      }
      // ---- jobs
      if (path === "/api/jobs" && m === "GET") {
        let list = [...jobs.values()];
        const pid = url.searchParams.get("project");
        const state = url.searchParams.get("status");
        if (pid) list = list.filter((j) => j.project === pid);
        if (state) list = list.filter((j) => j.status === state);
        const limit = Number(url.searchParams.get("limit") || 50);
        return send(
          res,
          200,
          list
            .sort((a, b) => b.created - a.created)
            .slice(0, limit)
            .map(publicJob),
        );
      }
      if ((hit = path.match(/^\/api\/jobs\/([^/]+)(\/cancel)?$/))) {
        const job = jobs.get(hit[1]);
        if (!job) return error(res, 404, "Unknown job");
        if (hit[2] && m === "POST") job._cancel = true;
        else if (m !== "GET") return error(res, 405, "Method not allowed");
        return send(res, 200, publicJob(job));
      }
      // ---- projects collection
      if (path === "/api/projects" && m === "GET") {
        return send(res, 200, [...projects.values()].sort((a, b) => b.updated - a.updated).map(summary));
      }
      if (path === "/api/projects" && m === "POST") {
        const { fields, file } = parseMultipart(await body(req), req.headers["content-type"] || "");
        if (!file) return error(res, 422, [{ loc: ["body", "file"], msg: "Field required" }]);
        const ext = file.filename.slice(file.filename.lastIndexOf(".")).toLowerCase();
        if (!VIDEO_TYPES.has(ext))
          return error(res, 415, `Use a video file: ${[...VIDEO_TYPES].sort().join(", ")}`);
        if (file.size > maxUpload) return error(res, 413, "The file is larger than 2 GB.");
        let targets;
        try {
          targets = JSON.parse(fields.target_langs || "[]");
        } catch {
          return error(res, 422, "target_langs must be a JSON array");
        }
        if (!checkLangs(res, [...targets, ...(fields.source_lang ? [fields.source_lang] : [])])) return;
        const id = hex();
        const t = now();
        const stem = file.filename.replace(/\.[^.]+$/, "");
        const p = {
          id,
          name: (fields.name || "").trim() || stem,
          created: t,
          updated: t,
          ready: false,
          original_name: file.filename,
          size: file.size,
          video: null,
          source_lang: fields.source_lang || "",
          target_langs: targets,
          consent: false,
          models: Object.fromEntries(MODELS.filter((x) => x.default).map((x) => [x.stage, x.id])),
          options: { ...DEFAULT_OPTIONS },
          speakers: {},
          segments: [],
          unscripted: [],
          renders: [],
          completed: false,
        };
        projects.set(id, p);
        const job = makeJob("ingest", id);
        return send(res, 200, { project: full(p), job: publicJob(job) });
      }
      // ---- one project
      if ((hit = path.match(/^\/api\/projects\/([^/]+)(?:\/(.*))?$/))) {
        const pid = hit[1];
        const rest = hit[2] || "";
        const p = need(res, pid);
        if (!p?.id) return;
        if (rest === "" && m === "GET") return send(res, 200, full(p));
        if (rest === "" && m === "DELETE") {
          if (!idle(res, pid)) return;
          projects.delete(pid);
          return send(res, 200, { ok: true });
        }
        if (rest === "" && m === "PATCH") {
          if (!idle(res, pid)) return;
          const patch = await json(req);
          if (
            !checkLangs(res, [
              ...(patch.target_langs ?? []),
              ...(patch.source_lang ? [patch.source_lang] : []),
            ])
          )
            return;
          for (const [stage, id] of Object.entries(patch.models ?? {})) {
            if (!MODELS.some((x) => x.id === id && x.stage === stage))
              return error(res, 422, `Unknown model ${id} for ${stage}`);
          }
          if (patch.options?.timing_mode && !TIMING_MODES.includes(patch.options.timing_mode))
            return error(res, 422, `Unknown timing mode: ${patch.options.timing_mode}`);
          const nextModels = { ...p.models, ...(patch.models ?? {}) };
          const voice = MODELS.find((x) => x.id === nextModels.tts);
          // Checked only when the user changes languages or the voice model, so older projects stay editable.
          const recheck = patch.target_langs || patch.models?.tts;
          for (const l of recheck ? (patch.target_langs ?? p.target_langs) : []) {
            if (voice?.languages && !voice.languages.includes(l))
              return error(res, 422, `${voice.label} cannot speak ${LANGUAGES[l]}.`);
          }
          const { models, options, ...simple } = patch;
          Object.assign(p, simple);
          if (models) p.models = { ...p.models, ...models };
          if (options) p.options = { ...p.options, ...options };
          p.updated = now();
          p.cancelledLast = false;
          return send(res, 200, full(p));
        }
        if (rest === "retry-import" && m === "POST") {
          if (!idle(res, pid)) return;
          return send(res, 200, publicJob(makeJob("ingest", pid)));
        }
        if (rest === "complete" && m === "POST") {
          if (busy(pid)) return error(res, 409, "A job is still running for this project.");
          if (!p.segments.length && !p.renders.length)
            return error(res, 409, "There is nothing to review yet.");
          const { skipped_review } = await json(req);
          if (typeof skipped_review !== "boolean") return error(res, 422, "skipped_review is required");
          p.completed = true;
          p.updated = now();
          return send(res, 200, full(p));
        }
        if (rest === "segments" && m === "PUT") {
          if (!idle(res, pid)) return;
          const lines = (await json(req)).slice?.() ?? [];
          const sorted = [...lines].sort((a, b) => a.start - b.start);
          for (const [i, s] of sorted.entries()) {
            if (s.end - s.start < 0.2) return error(res, 422, `Line ${i + 1} must be at least 0.2 s long.`);
            if (s.end > (p.video?.duration ?? 0) + 0.05)
              return error(res, 422, `Line ${i + 1} ends after the video does.`);
            if (i && s.start < sorted[i - 1].end - 1e-3)
              return error(res, 422, `Lines ${i} and ${i + 1} overlap.`);
          }
          p.segments = sorted.map((s) => ({
            id: s.id || hex(),
            selected: true,
            pace: null,
            speaker: "S1",
            source: "",
            text: {},
            ...s,
          }));
          for (const s of p.segments) p.speakers[s.speaker] ??= { name: `Speaker ${s.speaker.slice(1)}` };
          p.updated = now();
          return send(res, 200, full(p));
        }
        if (rest === "transcribe" && m === "POST") {
          if (!p.ready) return error(res, 409, "The video is still being prepared.");
          if (!idle(res, pid)) return;
          if (!p.target_langs.length) return error(res, 422, "Choose at least one target language.");
          if (p.options.clone && !p.consent)
            return error(res, 422, "Confirm you have permission to clone the voice, or turn cloning off.");
          return send(res, 200, publicJob(makeJob("transcribe", pid)));
        }
        if (rest === "render" && m === "POST") {
          if (!p.ready) return error(res, 409, "The video is still being prepared.");
          if (!idle(res, pid)) return;
          const { lang } = await json(req);
          if (!checkLangs(res, [lang ?? ""])) return;
          return send(res, 200, publicJob(makeJob("render", pid, { lang })));
        }
        if ((hit = rest.match(/^speakers\/(S[1-9]\d?)$/)) && m === "PATCH") {
          if (!idle(res, pid)) return;
          if (!p.speakers[hit[1]]) return error(res, 404, "Unknown speaker");
          const { name } = await json(req);
          if (!name || name.length > 60) return error(res, 422, "name must be 1 to 60 characters");
          p.speakers[hit[1]].name = name;
          p.updated = now();
          return send(res, 200, full(p));
        }
        if (rest === "reset-script" && m === "POST") {
          if (!idle(res, pid)) return;
          p.segments = [];
          p.unscripted = [];
          p.updated = now();
          return send(res, 200, full(p));
        }
        if ((hit = rest.match(/^speakers\/([^/]+)\/reference$/)) && ["POST", "DELETE"].includes(m)) {
          if (!/^S[1-9]\d?$/.test(hit[1])) return error(res, 404, "Unknown speaker");
          if (!idle(res, pid)) return;
          if (m === "POST") {
            const { file } = parseMultipart(await body(req), req.headers["content-type"] || "");
            if (!file) return error(res, 422, [{ loc: ["body", "file"], msg: "Field required" }]);
            if (!/\.(wav|mp3|m4a|flac|ogg)$/i.test(file.filename))
              return error(res, 415, "Use an audio file: wav, mp3, m4a, flac or ogg");
            p.speakers[hit[1]] ??= { name: `Speaker ${hit[1].slice(1)}` };
            p.speakers[hit[1]].ref = `refs/${hit[1]}.wav`;
          } else {
            if (!p.speakers[hit[1]]) return error(res, 404, "Unknown speaker");
            delete p.speakers[hit[1]].ref;
            delete p.speakers[hit[1]].ref_text;
          }
          p.updated = now();
          return send(res, 200, full(p));
        }
        if ((hit = rest.match(/^renders\/([^/]+)$/)) && m === "DELETE") {
          if (!idle(res, pid)) return;
          if (!p.renders.some((v) => v.id === hit[1])) return error(res, 404, "Unknown render");
          p.renders = p.renders.filter((v) => v.id !== hit[1]);
          p.updated = now();
          return send(res, 200, full(p));
        }
        return send(res, 501, { detail: "Not implemented in the mock engine yet." });
      }
      return error(res, 404, "Not found");
    } catch (err) {
      return error(res, 500, String(err?.message ?? err));
    }
  });

  return {
    server,
    projects,
    jobs,
    tick,
    close: () =>
      new Promise((resolve) => {
        clearInterval(timer);
        server.close(() => resolve());
      }),
  };
}
