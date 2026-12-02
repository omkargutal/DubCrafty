"use client";

import { useId, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { Button } from "./Button";
import styles from "./inputs.module.css";

/**
 * A drop target AND a real "Choose a file" button (keyboard and screen readers use the button).
 * It only hands the chosen file to `onFile`; validating it and uploading it are the caller's job.
 */
export function FileDropZone({
  onFile,
  accept,
  title = "Drop a video here",
  hint,
  error,
  disabled,
}: {
  onFile: (file: File) => void;
  accept: string;
  title?: string;
  hint?: string;
  error?: string;
  disabled?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const hintId = useId();
  const errorId = useId();

  const pick = (files: FileList | null) => {
    const file = files?.[0];
    if (file) onFile(file);
  };

  return (
    <div
      className={styles.drop}
      data-dragging={dragging || undefined}
      data-invalid={error ? true : undefined}
      onDragOver={(event) => {
        if (disabled) return;
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        if (!disabled) pick(event.dataTransfer.files);
      }}
    >
      <Upload size={28} aria-hidden="true" className={styles.dropIcon} />
      <p className={styles.dropTitle}>{title}</p>
      {hint && (
        <p id={hintId} className={styles.help}>
          {hint}
        </p>
      )}
      <input
        ref={input}
        type="file"
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        disabled={disabled}
        onChange={(event) => {
          pick(event.target.files);
          event.target.value = ""; // choosing the same file again must still fire
        }}
      />
      <Button
        variant="secondary"
        disabled={disabled}
        onClick={() => input.current?.click()}
        aria-describedby={[hint ? hintId : "", error ? errorId : ""].filter(Boolean).join(" ") || undefined}
      >
        Choose a file
      </Button>
      {error && (
        <p id={errorId} role="alert" className={styles.dropError}>
          {error}
        </p>
      )}
    </div>
  );
}
