/**
 * The backend is a separate service; the only link is HTTP (Stage 01 FR6).
 * Local development talks to the engine on localhost; a deployment sets the variable.
 */
export const DEFAULT_API_BASE_URL = "http://127.0.0.1:8765";

export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL;
  return (configured && configured.trim() !== "" ? configured : DEFAULT_API_BASE_URL).replace(/\/+$/, "");
}
