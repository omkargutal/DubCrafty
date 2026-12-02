"use client";

import { useState } from "react";
import { Download, FileText, Pencil, Trash2 } from "lucide-react";
import {
  Banner,
  BottomSheet,
  Button,
  ButtonLink,
  Card,
  Checkbox,
  ConfirmDialog,
  Dialog,
  Drawer,
  EmptyState,
  EqualiserSpinner,
  ErrorState,
  IconButton,
  JobStatusChip,
  KeyValueList,
  Menu,
  NumberField,
  Popover,
  ProgressBar,
  Radio,
  RadioGroup,
  SegmentedControl,
  Select,
  Skeleton,
  SkeletonRegion,
  StatCard,
  Stepper,
  StatusChip,
  Switch,
  Slider,
  TabBar,
  Table,
  Tabs,
  TextField,
  Textarea,
  useToast,
  type Column,
  type SortState,
  type StepItem,
} from "@/components/ui";
import {
  DEFAULT_TIMING_MODE,
  JOB_STATUSES,
  JOB_STAGES,
  TIMING_MODES,
  TIMING_OPTIONS,
  applicableStages,
  stageLabel,
  stageStates,
  type TimingMode,
} from "@/lib/domain";
import dynamic from "next/dynamic";
import styles from "./gallery.module.css";

const STEPS: StepItem[] = [
  { id: "setup", label: "Setup", href: "#setup", state: "done" },
  { id: "script", label: "Script", href: "#script", state: "current" },
  {
    id: "result",
    label: "Result",
    href: "#result",
    state: "locked",
    lockedReason: "Dub at least one language first",
  },
];

type SyncRow = { line: number; onset: string; speed: number; fit: React.ReactNode };
const SYNC_COLUMNS: Column<SyncRow>[] = [
  { key: "line", header: "Line", render: (r) => r.line, sortable: true },
  { key: "onset", header: "Onset", render: (r) => r.onset, align: "end" },
  { key: "speed", header: "Speed", render: (r) => `${r.speed.toFixed(2)}×`, align: "end", sortable: true },
  { key: "fit", header: "Fit", render: (r) => r.fit },
];
const SYNC_ROWS: SyncRow[] = [
  { line: 1, onset: "+0.03 s", speed: 1.02, fit: <StatusChip tone="success">Fits</StatusChip> },
  { line: 2, onset: "+0.10 s", speed: 1.18, fit: <StatusChip tone="attention">Borrowed time</StatusChip> },
  { line: 3, onset: "+0.02 s", speed: 1.42, fit: <StatusChip tone="error">Rushed</StatusChip> },
];

const MODELS = [
  {
    value: "whisper",
    label: "Whisper large-v3 turbo",
    mono: "whisper-turbo",
    hint: "Accurate speech recognition",
  },
  {
    value: "medium",
    label: "Whisper medium",
    mono: "whisper-medium",
    disabled: true,
    disabledReason: "Needs a 1.5 GB download first.",
  },
  { value: "small", label: "Whisper small", mono: "whisper-small", hint: "Fast draft transcription" },
];

// Reads the clock, so it is loaded in the browser only (Cache Components forbids it during prerender).
const DatedExamples = dynamic(() => import("./DatedExamples").then((m) => m.DatedExamples), { ssr: false });

