"use client";

import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { File as FileIcon } from "lucide-react";
import { Banner, Button, Dialog, FileDropZone, ProgressBar, TextField, useToast } from "@/components/ui";
import { createProject, isApiError, projectKeys } from "@/lib/api";
import { VIDEO_EXTENSIONS, formatBytes, nameFromFile, projectHref, validateVideoFile } from "@/lib/domain";
import styles from "./projects.module.css";

/**
 * New project: choose a video (and optionally a name). Languages are chosen in Setup, so adding a video stays
 * one deliberate action. Mount with a fresh `key` each time it opens so its state starts clean.
 */
export function CreateProjectDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | undefined>();
  const [name, setName] = useState("");
  const [nameTouched, setNameTouched] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | undefined>();
  const abort = useRef<AbortController | null>(null);
  const client = useQueryClient();
  const router = useRouter();
  const toast = useToast();

  const upload = useMutation({
    mutationFn: (input: { file: File; name: string }) => {
      abort.current = new AbortController();
      return createProject(input, setProgress, abort.current.signal);
    },
    onSuccess: async ({ project }) => {
      await client.invalidateQueries({ queryKey: projectKeys.all });
      toast.show({
        message: `Added “${project.name}”. We're preparing the video.`,
        action: { label: "Open", onAction: () => router.push(projectHref(project.id)) },
      });
      onClose();
    },
    onError: (e) => {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setProgress(null);
      setError(isApiError(e) ? e.message : "Something went wrong. Try again.");
    },
  });

  const choose = (next: File) => {
    const problem = validateVideoFile(next);
    setFileError(problem ?? undefined);
    setError(undefined);
    if (problem) return;
    setFile(next);
    if (!nameTouched) setName(nameFromFile(next.name));
  };

  const close = () => {
    abort.current?.abort(); // closing while uploading cancels the upload; no project is created
    onClose();
  };

  const uploading = upload.isPending;
  const percent = progress === null ? 0 : Math.round(progress * 100);

  return (
    <Dialog
      open={open}
      onClose={close}
      variant="form"
      title="New project"
      description="Add a video. You can choose languages next."
      footer={
        <>
          <Button onClick={close}>Cancel</Button>
          <Button
            variant="primary"
            type="submit"
            form="create-project-form"
            loading={uploading}
            disabled={!file}
            disabledReason="Choose a video to continue."
          >
            {uploading ? "Adding" : "Add video"}
          </Button>
        </>
      }
    >
      <form
        id="create-project-form"
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault();
          if (!file || uploading) return;
          setError(undefined);
          upload.mutate({ file, name: name.trim() });
        }}
      >
        {file ? (
          <div className={styles.fileRow}>
            <FileIcon size={20} aria-hidden="true" />
            <div className={styles.fileText}>
              <span className={styles.fileName}>{file.name}</span>
              <span className="muted mono">{formatBytes(file.size)}</span>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setFile(null)} disabled={uploading}>
              Remove
            </Button>
          </div>
        ) : (
          <FileDropZone
            onFile={choose}
            accept={VIDEO_EXTENSIONS.join(",")}
            hint="MP4, MOV, MKV, WebM · up to 2 GB"
            error={fileError}
          />
        )}
        <TextField
          label="Project name"
          help="Optional. You can rename it later."
          value={name}
          maxLength={80}
          disabled={uploading}
          onChange={(event) => {
            setName(event.target.value);
            setNameTouched(true);
          }}
        />
        {uploading && (
          <div className={styles.progress}>
            <span className="muted">{percent < 100 ? `Uploading… ${percent}%` : "Preparing the video…"}</span>
            <ProgressBar label="Upload progress" value={percent < 100 ? percent : undefined} />
          </div>
        )}
        {error && <Banner tone="error">{error}</Banner>}
      </form>
    </Dialog>
  );
}
