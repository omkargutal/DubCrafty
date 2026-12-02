/** Video upload rules from the contract (POST /api/projects): allowed types and the 2 GB limit. */
export const VIDEO_EXTENSIONS = [".mp4", ".mov", ".m4v", ".mkv", ".webm", ".avi"] as const;
export const MAX_UPLOAD_BYTES = 2 * 1024 ** 3;

export function formatBytes(bytes: number): string {
  if (bytes < 1024 ** 2) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(bytes < 10 * 1024 ** 2 ? 1 : 0)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
}

/** A plain-language reason the file cannot be used, or null when it is fine to upload. */
export function validateVideoFile(file: { name: string; size: number }): string | null {
  const dot = file.name.lastIndexOf(".");
  const extension = dot >= 0 ? file.name.slice(dot).toLowerCase() : "";
  if (!(VIDEO_EXTENSIONS as readonly string[]).includes(extension)) {
    return "That file type isn't supported. Use MP4, MOV, MKV or WebM.";
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return `That video is ${formatBytes(file.size)}. The limit is 2 GB. Try compressing it first.`;
  }
  if (file.size === 0) return "That file is empty. Try another file.";
  return null;
}

/** The project name suggested from a file name: the name without its extension. */
export function nameFromFile(fileName: string): string {
  const dot = fileName.lastIndexOf(".");
  return (dot > 0 ? fileName.slice(0, dot) : fileName).trim();
}
