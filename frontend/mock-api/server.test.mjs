// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createMockServer, IMPLEMENTED } from "./server.mjs";
import { checkResponse, operations } from "./contract.mjs";
import { LANGUAGES as MOCK_LANGUAGES } from "./seed.mjs";
import { LANGUAGES as DOMAIN_LANGUAGES } from "../src/lib/domain/languages";

// Operations in the contract that the mock does not build yet. Adding an operation to the contract without
// listing it here (or implementing it) fails the coverage test below, so the mock cannot silently drift.
const NOT_YET = ["previewLine", "translate"];

let mock;
let base;

beforeEach(async () => {
  mock = createMockServer({ tickMs: 1e9 }); // jobs advance only when a test calls mock.tick()
  await new Promise((r) => mock.server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${mock.server.address().port}`;
});
afterEach(() => mock.close());

/** Calls the mock and fails the test if the response does not match the contract. */
async function call(method, path, { json, form, headers } = {}) {
  const init = { method, headers: { ...headers } };
  if (json !== undefined) {
    init.body = JSON.stringify(json);
    init.headers["Content-Type"] = "application/json";
  }
  if (form) init.body = form;
  const res = await fetch(base + path, init);
  const text = await res.text();
  const body = text && res.headers.get("content-type")?.includes("json") ? JSON.parse(text) : text;
  const problems =
    res.headers.get("content-type")?.includes("json") || res.status === 501
      ? checkResponse(method, path.split("?")[0], res.status, body)
      : [];
  if (res.status !== 501) expect(problems, `${method} ${path} -> ${res.status}`).toEqual([]);
  return { status: res.status, body, headers: res.headers };
}

const upload = (filename, extra = {}) => {
  const form = new FormData();
  form.set("file", new Blob(["fake video bytes"]), filename);
  for (const [k, v] of Object.entries(extra)) form.set(k, v);
  return form;
};
const runJobs = (n = 12) => Array.from({ length: n }, () => mock.tick());
const byName = async (name) => (await call("GET", "/api/projects")).body.find((p) => p.name === name);

describe("contract coverage", () => {
  it("implements or explicitly defers every operation in the contract", () => {
    const ids = operations().map((o) => o.operationId);
    expect(ids.filter((id) => !IMPLEMENTED.includes(id) && !NOT_YET.includes(id))).toEqual([]);
    expect(IMPLEMENTED.filter((id) => !ids.includes(id))).toEqual([]);
  });

  it("answers 501 for operations that are not built yet", async () => {
    const { projects } = mock;
    const pid = [...projects.keys()][0];
    const res = await call("POST", `/api/projects/${pid}/translate`, { json: { lang: "hi" } });
    expect(res.status).toBe(501);
  });

  it("uses the same 39 languages as the frontend", () => {
    expect(MOCK_LANGUAGES).toEqual(Object.fromEntries(DOMAIN_LANGUAGES));
  });
});

describe("projects", () => {
  it("lists projects covering the overall statuses, newest edit first, matching the contract", async () => {
    const { body, status } = await call("GET", "/api/projects");
    expect(status).toBe(200);
    const statuses = new Set(body.map((p) => p.status));
    for (const s of ["draft", "processing", "review_required", "completed", "failed", "cancelled"])
      expect(statuses).toContain(s);
    expect(body.map((p) => p.updated)).toEqual([...body.map((p) => p.updated)].sort((a, b) => b - a));
  });

  it("derives per-language dubbed languages and flagged lines", async () => {
    const launch = await byName("Launch announcement");
    expect(launch.dubbed_langs.sort()).toEqual(["hi", "mr"]);
    expect(launch.flagged_lines).toBeGreaterThan(0);
    expect(launch.status).toBe("completed");
  });

  it("creates a project from an upload and imports it in the background", async () => {
    const created = await call("POST", "/api/projects", {
      form: upload("Self intro.mp4", { source_lang: "en", target_langs: '["hi","mr"]' }),
    });
    expect(created.status).toBe(200);
    expect(created.body.project.name).toBe("Self intro");
    expect(created.body.project.ready).toBe(false);
    expect(created.body.job.kind).toBe("ingest");
    expect(created.body.job.stages).toEqual(["audio_extraction", "completed"]);

    runJobs();
    const job = (await call("GET", `/api/jobs/${created.body.job.id}`)).body;
    expect(job.status).toBe("done");
    const project = (await call("GET", `/api/projects/${created.body.project.id}`)).body;
    expect(project.ready).toBe(true);
    expect(project.status).toBe("draft");
    expect(project.video.duration).toBeGreaterThan(0);
  });

  it("rejects unsupported file types and unknown languages", async () => {
    expect((await call("POST", "/api/projects", { form: upload("notes.txt") })).status).toBe(415);
    expect(
      (await call("POST", "/api/projects", { form: upload("a.mp4", { target_langs: '["xx"]' }) })).status,
    ).toBe(422);
    const noFile = await call("POST", "/api/projects", { form: new FormData() });
    expect(noFile.status).toBe(422);
  });

  it("rejects an upload over the size limit", async () => {
    const small = createMockServer({ tickMs: 1e9, maxUpload: 4 });
    await new Promise((r) => small.server.listen(0, "127.0.0.1", r));
    const res = await fetch(`http://127.0.0.1:${small.server.address().port}/api/projects`, {
      method: "POST",
      body: upload("big.mp4"),
    });
    expect(res.status).toBe(413);
    await small.close();
  });

  it("fails the import of a corrupt file, then shows Failed, and lets the import be retried", async () => {
    const created = await call("POST", "/api/projects", { form: upload("corrupt.mp4") });
    runJobs();
    const job = (await call("GET", `/api/jobs/${created.body.job.id}`)).body;
    expect(job.status).toBe("error");
    expect(job.error).toMatch(/could not be read/i);
    expect((await call("GET", `/api/projects/${created.body.project.id}`)).body.status).toBe("failed");
    const retry = await call("POST", `/api/projects/${created.body.project.id}/retry-import`);
    expect(retry.status).toBe(200);
    expect((await call("POST", `/api/projects/${created.body.project.id}/retry-import`)).status).toBe(409);
  });

  it("refuses changes and deletion with 409 while a job runs, and 404 for unknown projects", async () => {
    const demo = await byName("Product demo");
    expect(demo.status).toBe("processing");
    expect((await call("PATCH", `/api/projects/${demo.id}`, { json: { name: "x" } })).status).toBe(409);
    expect((await call("DELETE", `/api/projects/${demo.id}`)).status).toBe(409);
    expect((await call("GET", "/api/projects/ffffffffffff")).status).toBe(404);
    expect((await call("GET", "/api/projects/not-an-id")).status).toBe(404);
  });

  it("updates settings, merging models and options, and deletes an idle project", async () => {
    const intro = await byName("Self intro, English");
    const patched = await call("PATCH", `/api/projects/${intro.id}`, {
      json: { name: "Renamed", models: { lipsync: "none" }, options: { timing_mode: "natural_speech" } },
    });
    expect(patched.body.name).toBe("Renamed");
    expect(patched.body.models.tts).toBe("chatterbox"); // other stages keep their model
    expect(patched.body.options.timing_mode).toBe("natural_speech");
    expect(patched.body.options.takes).toBe(1);
    expect(
      (await call("PATCH", `/api/projects/${intro.id}`, { json: { target_langs: ["xx"] } })).status,
    ).toBe(422);
    expect(
      (await call("PATCH", `/api/projects/${intro.id}`, { json: { models: { tts: "nope" } } })).status,
    ).toBe(422);
    expect((await call("DELETE", `/api/projects/${intro.id}`)).status).toBe(200);
    expect((await call("GET", `/api/projects/${intro.id}`)).status).toBe(404);
  });
});

