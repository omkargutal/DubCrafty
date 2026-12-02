"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, ShieldCheck, Upload, X } from "lucide-react";
import {
  Banner,
  Button,
  ButtonLink,
  Card,
  Checkbox,
  ConfirmDialog,
  Dialog,
  JobStatusChip,
  KeyValueList,
  ProgressBar,
  Radio,
  RadioGroup,
  Select,
  StatusChip,
  Switch,
  useToast,
} from "@/components/ui";
import {
  catalogKeys,
  clearVoiceReference,
  getApiBaseUrl,
  getCatalog,
  isApiError,
  projectKeys,
  resetScript,
  startScript,
  updateProject,
  uploadVoiceReference,
  type Catalog,
  type Model,
  type Project,
  type ProjectPatch,
} from "@/lib/api";
import {
  LANGUAGES,
  RECIPE_STAGES,
  TIMING_MODES,
  TIMING_OPTIONS,
  DEFAULT_TIMING_MODE,
  languageName,
  modelBlock,
  pendingDownloads,
  projectHref,
  setupBlockers,
  type TimingMode,
} from "@/lib/domain";
import { ProjectShell } from "./ProjectShell";
import styles from "./setup.module.css";

type SaveState = "idle" | "saving" | "saved" | "failed";

function problem(error: unknown, action: string): string {
  if (isApiError(error) && error.kind === "conflict")
    return `Couldn't ${action}: a task is still running for this project. Wait for it to finish.`;
  return isApiError(error) ? `Couldn't ${action}. ${error.message}` : `Couldn't ${action}. Try again.`;
}

/** Setup: say what to dub, in which languages, with which voice. Every choice saves as it is made. */
export function SetupView() {
  return <ProjectShell step="setup">{(project) => <Setup project={project} />}</ProjectShell>;
}

