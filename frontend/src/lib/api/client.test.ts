import { afterEach, describe, expect, it, vi } from "vitest";
import { apiFetch, ApiError, getApiBaseUrl } from "./index";

/** Awaits a promise that must reject with an ApiError and returns it. */
async function failure(promise: Promise<unknown>): Promise<ApiError> {
  try {
    await promise;
  } catch (error) {
    return error as ApiError;
  }
  throw new Error("expected the request to fail");
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("getApiBaseUrl", () => {
  it("defaults to the local engine", () => {
    expect(getApiBaseUrl()).toBe("http://127.0.0.1:8765");
  });

  it("uses the configured URL without a trailing slash", () => {
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://api.example.test///");
    expect(getApiBaseUrl()).toBe("https://api.example.test");
  });
});

describe("apiFetch", () => {
  it("returns parsed JSON", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(json([{ id: "p1" }]));
    await expect(apiFetch<{ id: string }[]>("/api/projects")).resolves.toEqual([{ id: "p1" }]);
    expect(fetchMock.mock.calls[0][0]).toBe("http://127.0.0.1:8765/api/projects");
  });

  it("sends objects as JSON", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(json({ ok: true }));
    await apiFetch("/api/projects", { method: "POST", body: { name: "x" } });
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(init.body).toBe('{"name":"x"}');
    expect(new Headers(init.headers).get("Content-Type")).toBe("application/json");
  });

  it("maps a missing item to a plain-language not_found error", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(json({ detail: "project p9 not found" }, 404));
    const error = await failure(apiFetch("/api/projects/p9"));
    expect(error).toBeInstanceOf(ApiError);
    expect(error.kind).toBe("not_found");
    expect(error.status).toBe(404);
    expect(error.detail).toBe("project p9 not found");
    expect(error.message).not.toMatch(/404|p9/);
  });

  it("maps validation, conflict and server failures", async () => {
    const mock = vi.spyOn(globalThis, "fetch");
    mock.mockResolvedValueOnce(json({ detail: [{ msg: "bad" }] }, 422));
    expect((await failure(apiFetch("/x"))).kind).toBe("validation");
    mock.mockResolvedValueOnce(json({ detail: "busy" }, 409));
    expect((await failure(apiFetch("/x"))).kind).toBe("conflict");
    mock.mockResolvedValueOnce(new Response("boom", { status: 500 }));
    const server = await failure(apiFetch("/x"));
    expect(server.kind).toBe("server");
    expect(server.detail).toBe("boom");
  });

  it("reports an unreachable engine when the network fails", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("fetch failed"));
    const error = await failure(apiFetch("/api/projects"));
    expect(error.kind).toBe("engine_unreachable");
    expect(error.message).toMatch(/projects are safe/i);
  });

  it("times out slow requests", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(
      (_url, init) =>
        new Promise((_resolve, reject) => {
          (init as RequestInit).signal?.addEventListener("abort", () =>
            reject(new DOMException("aborted", "AbortError")),
          );
        }),
    );
    const error = await failure(apiFetch("/slow", { timeoutMs: 20 }));
    expect(error.kind).toBe("timeout");
  });
});
