/**
 * Error classes from Stage 09. Messages say what happened, what is safe, and what to do next,
 * and never expose raw codes (those live in `detail` for a "Details" disclosure).
 */
export type ApiErrorKind =
  "engine_unreachable" | "timeout" | "not_found" | "validation" | "conflict" | "server";

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | null;
  readonly detail: string | null;

  constructor(
    kind: ApiErrorKind,
    message: string,
    options: { status?: number | null; detail?: string | null } = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = options.status ?? null;
    this.detail = options.detail ?? null;
  }
}

export const MESSAGES: Record<ApiErrorKind, string> = {
  engine_unreachable:
    "Can't reach the DubCrafty engine. Your projects are safe. Make sure the engine is running, then try again.",
  timeout: "The engine took too long to answer. Your work is safe. Try again in a moment.",
  not_found: "That item isn't available. It may have been deleted.",
  validation: "Some of that information needs changing.",
  conflict: "That can't be done right now. Another task may be using it.",
  server: "Something went wrong inside the engine. Your work is safe. Try again, or check the engine log.",
};

export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError;
}

export function kindFromStatus(status: number): ApiErrorKind {
  if (status === 404) return "not_found";
  if (status === 409) return "conflict";
  if (status === 400 || status === 422) return "validation";
  return "server";
}
