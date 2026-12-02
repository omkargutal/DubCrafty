import { Field } from "./Field";
import styles from "./inputs.module.css";

/** Native range input (keyboard arrows step it) with its value shown in mono next to it. */
export function Slider({
  label,
  help,
  value,
  onChange,
  min,
  max,
  step = 1,
  format = (v) => String(v),
}: {
  label: string;
  help?: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  format?: (value: number) => string;
}) {
  return (
    <Field label={label} help={help}>
      {(control) => (
        <span className={styles.sliderRow}>
          <input
            type="range"
            className={styles.slider}
            min={min}
            max={max}
            step={step}
            value={value}
            aria-valuetext={format(value)}
            onChange={(e) => onChange(Number(e.target.value))}
            {...control}
          />
          <span className={`mono ${styles.sliderValue}`} aria-hidden="true">
            {format(value)}
          </span>
        </span>
      )}
    </Field>
  );
}
