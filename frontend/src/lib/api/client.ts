import { getApiBaseUrl } from "./config";
import { ApiError, MESSAGES, kindFromStatus } from "./errors";

export type ApiRequestInit = Omit<RequestInit, "body"> & {
  /** Plain objects are sent as JSON; FormData is sent as-is (uploads). */
  body?: unknown;
  /** Milliseconds before the request is abandoned (default 30 s). */
  timeoutMs?: number;
};

const DEFAULT_TIMEOUT_MS = 30_000;

function extractDetail(payload: unknown): string | null {
  if (payload && typeof payload === "object" && "detail" in payload) {
    const detail = (payload as { detail: unknown }).detail;
    if (typeof detail === "string") return detail;
    if (detail !== undefined) return JSON.stringify(detail);
  }
  return null;
}

/** Thin typed wrapper over fetch for the engine's JSON API. Throws ApiError on any failure. */
export async function apiFetch<T>(path: string, init: ApiRequestInit = {}): Promise<T> {
  const { body, timeoutMs = DEFAULT_TIMEOUT_MS, headers, signal, ...rest } = init;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort("timeout"), timeoutMs);
  signal?.addEventListener("abort", () => controller.abort(signal.reason), { once: true });

  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  const requestHeaders = new Headers(headers);
  if (body !== undefined && !isForm && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`, {
      ...rest,
      headers: requestHeaders,
      body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (error) {
    if (controller.signal.aborted && controller.signal.reason === "timeout") {
      throw new ApiError("timeout", MESSAGES.timeout);
    }
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError("engine_unreachable", MESSAGES.engine_unreachable, {
      detail: error instanceof Error ? error.message : null,
    });
  } finally {
    clearTimeout(timer);
  }

  const text = await response.text();
  let payload: unknown = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  if (!response.ok) {
    const kind = kindFromStatus(response.status);
    throw new ApiError(kind, MESSAGES[kind], {
      status: response.status,
      detail: extractDetail(payload) ?? (typeof payload === "string" ? payload : null),
    });
  }

  return payload as T;
}