describe("versions and jobs", () => {
  it("renders a NEW version for the language and never reuses or overwrites a number", async () => {
    const launch = await byName("Launch announcement");
    const before = (await call("GET", `/api/projects/${launch.id}`)).body;
    expect(
      before.renders
        .filter((v) => v.lang === "hi")
        .map((v) => v.number)
        .sort(),
    ).toEqual([1, 2]);

    const job = (await call("POST", `/api/projects/${launch.id}/render`, { json: { lang: "hi" } })).body;
    runJobs();
    expect((await call("GET", `/api/jobs/${job.id}`)).body.status).toBe("done");
    const after = (await call("GET", `/api/projects/${launch.id}`)).body;
    expect(
      after.renders
        .filter((v) => v.lang === "hi")
        .map((v) => v.number)
        .sort(),
    ).toEqual([1, 2, 3]);
    expect(after.renders.filter((v) => v.lang === "mr")).toHaveLength(1); // Marathi untouched
    expect(after.renders[0].settings.timing_mode).toBeDefined();
    expect(after.status).toBe("review_required"); // new content needs review again
  });

  it("omits Lip Synchronization from a job's stages when lip sync is off", async () => {
    const intro = await byName("Self intro, English");
    const withLips = (await call("POST", `/api/projects/${intro.id}/render`, { json: { lang: "hi" } })).body;
    expect(withLips.stages).toContain("lip_synchronization");
    runJobs();
    await call("PATCH", `/api/projects/${intro.id}`, { json: { models: { lipsync: "none" } } });
    const without = (await call("POST", `/api/projects/${intro.id}/render`, { json: { lang: "hi" } })).body;
    expect(without.stages).not.toContain("lip_synchronization");
    expect(without.stages.at(-1)).toBe("completed");
  });

  it("runs one model job at a time and reports stages as a job progresses", async () => {
    const intro = await byName("Self intro, English");
    for (const name of ["Self intro, English", "Podcast clip 14"]) {
      await call("PATCH", `/api/projects/${(await byName(name)).id}`, { json: { consent: true } });
    }
    const a = (await call("POST", `/api/projects/${intro.id}/transcribe`, { json: { translate: true } }))
      .body;
    const podcast = await byName("Podcast clip 14");
    const b = (await call("POST", `/api/projects/${podcast.id}/transcribe`, { json: {} })).body;
    mock.tick();
    const states = [
      (await call("GET", `/api/jobs/${a.id}`)).body,
      (await call("GET", `/api/jobs/${b.id}`)).body,
    ];
    // The seeded render for Product demo is already running, so both new jobs wait their turn.
    expect(states.map((j) => j.status)).toEqual(["queued", "queued"]);
    expect((await byName("Self intro, English")).status).toBe("queued");
  });

  it("lists, filters and cancels jobs", async () => {
    const all = await call("GET", "/api/jobs");
    expect(all.body.length).toBeGreaterThan(0);
    const running = await call("GET", "/api/jobs?status=running");
    expect(running.body.every((j) => j.status === "running")).toBe(true);
    const job = running.body[0];
    expect((await call("POST", `/api/jobs/${job.id}/cancel`)).body.cancel_requested).toBeUndefined(); // internal flag is not exposed
    mock.tick();
    expect((await call("GET", `/api/jobs/${job.id}`)).body.status).toBe("cancelled");
    expect((await call("GET", "/api/jobs/ffffffffffff")).status).toBe(404);
  });

  it("deletes one version without touching the others", async () => {
    const launch = await byName("Launch announcement");
    const project = (await call("GET", `/api/projects/${launch.id}`)).body;
    const target = project.renders.find((v) => v.lang === "hi" && v.number === 1);
    const res = await call("DELETE", `/api/projects/${launch.id}/renders/${target.id}`);
    expect(res.body.renders.map((v) => v.id)).not.toContain(target.id);
    expect(res.body.renders).toHaveLength(2);
    expect((await call("DELETE", `/api/projects/${launch.id}/renders/${target.id}`)).status).toBe(404);
  });
});

