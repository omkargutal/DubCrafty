type Props = { size?: number; className?: string };

/** The "D" built from five waveform bars (Stage 02). Colour follows the brand token. */
export function BrandMark({ size = 26, className }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="var(--brand)"
      aria-hidden="true"
      className={className}
    >
      <rect x="8" y="8" width="7" height="48" rx="3.5" />
      <rect x="19.5" y="8" width="7" height="48" rx="3.5" />
      <rect x="31" y="10" width="7" height="44" rx="3.5" />
      <rect x="42.5" y="15" width="7" height="34" rx="3.5" />
      <rect x="54" y="23" width="7" height="18" rx="3.5" />
    </svg>
  );
}
