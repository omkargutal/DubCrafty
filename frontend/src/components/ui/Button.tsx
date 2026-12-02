import Link from "next/link";
import { forwardRef, useId } from "react";
import { cx } from "@/lib/cx";
import { EqualiserSpinner } from "./EqualiserSpinner";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "danger-solid" | "link";
export type ButtonSize = "sm" | "md" | "lg";

type Shared = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  fullWidth?: boolean;
};

export type ButtonProps = Shared &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> & {
    /** Pass `false` (not undefined) on buttons that can load, so the width never jumps. */
    loading?: boolean;
    disabled?: boolean;
    /** Plain-language reason shown to assistive tech while the button is disabled. */
    disabledReason?: string;
  };

/**
 * Disabled and loading buttons stay focusable (`aria-disabled`) so the reason can be discovered;
 * they ignore clicks. Primary is for the one next step on a screen.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "secondary",
    size = "md",
    loading,
    disabled,
    disabledReason,
    leadingIcon,
    trailingIcon,
    fullWidth,
    onClick,
    className,
    children,
    type = "button",
    ...rest
  },
  ref,
) {
  const reasonId = useId();
  const inert = Boolean(disabled || loading);
  const reserve = loading !== undefined || Boolean(leadingIcon);
  return (
    <>
      <button
        ref={ref}
        type={type}
        className={cx(styles.button, className)}
        data-variant={variant}
        data-size={size}
        data-full={fullWidth || undefined}
        data-loading={loading || undefined}
        aria-disabled={inert || undefined}
        aria-busy={loading || undefined}
        aria-describedby={disabled && disabledReason ? reasonId : rest["aria-describedby"]}
        onClick={(event) => {
          if (inert) {
            event.preventDefault();
            return;
          }
          onClick?.(event);
        }}
        {...rest}
      >
        {reserve && (
          <span className={styles.icon} aria-hidden="true">
            {loading ? <EqualiserSpinner /> : leadingIcon}
          </span>
        )}
        {children}
        {trailingIcon && (
          <span className={styles.icon} aria-hidden="true">
            {trailingIcon}
          </span>
        )}
      </button>
      {disabled && disabledReason && (
        <span id={reasonId} className="sr-only">
          {disabledReason}
        </span>
      )}
    </>
  );
});

export type ButtonLinkProps = Shared &
  Omit<React.ComponentProps<typeof Link>, "className"> & { className?: string };

/** A link that looks like a button (navigation, not an action). */
export function ButtonLink({
  variant = "secondary",
  size = "md",
  leadingIcon,
  trailingIcon,
  fullWidth,
  className,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <Link
      className={cx(styles.button, className)}
      data-variant={variant}
      data-size={size}
      data-full={fullWidth || undefined}
      {...rest}
    >
      {leadingIcon && (
        <span className={styles.icon} aria-hidden="true">
          {leadingIcon}
        </span>
      )}
      {children}
      {trailingIcon && (
        <span className={styles.icon} aria-hidden="true">
          {trailingIcon}
        </span>
      )}
    </Link>
  );
}