describe("review, script and speakers", () => {
  it("completes a project after review or when review is skipped, and refuses when there is nothing to review", async () => {
    const intro = await byName("Self intro, English");
    const done = await call("POST", `/api/projects/${intro.id}/complete`, { json: { skipped_review: true } });
    expect(done.body.status).toBe("completed");
    expect((await call("POST", `/api/projects/${intro.id}/complete`, { json: {} })).status).toBe(422);
    const podcast = await byName("Podcast clip 14");
    expect(
      (await call("POST", `/api/projects/${podcast.id}/complete`, { json: { skipped_review: false } }))
        .status,
    ).toBe(409);
  });

  it("validates script lines the way the engine does", async () => {
    const intro = await byName("Self intro, English");
    const ok = await call("PUT", `/api/projects/${intro.id}/segments`, {
      json: [
        { start: 1, end: 3, source: "a", speaker: "S1" },
        { start: 3.5, end: 6, source: "b", speaker: "S2" },
      ],
    });
    expect(ok.status).toBe(200);
    expect(ok.body.segments).toHaveLength(2);
    expect(ok.body.segments[0].id).toMatch(/^[a-f0-9]{12}$/);
    const tooShort = await call("PUT", `/api/projects/${intro.id}/segments`, {
      json: [{ start: 1, end: 1.1 }],
    });
    expect(tooShort.status).toBe(422);
    const overlap = await call("PUT", `/api/projects/${intro.id}/segments`, {
      json: [
        { start: 1, end: 3 },
        { start: 2, end: 5 },
      ],
    });
    expect(overlap.body.detail).toMatch(/overlap/);
    const past = await call("PUT", `/api/projects/${intro.id}/segments`, { json: [{ start: 70, end: 90 }] });
    expect(past.body.detail).toMatch(/ends after the video/);
  });

  it("renames a speaker", async () => {
    const intro = await byName("Self intro, English");
    const res = await call("PATCH", `/api/projects/${intro.id}/speakers/S1`, { json: { name: "Host" } });
    expect(res.body.speakers.S1.name).toBe("Host");
    expect(
      (await call("PATCH", `/api/projects/${intro.id}/speakers/S9`, { json: { name: "x" } })).status,
    ).toBe(404);
    expect(
      (await call("PATCH", `/api/projects/${intro.id}/speakers/S1`, { json: { name: "" } })).status,
    ).toBe(422);
  });
});

