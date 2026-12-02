"use client";

import { useState } from "react";
import { Button, Dialog, TextField } from "@/components/ui";
import type { ProjectSummary } from "@/lib/api";

const MAX = 80;

/** Mount with a fresh `key` per project so the field starts with that project's name. */
export function RenameDialog({
  project,
  onClose,
  onSave,
  saving,
}: {
  project: ProjectSummary | null;
  onClose: () => void;
  onSave: (project: ProjectSummary, name: string) => void;
  saving: boolean;
}) {
  const [name, setName] = useState(project?.name ?? "");
  const trimmed = name.trim();
  const error =
    trimmed.length > MAX
      ? `Enter a name up to ${MAX} characters.`
      : trimmed === ""
        ? "Enter a name."
        : undefined;
  const unchanged = trimmed === project?.name;

  return (
    <Dialog
      open={project !== null}
      onClose={onClose}
      variant="form"
      title="Rename project"
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            variant="primary"
            type="submit"
            form="rename-project-form"
            loading={saving}
            disabled={Boolean(error) || unchanged}
            disabledReason={unchanged ? "Change the name to save." : error}
          >
            Save
          </Button>
        </>
      }
    >
      <form
        id="rename-project-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (project && !error && !unchanged && !saving) onSave(project, trimmed);
        }}
      >
        <TextField
          label="Project name"
          value={name}
          error={trimmed === "" && name !== "" ? undefined : error}
          onChange={(event) => setName(event.target.value)}
          data-autofocus
        />
      </form>
    </Dialog>
  );
}