function Setup({ project: saved }: { project: Project }) {
  const client = useQueryClient();
  const toast = useToast();
  const catalogQuery = useQuery({ queryKey: catalogKeys.all, queryFn: getCatalog, staleTime: 60_000 });
  const [save, setSave] = useState<SaveState>("idle");
  const [changing, setChanging] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [details, setDetails] = useState(false);
  const [extraSpeakers, setExtraSpeakers] = useState<string[]>([]);
  // Saves go through one queue so two quick choices never reach the engine out of order.
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const inFlight = useRef(0);
  const dropOverlayWhenSaved = useRef(false);
  // A choice shows at once from this overlay (it updates in the same event, so a controlled input never flickers back)
  // and is dropped when the engine has confirmed it.
  const [overlay, setOverlay] = useState<ProjectPatch>({});
  useEffect(() => {
    if (!dropOverlayWhenSaved.current) return;
    dropOverlayWhenSaved.current = false;
    setOverlay({});
  }, [saved]);
  const p: Project = {
    ...saved,
    ...overlay,
    models: { ...saved.models, ...(overlay.models ?? {}) },
    options: { ...saved.options, ...(overlay.options ?? {}) },
  } as Project;

  const detailKey = projectKeys.detail(p.id);
  const job = p.active_jobs?.[0];
  const busy = Boolean(job);

  const apply = (next: Project) => {
    client.setQueryData(detailKey, next);
    client.invalidateQueries({ queryKey: projectKeys.list() });
  };

  /** Shows the choice at once, then saves it; on failure the engine's version is restored. */
  const patch = (changes: ProjectPatch) => {
    setOverlay((o) => ({
      ...o,
      ...changes,
      models: { ...o.models, ...(changes.models ?? {}) },
      options: { ...o.options, ...(changes.options ?? {}) },
    }));
    setSave("saving");
    inFlight.current += 1;
    // On success the overlay is dropped once the confirmed project has rendered (see the effect above), so the
    // screen never flickers back to the old value in between. On failure it is dropped at once.
    const settle = (ok: boolean) => {
      inFlight.current -= 1;
      if (inFlight.current !== 0) return;
      if (!ok) return setOverlay({});
      dropOverlayWhenSaved.current = true;
      // If the engine confirmed exactly what is already shown, the project object does not change; do not wait for it.
      setTimeout(() => {
        if (!dropOverlayWhenSaved.current) return;
        dropOverlayWhenSaved.current = false;
        setOverlay({});
      }, 400);
    };
    queue.current = queue.current
      .catch(() => undefined)
      .then(() => updateProject(p.id, changes))
      .then((confirmed) => {
        apply(confirmed);
        setSave("saved");
        settle(true);
      })
      .catch((error) => {
        setSave("failed");
        toast.show({ message: problem(error, "save that choice"), tone: "error" });
        client.invalidateQueries({ queryKey: detailKey });
        settle(false);
      });
  };

  const start = useMutation({
    mutationFn: () => startScript(p.id),
    onSuccess: () => client.invalidateQueries({ queryKey: projectKeys.all }),
    onError: (error) => toast.show({ message: problem(error, "start the script"), tone: "error" }),
  });
  const again = useMutation({
    mutationFn: () => resetScript(p.id),
    onSuccess: (next) => {
      apply(next);
      setConfirmReset(false);
      toast.show({ message: "The script was removed. Your versions are untouched." });
    },
    onError: (error) => {
      setConfirmReset(false);
      toast.show({ message: problem(error, "start the script again"), tone: "error" });
    },
  });
  const upload = useMutation({
    mutationFn: ({ speaker, file }: { speaker: string; file: File }) =>
      uploadVoiceReference(p.id, speaker, file),
    onSuccess: apply,
    onError: (error) =>
      toast.show({
        message:
          isApiError(error) && error.status === 415
            ? "That audio file type isn't supported. Try a WAV or MP3 file."
            : problem(error, "add that voice sample"),
        tone: "error",
      }),
  });
  const clear = useMutation({
    mutationFn: (speaker: string) => clearVoiceReference(p.id, speaker),
    onSuccess: apply,
    onError: (error) => toast.show({ message: problem(error, "remove that voice sample"), tone: "error" }),
  });

  if (catalogQuery.isPending) return <p role="status">Loading choices…</p>;
  if (catalogQuery.isError)
    return (
      <Banner
        tone="error"
        title="Couldn't load the model choices."
        action={<Button onClick={() => catalogQuery.refetch()}>Try again</Button>}
      >
        {isApiError(catalogQuery.error) ? catalogQuery.error.message : "Try again."}
      </Banner>
    );

  const catalog: Catalog = catalogQuery.data;
  const clone = p.options.clone !== false;
  const timing = (p.options.timing_mode ?? DEFAULT_TIMING_MODE) as TimingMode;
  const blockers = setupBlockers(p, catalog.models);
  const downloads = pendingDownloads(p.models, catalog.models);
  const hasScript = p.segments.length > 0;
  const voiceModel = catalog.models.find((m) => m.id === p.models.tts);

  const languageOptions = LANGUAGES.map(([code]) => code).map((code) => {
    const name = catalog.languages[code] ?? languageName(code);
    const unsupported = voiceModel?.languages && !voiceModel.languages.includes(code);
    return {
      value: code,
      label: name,
      disabled: Boolean(unsupported),
      disabledReason: unsupported ? `${voiceModel!.label} can't speak ${name}.` : undefined,
    };
  });

  const speakerIds = Array.from(
    new Set([
      ...Object.keys(p.speakers),
      ...(Object.keys(p.speakers).length ? [] : ["S1"]),
      ...extraSpeakers,
    ]),
  ).sort();
  const nextSpeaker = `S${speakerIds.length + 1}`;

  const summary = [
    p.target_langs.length ? p.target_langs.map(languageName).join(" and ") : "No languages yet",
    downloads.models.length
      ? `${downloads.models.length} model${downloads.models.length === 1 ? " downloads" : "s download"} first (${downloads.gigabytes.toFixed(1)} GB)`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  const duration = p.video
    ? `${Math.floor(p.video.duration / 60)}:${String(Math.floor(p.video.duration % 60)).padStart(2, "0")}`
    : null;

  return (
    <div className={styles.layout}>
      <div className={styles.main}>
        {busy && (
          <Banner tone="info" title="Preparing your script.">
            Choices are locked until it finishes.
            <ProgressBar
              label={`${p.name}: ${job!.message}`}
              value={Math.round((job!.progress ?? 0) * 100)}
            />
          </Banner>
        )}
        {!busy && save === "failed" && (
          <Banner tone="error" title="The last change wasn't saved.">
            The screen shows what the engine has. Try the change again.
          </Banner>
        )}

        <fieldset className={styles.fieldset} disabled={busy}>
          <Card as="section" aria-labelledby="s-lang" className={styles.section}>
            <h2 id="s-lang" className={styles.sectionTitle}>
              Languages
            </h2>
            <Select
              label="Original language"
              options={LANGUAGES.map(([code]) => ({
                value: code,
                label: catalog.languages[code] ?? languageName(code),
              }))}
              value={p.source_lang || null}
              placeholder="Choose the spoken language"
              onChange={(lang) => patch({ source_lang: lang })}
            />
            <div className={styles.section}>
              <strong id="targets-label">Dub into</strong>
              {p.target_langs.length === 0 ? (
                <p className={styles.sectionHelp}>No languages yet. Add at least one.</p>
              ) : (
                <ul className={styles.chips} aria-labelledby="targets-label">
                  {p.target_langs.map((code) => (
                    <li key={code} className={styles.chip}>
                      {languageName(code)}
                      <button
                        type="button"
                        className={styles.chipRemove}
                        aria-label={`Remove ${languageName(code)}`}
                        onClick={() => patch({ target_langs: p.target_langs.filter((c) => c !== code) })}
                      >
                        <X size={14} aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <Select
                label="Add a language"
                options={languageOptions.filter((o) => !p.target_langs.includes(o.value))}
                value={null}
                placeholder="Choose a language to add"
                onChange={(lang) => patch({ target_langs: [...p.target_langs, lang] })}
              />
            </div>
          </Card>

          <Card as="section" aria-labelledby="s-voice" className={styles.section}>
            <h2 id="s-voice" className={styles.sectionTitle}>
              Voice
            </h2>
            <Switch
              label="Use the speaker's own voice"
              help="The dub sounds like the person in the video."
              checked={clone}
              onCheckedChange={(on) => patch({ options: { clone: on } })}
            />
            {clone && (
              <>
                <div className={styles.consent}>
                  <span className={styles.consentTitle}>
                    <ShieldCheck size={18} aria-hidden="true" /> Voice permission
                  </span>
                  <p>
                    Copying a voice only works with the speaker&apos;s permission. Nothing leaves this
                    computer unless you export it.
                  </p>
                  <Checkbox
                    label="I have permission to clone this voice"
                    checked={p.consent}
                    onChange={(event) => patch({ consent: event.target.checked })}
                  />
                </div>
                <div className={styles.section}>
                  <strong id="speakers-label">Speakers</strong>
                  <p className={styles.sectionHelp}>
                    Optional. Add a short clean recording of a speaker to improve the match.
                  </p>
                  <ul className={styles.speakers} aria-labelledby="speakers-label">
                    {speakerIds.map((id) => (
                      <SpeakerRow
                        key={id}
                        id={id}
                        name={p.speakers[id]?.name ?? `Speaker ${id.slice(1)}`}
                        hasReference={Boolean(p.speakers[id]?.ref)}
                        onUpload={(file) => upload.mutate({ speaker: id, file })}
                        onClear={() => clear.mutate(id)}
                        working={
                          (upload.isPending && upload.variables?.speaker === id) ||
                          (clear.isPending && clear.variables === id)
                        }
                      />
                    ))}
                  </ul>
                  <div>
                    <Button
                      leadingIcon={<Plus size={16} />}
                      onClick={() => setExtraSpeakers((list) => [...list, nextSpeaker])}
                    >
                      Add speaker
                    </Button>
                  </div>
                </div>
              </>
            )}
          </Card>

          <Card as="section" aria-labelledby="s-recipe" className={styles.section}>
            <h2 id="s-recipe" className={styles.sectionTitle}>
              How it will be dubbed
            </h2>
            <ul className={styles.recipe}>
              {RECIPE_STAGES.map(({ stage, title, purpose }) => {
                const model = catalog.models.find((m) => m.id === p.models[stage]);
                return (
                  <li key={stage} className={styles.recipeRow}>
                    <div>
                      <div className={styles.recipeStage}>{title}</div>
                      <div className={styles.recipeModel}>{model?.label ?? "Not chosen"}</div>
                      <div className={styles.sectionHelp}>{purpose}</div>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setChanging(stage)}
                      aria-label={`Change ${title} model`}
                    >
                      Change
                    </Button>
                    {model && (
                      <div className={styles.recipeMeta}>
                        <span className="mono">{model.engine || model.id}</span>
                        {details && (
                          <>
                            {model.size_gb ? (
                              <StatusChip tone="neutral">{`${model.size_gb} GB`}</StatusChip>
                            ) : null}
                            <StatusChip tone="neutral">{`Licence: ${model.license}`}</StatusChip>
                            <StatusChip tone={model.commercial === "yes" ? "success" : "attention"}>
                              {model.commercial === "yes"
                                ? "Commercial use OK"
                                : model.commercial === "no"
                                  ? "Not for commercial use"
                                  : "Check licence for commercial use"}
                            </StatusChip>
                            {!model.installed && <StatusChip tone="info">Downloads on first use</StatusChip>}
                          </>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            <div>
              <Button variant="ghost" aria-expanded={details} onClick={() => setDetails((d) => !d)}>
                {details ? "Hide details" : "Show details"}
              </Button>
            </div>
          </Card>

          <Card as="section" aria-labelledby="s-timing">
            <details className={styles.timing}>
              <summary id="s-timing">Timing options · {TIMING_OPTIONS[timing].label}</summary>
              <RadioGroup legend="How the dubbed speech should fit the video">
                {TIMING_MODES.map((mode) => (
                  <Radio
                    key={mode}
                    name="timing"
                    label={
                      TIMING_OPTIONS[mode].label + (mode === DEFAULT_TIMING_MODE ? " (recommended)" : "")
                    }
                    help={TIMING_OPTIONS[mode].description}
                    checked={timing === mode}
                    onChange={() => patch({ options: { timing_mode: mode } })}
                  />
                ))}
              </RadioGroup>
              <p className={styles.sectionHelp}>
                Speech is never cut off. If a line can&apos;t fit, it is kept whole and flagged for you to
                check.
              </p>
            </details>
          </Card>

          {hasScript && (
            <Card as="section" aria-labelledby="s-danger" className={`${styles.section} ${styles.danger}`}>
              <h2 id="s-danger" className={styles.sectionTitle}>
                Danger zone
              </h2>
              <p className={styles.sectionHelp}>
                Start the script again from the original speech. Versions you already dubbed are kept.
              </p>
              <div>
                <Button variant="danger" onClick={() => setConfirmReset(true)}>
                  Start script again
                </Button>
              </div>
            </Card>
          )}
        </fieldset>

        <div className={styles.actionBar}>
          <div className={styles.actionText}>
            <span>{summary}</span>
            {blockers.length > 0 && !hasScript && <span className={styles.actionReason}>{blockers[0]}</span>}
            <span className={styles.saveState} role="status">
              {save === "saving"
                ? "Saving…"
                : save === "saved"
                  ? "Saved"
                  : save === "failed"
                    ? "Couldn't save"
                    : ""}
            </span>
          </div>
          {hasScript ? (
            <ButtonLink variant="primary" href={projectHref(p.id, "script")}>
              Go to script
            </ButtonLink>
          ) : (
            <Button
              variant="primary"
              loading={start.isPending}
              disabled={blockers.length > 0 || busy || !p.ready}
              disabledReason={
                blockers[0] ?? (busy ? "A task is running." : "The video is still being prepared.")
              }
              onClick={() => start.mutate()}
            >
              Continue to script
            </Button>
          )}
        </div>
      </div>

      <aside className={styles.aside} aria-label="Project summary">
        {p.video && (
          // eslint-disable-next-line @next/next/no-img-element -- a small decorative poster from the engine
          <img
            className={styles.thumb}
            src={`${getApiBaseUrl()}/media/${p.id}/thumb.jpg`}
            alt=""
            width={320}
            height={180}
          />
        )}
        <KeyValueList
          items={[
            { label: "Status", value: <JobStatusChip status={p.status} /> },
            { label: "Duration", value: duration ?? "Not ready yet" },
            { label: "Original file", value: p.original_name ?? "Unknown" },
          ]}
        />
      </aside>

      <ModelPicker
        stage={changing}
        project={p}
        models={catalog.models}
        onClose={() => setChanging(null)}
        onPick={(stage, id) => {
          patch({ models: { [stage]: id } });
          setChanging(null);
        }}
      />
      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() => again.mutate()}
        title="Start the script again?"
        description="This removes what is on the Script step."
        confirmLabel="Remove the script"
      >
        <ul>
          <li>All {p.segments.length} lines, in every language, and any edits you made to them.</li>
          <li>
            Kept: the video, your languages and models, voice samples, and the {p.renders.length} version
            {p.renders.length === 1 ? "" : "s"} you already dubbed.
          </li>
        </ul>
      </ConfirmDialog>
    </div>
  );
}

function SpeakerRow({
  id,
  name,
  hasReference,
  working,
  onUpload,
  onClear,
}: {
  id: string;
  name: string;
  hasReference: boolean;
  working: boolean;
  onUpload: (file: File) => void;
  onClear: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <li className={styles.speaker}>
      <span className={styles.speakerName}>{name}</span>
      <span className={styles.speakerState}>{hasReference ? "Voice sample added" : "No voice sample"}</span>
      <input
        ref={input}
        type="file"
        accept="audio/*"
        className={styles.srOnlyInput}
        tabIndex={-1}
        aria-label={`Voice sample for ${name}`}
        data-testid={`reference-${id}`}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onUpload(file);
          event.target.value = "";
        }}
      />
      <Button
        size="sm"
        loading={working}
        leadingIcon={<Upload size={14} />}
        onClick={() => input.current?.click()}
      >
        {hasReference ? "Replace sample" : "Add voice sample"}
      </Button>
      {hasReference && (
        <Button size="sm" variant="ghost" onClick={onClear} aria-label={`Remove voice sample for ${name}`}>
          Remove
        </Button>
      )}
    </li>
  );
}

function ModelPicker({
  stage,
  project,
  models,
  onClose,
  onPick,
}: {
  stage: string | null;
  project: Project;
  models: Model[];
  onClose: () => void;
  onPick: (stage: string, id: string) => void;
}) {
  const info = RECIPE_STAGES.find((s) => s.stage === stage);
  const options = models.filter((m) => m.stage === stage);
  return (
    <Dialog
      open={Boolean(info)}
      onClose={onClose}
      variant="form"
      title={info ? `Choose the ${info.title.toLowerCase()} model` : "Choose a model"}
      description={info?.purpose}
    >
      <div className={styles.pickList}>
        <RadioGroup legend="Models">
          {options.map((m) => {
            const block = modelBlock(m, project);
            const bits = [
              m.size_gb ? `${m.size_gb} GB` : null,
              m.license !== "n/a" ? m.license : null,
              m.installed ? null : "downloads on first use",
            ].filter(Boolean);
            return (
              <Radio
                key={m.id}
                name={`model-${stage}`}
                label={m.label}
                help={block ?? bits.join(" · ")}
                disabled={Boolean(block)}
                checked={project.models[m.stage] === m.id}
                onChange={() => onPick(m.stage, m.id)}
              />
            );
          })}
        </RadioGroup>
      </div>
    </Dialog>
  );
}