describe("catalog, media and browser access", () => {
  it("serves the catalog with defaults per stage", async () => {
    const { body } = await call("GET", "/api/catalog");
    expect(body.stages).toEqual(["asr", "translate", "tts", "separate", "lipsync"]);
    expect(Object.keys(body.defaults)).toHaveLength(5);
    expect(body.options.timing_mode).toBe("preserve_original");
    expect(Object.keys(body.languages)).toHaveLength(39);
  });

  it("starts a model download, returning the same job for a repeat request", async () => {
    const first = await call("POST", "/api/models/whisper-small/download");
    const again = await call("POST", "/api/models/whisper-small/download");
    expect(again.body.id).toBe(first.body.id);
    expect((await call("POST", "/api/models/nope/download")).status).toBe(400);
  });

  it("serves a thumbnail and the waveform peaks, and 404s for missing files", async () => {
    const intro = await byName("Self intro, English");
    const thumb = await fetch(`${base}/media/${intro.id}/thumb.jpg`);
    expect(thumb.status).toBe(200);
    const peaks = await call("GET", `/media/${intro.id}/peaks.json`);
    expect(Array.isArray(peaks.body)).toBe(true);
    expect(peaks.body.every((n) => n >= 0 && n <= 1)).toBe(true);
    expect((await call("GET", `/media/${intro.id}/nope.bin`)).status).toBe(404);
  });

  it("allows the frontend origin (CORS) including the preflight for writes", async () => {
    const pre = await fetch(`${base}/api/projects`, {
      method: "OPTIONS",
      headers: { Origin: "http://localhost:3000" },
    });
    expect(pre.status).toBe(204);
    expect(pre.headers.get("access-control-allow-origin")).toBe("http://localhost:3000");
    expect(pre.headers.get("access-control-allow-methods")).toContain("PATCH");
  });
});

describe("setup rules (mock of contract behaviour the backend must implement)", () => {
  const sample = () => {
    const form = new FormData();
    form.set("file", new Blob(["fake audio"]), "me.wav");
    return form;
  };

  it("rejects a target language the chosen voice model cannot speak, and an unknown timing mode", async () => {
    const intro = await byName("Self intro, English");
    const bad = await call("PATCH", `/api/projects/${intro.id}`, { json: { target_langs: ["ja"] } });
    expect(bad.status).toBe(422);
    expect(bad.body.detail).toMatch(/cannot speak Japanese/);
    expect(
      (await call("PATCH", `/api/projects/${intro.id}`, { json: { options: { timing_mode: "warp" } } }))
        .status,
    ).toBe(422);
    const ok = await call("PATCH", `/api/projects/${intro.id}`, {
      json: { options: { timing_mode: "fit_original_duration" } },
    });
    expect(ok.body.options.timing_mode).toBe("fit_original_duration");
  });

  it("only starts the script job with a target language and, when cloning, voice consent", async () => {
    const podcast = await byName("Podcast clip 14");
    await call("PATCH", `/api/projects/${podcast.id}`, { json: { target_langs: [] } });
    expect((await call("POST", `/api/projects/${podcast.id}/transcribe`, { json: {} })).status).toBe(422);
    await call("PATCH", `/api/projects/${podcast.id}`, { json: { target_langs: ["hi"] } });
    const noConsent = await call("POST", `/api/projects/${podcast.id}/transcribe`, { json: {} });
    expect(noConsent.status).toBe(422);
    expect(noConsent.body.detail).toMatch(/permission/);
    await call("PATCH", `/api/projects/${podcast.id}`, { json: { consent: true } });
    expect((await call("POST", `/api/projects/${podcast.id}/transcribe`, { json: {} })).status).toBe(200);
  });

  it("creates a speaker when a voice sample is uploaded, clears it, and refuses non-audio", async () => {
    const podcast = await byName("Podcast clip 14");
    const up = await call("POST", `/api/projects/${podcast.id}/speakers/S3/reference`, { form: sample() });
    expect(up.status).toBe(200);
    expect(up.body.speakers.S3.ref).toBeTruthy();
    const bad = new FormData();
    bad.set("file", new Blob(["x"]), "notes.txt");
    expect(
      (await call("POST", `/api/projects/${podcast.id}/speakers/S3/reference`, { form: bad })).status,
    ).toBe(415);
    const cleared = await call("DELETE", `/api/projects/${podcast.id}/speakers/S3/reference`);
    expect(cleared.body.speakers.S3.ref).toBeUndefined();
  });

  it("starts the script again: lines are removed, versions are kept, and it waits for running jobs", async () => {
    const launch = await byName("Launch announcement");
    const reset = await call("POST", `/api/projects/${launch.id}/reset-script`);
    expect(reset.body.segments).toEqual([]);
    expect(reset.body.renders.length).toBe(3);
    const demo = await byName("Product demo"); // has a seeded running job
    expect((await call("POST", `/api/projects/${demo.id}/reset-script`)).status).toBe(409);
  });
});