/** Review page: every component in every state. Development only. */
export function Gallery() {
  const toast = useToast();
  const [dialog, setDialog] = useState<null | "confirm" | "form" | "drawer" | "sheet" | "delete">(null);
  const [model, setModel] = useState<string | null>("whisper");
  const [compare, setCompare] = useState<"original" | "dubbed">("dubbed");
  const [voice, setVoice] = useState(false);
  const [speed, setSpeed] = useState(1.25);
  const [timing, setTiming] = useState<TimingMode>(DEFAULT_TIMING_MODE);
  const [sort, setSort] = useState<SortState>(null);
  const [loading, setLoading] = useState(false);
  const [lipSync, setLipSync] = useState(true);

  const sorted = sort
    ? [...SYNC_ROWS].sort((a, b) => {
        const k = sort.key as "line" | "speed";
        return (a[k] - b[k]) * (sort.direction === "ascending" ? 1 : -1);
      })
    : SYNC_ROWS;

  const stages = applicableStages({ includeUpload: false, lipSync });

  return (
    <div className={styles.page}>
      <section className={styles.section} aria-labelledby="g-buttons">
        <h2 id="g-buttons">Buttons</h2>
        <div className={styles.row}>
          <Button variant="primary">Primary</Button>
          <Button>Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="danger-solid">Delete project</Button>
          <Button variant="link">Link</Button>
        </div>
        <div className={styles.row}>
          <Button variant="primary" size="sm">
            Small
          </Button>
          <Button variant="primary">Medium</Button>
          <Button variant="primary" size="lg">
            Large
          </Button>
          <Button variant="primary" leadingIcon={<Download size={16} />}>
            With icon
          </Button>
          <Button variant="primary" disabled disabledReason="Select at least one line to dub.">
            Disabled
          </Button>
          <Button
            variant="primary"
            loading={loading}
            onClick={() => {
              setLoading(true);
              setTimeout(() => setLoading(false), 1500);
            }}
          >
            {loading ? "Dubbing" : "Click to load"}
          </Button>
          <ButtonLink href="#link" trailingIcon={<FileText size={16} />}>
            Link as button
          </ButtonLink>
        </div>
        <div className={styles.row}>
          <IconButton label="Download" icon={<Download size={18} />} variant="secondary" />
          <IconButton label="Rename" icon={<Pencil size={18} />} />
          <IconButton label="Delete" icon={<Trash2 size={18} />} />
          <EqualiserSpinner size={20} />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="g-status">
        <h2 id="g-status">Status</h2>
        <div className={styles.row}>
          <StatusChip tone="success">Fits</StatusChip>
          <StatusChip tone="attention">A little long</StatusChip>
          <StatusChip tone="error">Rushed</StatusChip>
          <StatusChip tone="info">1.2 GB download</StatusChip>
          <StatusChip tone="working">Dubbing</StatusChip>
          <StatusChip tone="locked">Locked</StatusChip>
          <StatusChip>Hindi</StatusChip>
        </div>
        <div className={styles.row}>
          {JOB_STATUSES.map((s) => (
            <JobStatusChip key={s} status={s} />
          ))}
        </div>
        <Banner tone="warning" title="Dubbing in progress.">
          The script is read-only until it finishes.
        </Banner>
        <Banner tone="error" title="Import failed." action={<Button size="sm">Retry import</Button>}>
          We couldn&apos;t read that video.
        </Banner>
        <Banner tone="success">Version 4 is ready.</Banner>
        <Banner>Models download the first time you use them.</Banner>
        <div className={styles.stack}>
          <ProgressBar label="Dubbing progress" value={62} />
          <ProgressBar label="Preparing video" />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="g-pipeline">
        <h2 id="g-pipeline">Job stages (only applicable stages are shown)</h2>
        <Switch label="Lip sync is on for this project" checked={lipSync} onCheckedChange={setLipSync} />
        <ol className={styles.stages} aria-label="Job stages">
          {stageStates(stages, "voice_generation", "processing").map((s) => (
            <li key={s.id}>
              <StatusChip
                tone={s.state === "done" ? "success" : s.state === "current" ? "working" : "neutral"}
              >
                {stageLabel(s.id)}
              </StatusChip>
            </li>
          ))}
        </ol>
        <p className="muted">
          All {JOB_STAGES.length} stage names exist; this project shows {stages.length}.
        </p>
      </section>

      <section className={styles.section} aria-labelledby="g-loading">
        <h2 id="g-loading">Loading, empty and error states</h2>
        <SkeletonRegion label="Loading projects">
          <div className={styles.grid}>
            <Card>
              <Skeleton height={120} />
              <Skeleton width="70%" height={16} />
            </Card>
            <Card>
              <Skeleton height={120} />
              <Skeleton width="50%" height={16} />
            </Card>
          </div>
        </SkeletonRegion>
        <EmptyState title="Dub your first video" actions={<Button variant="primary">Choose a video</Button>}>
          Add a video to get started. You can choose languages next.
        </EmptyState>
        <ErrorState
          title="Can't reach the DubCrafty engine"
          actions={<Button variant="primary">Try again</Button>}
          details="ECONNREFUSED 127.0.0.1:8765"
        >
          Your projects are safe. Make sure the engine is running, then try again.
        </ErrorState>
      </section>

      <section className={styles.section} aria-labelledby="g-inputs">
        <h2 id="g-inputs">Inputs</h2>
        <div className={styles.stack}>
          <TextField label="Project name" help="Shown in My Projects." defaultValue="Self intro, English" />
          <TextField
            label="Project name (with an error)"
            error="Enter a name up to 80 characters."
            required
            defaultValue=""
          />
          <NumberField label="Upload limit" unit="GB" defaultValue={2} />
          <Textarea label="Translation" lang="hi" defaultValue="मेरे चैनल में आपका स्वागत है।" />
          <Select label="Listening model" options={MODELS} value={model} onChange={setModel} />
          <Switch
            label="Use the speaker's own voice"
            help="Otherwise a standard voice is used."
            checked={voice}
            onCheckedChange={setVoice}
          />
          <Checkbox label="I have permission to clone this voice" />
          <Checkbox label="Select all" indeterminate onChange={() => {}} />
          <Slider
            label="Maximum speed-up"
            value={speed}
            onChange={setSpeed}
            min={1}
            max={1.5}
            step={0.05}
            format={(v) => `${v.toFixed(2)}×`}
          />
          <RadioGroup legend="Timing">
            {TIMING_MODES.map((mode) => (
              <Radio
                key={mode}
                name="timing"
                label={TIMING_OPTIONS[mode].label}
                help={TIMING_OPTIONS[mode].description}
                checked={timing === mode}
                onChange={() => setTiming(mode)}
              />
            ))}
          </RadioGroup>
          <SegmentedControl
            label="Compare"
            value={compare}
            onChange={setCompare}
            size="lg"
            options={[
              { value: "original", label: "Original" },
              { value: "dubbed", label: "Dubbed" },
            ]}
          />
        </div>
      </section>

      <section className={styles.section} aria-labelledby="g-overlays">
        <h2 id="g-overlays">Overlays</h2>
        <div className={styles.row}>
          <Menu
            label="More actions for Product demo"
            items={[
              { id: "open", label: "Open", onSelect: () => toast.show({ message: "Open chosen." }) },
              {
                id: "rename",
                label: "Rename",
                icon: <Pencil size={16} />,
                onSelect: () => setDialog("form"),
              },
              { type: "separator" },
              {
                id: "delete",
                label: "Delete…",
                icon: <Trash2 size={16} />,
                danger: true,
                onSelect: () => setDialog("delete"),
              },
            ]}
          />
          <Popover label="What is Word match?" trigger="What is Word match?">
            How closely a speech recogniser hears your translated text. Higher is better.
          </Popover>
          <Button onClick={() => setDialog("confirm")}>Dialog</Button>
          <Button onClick={() => setDialog("drawer")}>Drawer</Button>
          <Button onClick={() => setDialog("sheet")}>Bottom sheet</Button>
          <Button
            onClick={() =>
              toast.show({
                message: "Version 4 is ready.",
                action: { label: "View result", onAction: () => {} },
              })
            }
          >
            Success toast
          </Button>
          <Button
            onClick={() =>
              toast.show({
                message: "Couldn't create the download. Not enough free disk space.",
                tone: "error",
              })
            }
          >
            Error toast
          </Button>
        </div>
        <Dialog
          open={dialog === "confirm"}
          onClose={() => setDialog(null)}
          title="Voice permission"
          description="Cloning copies how a person sounds."
          footer={
            <Button variant="primary" onClick={() => setDialog(null)}>
              Got it
            </Button>
          }
        >
          <p>Only continue if you have the speaker&apos;s permission.</p>
        </Dialog>
        <Dialog
          open={dialog === "form"}
          onClose={() => setDialog(null)}
          variant="form"
          title="Rename project"
          footer={
            <>
              <Button onClick={() => setDialog(null)}>Cancel</Button>
              <Button variant="primary" onClick={() => setDialog(null)}>
                Save
              </Button>
            </>
          }
        >
          <TextField label="Project name" defaultValue="Product demo" />
        </Dialog>
        <ConfirmDialog
          open={dialog === "delete"}
          onClose={() => setDialog(null)}
          onConfirm={() => {
            setDialog(null);
            toast.show({ message: "Product demo deleted." });
          }}
          title="Delete “Product demo”?"
          description="This removes the video, 2 scripts and 3 versions from this computer. This can’t be undone."
          confirmLabel="Delete project"
        />
        <Drawer
          open={dialog === "drawer"}
          onClose={() => setDialog(null)}
          title="Line settings"
          description="Speaker and pace for line 2."
        >
          <p className="muted">Drawer content scrolls inside the panel.</p>
        </Drawer>
        <BottomSheet open={dialog === "sheet"} onClose={() => setDialog(null)} title="Line actions">
          <div className={styles.stack}>
            <Button fullWidth onClick={() => setDialog(null)}>
              Try another take
            </Button>
            <Button fullWidth onClick={() => setDialog(null)}>
              Split at cursor
            </Button>
          </div>
        </BottomSheet>
      </section>

      <section className={styles.section} aria-labelledby="g-nav">
        <h2 id="g-nav">Navigation and data</h2>
        <Stepper steps={STEPS} />
        <Tabs
          label="Target language"
          tabs={[
            { id: "hi", label: "Hindi", content: <p>Hindi script, 4 of 6 lines.</p> },
            {
              id: "mr",
              label: "Marathi",
              content: <p>No script yet.</p>,
              badge: <StatusChip>No script</StatusChip>,
            },
          ]}
        />
        <Table
          caption="Sync report, Hindi"
          columns={SYNC_COLUMNS}
          rows={sorted}
          rowKey={(r) => String(r.line)}
          sort={sort}
          onSortChange={setSort}
        />
        <div className={styles.grid}>
          <StatCard label="Projects" value={8} href="#all" />
          <StatCard label="Dubbed" value={5} href="#dubbed" />
          <StatCard
            label="Lines to check"
            value={3}
            onClick={() => toast.show({ message: "Filtering to lines to check." })}
          />
        </div>
        <DatedExamples />
        <KeyValueList
          items={[
            { label: "Licence", value: "MIT" },
            { label: "Size", value: <span className="mono">2.6 GB</span> },
          ]}
        />
        <TabBar steps={STEPS} />
      </section>
    </div>
  );
}
