import { cx } from "@/lib/cx";
import styles from "./data.module.css";

/**
 * Surface container. A card that is interactive has ONE link or button target;
 * secondary actions go in a menu, never nested buttons.
 */
export function Card({
  as: Tag = "div",
  interactive,
  selected,
  error,
  className,
  children,
  ...rest
}: {
  as?: "div" | "article" | "section" | "li";
  interactive?: boolean;
  selected?: boolean;
  error?: boolean;
  className?: string;
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag
      className={cx(styles.card, className)}
      data-interactive={interactive || undefined}
      data-selected={selected || undefined}
      data-error={error || undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}
