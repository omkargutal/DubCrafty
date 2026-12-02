import { Check, Lock } from "lucide-react";
import Link from "next/link";
import styles from "./navigation.module.css";

export type StepState = "done" | "current" | "available" | "locked";
export type StepItem = {
  id: string;
  label: string;
  href: string;
  state: StepState;
  /** Why a locked step is locked, e.g. "Create a script first". Read by assistive tech. */
  lockedReason?: string;
};

function StepContent({ step, index }: { step: StepItem; index: number }) {
  return (
    <>
      <span className={styles.bullet} aria-hidden="true">
        {step.state === "done" ? (
          <Check size={12} />
        ) : step.state === "locked" ? (
          <Lock size={11} />
        ) : (
          index + 1
        )}
      </span>
      <span>{step.label}</span>
      {step.state === "locked" && step.lockedReason && <span className="sr-only">({step.lockedReason})</span>}
    </>
  );
}

function StepLink({ step, index, className }: { step: StepItem; index: number; className: string }) {
  const common = { className, "data-state": step.state } as const;
  if (step.state === "locked") {
    return (
      <span {...common} aria-disabled="true" role="link">
        <StepContent step={step} index={index} />
      </span>
    );
  }
  return (
    <Link {...common} href={step.href} aria-current={step.state === "current" ? "step" : undefined}>
      <StepContent step={step} index={index} />
    </Link>
  );
}

/** Project steps in the top bar: Setup, Script, Result. Hidden on phones, where TabBar takes over. */
export function Stepper({ steps }: { steps: readonly StepItem[] }) {
  return (
    <nav aria-label="Project steps" className={styles.stepperNav}>
      <ol className={styles.stepper}>
        {steps.map((step, index) => (
          <li key={step.id} className={styles.step}>
            <StepLink step={step} index={index} className={styles.stepItem} />
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** The same steps as a bottom bar on phones (hidden elsewhere by CSS). */
export function TabBar({ steps }: { steps: readonly StepItem[] }) {
  return (
    <nav aria-label="Project steps" className={styles.tabbar}>
      <ol>
        {steps.map((step, index) => (
          <li key={step.id}>
            <StepLink step={step} index={index} className={styles.tabItem} />
          </li>
        ))}
      </ol>
    </nav>
  );
}
