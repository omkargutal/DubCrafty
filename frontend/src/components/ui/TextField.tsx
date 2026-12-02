import { forwardRef } from "react";
import { cx } from "@/lib/cx";
import { Field } from "./Field";
import styles from "./inputs.module.css";

type FieldProps = { label: string; help?: string; error?: string; required?: boolean; labelHidden?: boolean };

export type TextFieldProps = FieldProps &
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "required">;

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, help, error, required, labelHidden, className, ...input },
  ref,
) {
  return (
    <Field label={label} help={help} error={error} required={required} labelHidden={labelHidden}>
      {(control) => <input ref={ref} className={cx(styles.control, className)} {...control} {...input} />}
    </Field>
  );
});

export type NumberFieldProps = FieldProps &
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "required" | "type"> & {
    /** Unit shown inside the field, such as "s" or "GB". Always visible next to the number. */
    unit?: string;
  };

export const NumberField = forwardRef<HTMLInputElement, NumberFieldProps>(function NumberField(
  { label, help, error, required, unit, className, ...input },
  ref,
) {
  return (
    <Field label={label} help={help} error={error} required={required}>
      {(control) => (
        <span className={unit ? styles.withUnit : undefined}>
          <input
            ref={ref}
            type="number"
            inputMode="decimal"
            className={cx(styles.control, className)}
            {...control}
            {...input}
          />
          {unit && (
            <span className={styles.unit} aria-hidden="true">
              {unit}
            </span>
          )}
        </span>
      )}
    </Field>
  );
});

export type TextareaProps = FieldProps &
  Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "id" | "required">;

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, help, error, required, className, rows = 3, ...input },
  ref,
) {
  return (
    <Field label={label} help={help} error={error} required={required}>
      {(control) => (
        <textarea ref={ref} rows={rows} className={cx(styles.control, className)} {...control} {...input} />
      )}
    </Field>
  );
});
