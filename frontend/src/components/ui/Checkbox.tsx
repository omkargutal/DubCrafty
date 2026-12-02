"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import styles from "./inputs.module.css";

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  help?: string;
  indeterminate?: boolean;
};

/** 22 px box in a 44 px hit area; the whole label is clickable. */
export const Checkbox = forwardRef<HTMLInputElement, Props>(function Checkbox(
  { label, help, indeterminate, disabled, ...rest },
  ref,
) {
  const inner = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inner.current!);
  useEffect(() => {
    if (inner.current) inner.current.indeterminate = Boolean(indeterminate);
  }, [indeterminate]);
  return (
    <label className={styles.check} data-disabled={disabled || undefined}>
      <input ref={inner} type="checkbox" disabled={disabled} {...rest} />
      <span>
        {label}
        {help && <span className={styles.checkHelp}>{help}</span>}
      </span>
    </label>
  );
});

export const Radio = forwardRef<HTMLInputElement, Omit<Props, "indeterminate">>(function Radio(
  { label, help, disabled, ...rest },
  ref,
) {
  return (
    <label className={styles.check} data-disabled={disabled || undefined}>
      <input ref={ref} type="radio" disabled={disabled} {...rest} />
      <span>
        {label}
        {help && <span className={styles.checkHelp}>{help}</span>}
      </span>
    </label>
  );
});

/** A named group of related choices (for example the three timing options). */
export function RadioGroup({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset className={styles.group}>
      <legend>{legend}</legend>
      {children}
    </fieldset>
  );
}
