import { forwardRef } from "react";
import { cx } from "@/lib/cx";
import { Tooltip } from "./Tooltip";
import styles from "./Button.module.css";

export type IconButtonProps = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "aria-label" | "children"
> & {
  /** Required: an icon alone has no name. Also shown as a tooltip on hover and focus. */
  label: string;
  icon: React.ReactNode;
  variant?: "ghost" | "secondary";
  size?: "sm" | "md";
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, icon, variant = "ghost", size = "md", className, type = "button", ...rest },
  ref,
) {
  return (
    <Tooltip content={label}>
      <button
        ref={ref}
        type={type}
        aria-label={label}
        className={cx(styles.button, styles.iconOnly, className)}
        data-variant={variant}
        data-size={size}
        {...rest}
      >
        <span aria-hidden="true">{icon}</span>
      </button>
    </Tooltip>
  );
});
