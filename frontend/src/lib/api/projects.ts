import { apiFetch } from "./client";
import { ApiError, MESSAGES } from "./errors";
import { getApiBaseUrl } from "./config";
import type { Job, Project, ProjectSummary } from "./types";

export const projectKeys = {
  all: ["projects"] as const,
  list: () => ["projects", "list"] as const,
  detail: (id: string) => ["projects", "detail", id] as const,
};

export const listProjects = () => apiFetch<ProjectSummary[]>("/api/projects");
export const getProject = (id: string) => apiFetch<Project>(`/api/projects/${id}`);
export const renameProject = (id: string, name: string) =>
  apiFetch<Project>(`/api/projects/${id}`, { method: "PATCH", body: { name } });
export const deleteProject = (id: string) =>
  apiFetch<{ ok: boolean }>(`/api/projects/${id}`, { method: "DELETE" });
export const retryImport = (id: string) =>
  apiFetch<Job>(`/api/projects/${id}/retry-import`, { method: "POST" });

export type UploadResult = { project: Project; job: Job };

/**
 * Creates a project by uploading a video. Uses XMLHttpRequest because `fetch` cannot report upload progress, and
 * the upload is the one step where users watch a bar. Failures are ApiErrors with plain-language messages.
 */
export function createProject(
  input: { file: File; name?: string },
  onProgress?: (fraction: number) => void,
  signal?: AbortSignal,
): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${getApiBaseUrl()}/api/projects`);
    xhr.responseType = "text";

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(event.loaded / event.total);
    };
    xhr.onerror = () => reject(new ApiError("engine_unreachable", MESSAGES.engine_unreachable));
    xhr.ontimeout = () => reject(new ApiError("timeout", MESSAGES.timeout));
    xhr.onabort = () => reject(new DOMException("Upload cancelled", "AbortError"));
    xhr.onload = () => {
      let payload: unknown = null;
      try {
        payload = JSON.parse(xhr.responseText);
      } catch {
        payload = xhr.responseText;
      }
      if (xhr.status >= 200 && xhr.status < 300) return resolve(payload as UploadResult);
      const detail =
        payload && typeof payload === "object" && "detail" in payload
          ? String((payload as { detail: unknown }).detail)
          : null;
      reject(uploadError(xhr.status, detail));
    };
    signal?.addEventListener("abort", () => xhr.abort(), { once: true });

    const form = new FormData();
    form.set("file", input.file, input.file.name);
    if (input.name?.trim()) form.set("name", input.name.trim());
    xhr.send(form);
  });
}

/** Upload failures say what is wrong with the file and what to try (Stage 06 wording). */
function uploadError(status: number, detail: string | null): ApiError {
  if (status === 413)
    return new ApiError(
      "validation",
      "That video is too large. The limit is 2 GB. Try compressing it first.",
      { status, detail },
    );
  if (status === 415)
    return new ApiError("validation", "That file type isn't supported. Use MP4, MOV, MKV or WebM.", {
      status,
      detail,
    });
  if (status === 422)
    return new ApiError("validation", "We couldn't read that video. Try another file.", { status, detail });
  return new ApiError("server", MESSAGES.server, { status, detail });
}
