"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { triggerForOverlay } from "@/lib/focus-return";
import { Button } from "./Button";
import { IconButton } from "./IconButton";
import styles from "./overlays.module.css";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Elements Tab actually visits: a group of radio buttons is one stop (its checked radio, else its first). */
function tabStops(root: HTMLElement): HTMLElement[] {
  const all = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (node) => !node.closest("[hidden]") && node.getAttribute("aria-hidden") !== "true",
  );
  return all.filter((node) => {
    if (!(node instanceof HTMLInputElement) || node.type !== "radio" || !node.name) return true;
    const group = all.filter(
      (other): other is HTMLInputElement =>
        other instanceof HTMLInputElement && other.type === "radio" && other.name === node.name,
    );
    const stop = group.find((r) => r.checked) ?? group[0];
    return node === stop;
  });
}

export type DialogVariant = "confirm" | "form" | "drawer" | "sheet";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  variant?: DialogVariant;
  /** Destructive dialogs use role="alertdialog" and do not close on a backdrop click. */
  destructive?: boolean;
  children?: React.ReactNode;
  footer?: React.ReactNode;
};

/**
 * Modal surface on the native <dialog>: the browser traps focus, makes the page behind inert,
 * closes on Escape and returns focus to the trigger. We add the title wiring, an always-present
 * close button, scroll lock and backdrop dismissal for non-destructive dialogs.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  variant = "confirm",
  destructive,
  children,
  footer,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const returnTo = useRef<HTMLElement | null>(null);
  const descId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      returnTo.current = triggerForOverlay();
      el.showModal();
      document.documentElement.style.overflow = "hidden";
      // React's autoFocus runs while the <dialog> is still closed and cannot focus; do it after showModal.
      // Prefer an explicit target, then the first control in the body or footer; Close is the last resort.
      const target =
        el.querySelector<HTMLElement>("[data-autofocus]") ??
        el.querySelector<HTMLElement>(
          `[data-dialog-body] :is(${FOCUSABLE}), [data-dialog-footer] :is(${FOCUSABLE})`,
        );
      target?.focus();
    }
    if (!open && el.open) {
      el.close();
      // Restore focus ourselves: the browser cannot when the opener never took focus (Safari clicks).
      const target = returnTo.current;
      queueMicrotask(() => target?.isConnected && target.focus());
    }
    if (!open) document.documentElement.style.overflow = "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      data-variant={variant === "confirm" ? undefined : variant}
      role={destructive ? "alertdialog" : "dialog"}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onKeyDown={(event) => {
        // The native dialog lets Tab leave to browser chrome from the last control; keep focus cycling inside.
        if (event.key !== "Tab" || !ref.current) return;
        const focusable = tabStops(ref.current);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }}
      onCancel={(event) => {
        event.preventDefault(); // the parent owns `open`
        onClose();
      }}
      onClick={(event) => {
        if (!destructive && event.target === ref.current) onClose();
      }}
    >
      {open && (
        <div className={styles.surface}>
          {variant === "sheet" && <span className={styles.grab} aria-hidden="true" />}
          <div className={styles.header}>
            <div>
              <h2 id={titleId} className={styles.title}>
                {title}
              </h2>
              {description && (
                <p id={descId} className={styles.description}>
                  {description}
                </p>
              )}
            </div>
            <IconButton label="Close" icon={<X size={18} />} onClick={onClose} size="sm" />
          </div>
          {children && (
            <div className={styles.body} data-dialog-body>
              {children}
            </div>
          )}
          {footer && (
            <div className={styles.footer} data-dialog-footer>
              {footer}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}

export function Drawer(props: Omit<Props, "variant" | "destructive">) {
  return <Dialog {...props} variant="drawer" />;
}

export function BottomSheet(props: Omit<Props, "variant" | "destructive">) {
  return <Dialog {...props} variant="sheet" />;
}

/**
 * Confirm pattern (Stage 04): the title names the act and the item, the body says what is lost,
 * Cancel has focus, and the danger button names the verb and the item.
 */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  destructive = true,
  children,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      destructive={destructive}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} data-autofocus>
            {cancelLabel}
          </Button>
          <Button variant={destructive ? "danger-solid" : "primary"} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      {children}
    </Dialog>
  );
}
