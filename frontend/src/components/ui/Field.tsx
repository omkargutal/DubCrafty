import { useId } from "react";
import { OctagonX } from "lucide-react";
import styles from "./inputs.module.css";

export type FieldControlProps = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  "aria-required"?: boolean;
};

/**
 * Label above (never placeholder-as-label), help below, error with icon and message.
 * The control is rendered by `children` so any input can be wired with the right ids.
 */
export function Field({
  label,
  help,
  error,
  required,
  labelHidden,
  children,
}: {
  label: string;
  help?: string;
  error?: string;
  required?: boolean;
  /** Keep the label for assistive tech but do not show it (search boxes whose placeholder says the same). */
  labelHidden?: boolean;
  children: (control: FieldControlProps) => React.ReactNode;
}) {
  const id = useId();
  const helpId = help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, helpId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={labelHidden ? "sr-only" : styles.label}>
        {label}
        {required && <span className={styles.required}>(Required)</span>}
      </label>
      {children({
        id,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
        "aria-required": required || undefined,
      })}
      {help && (
        <span id={helpId} className={styles.help}>
          {help}
        </span>
      )}
      {error && (
        <span id={errorId} className={styles.error}>
          <OctagonX size={14} aria-hidden="true" />
          {error}
        </span>
      )}
    </div>
  );
}
