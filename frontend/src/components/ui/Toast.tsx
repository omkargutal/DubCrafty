"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from "react";
import { CircleCheck, OctagonX, X } from "lucide-react";
import styles from "./overlays.module.css";

export type ToastInput = {
  message: string;
  tone?: "success" | "error";
  action?: { label: string; onAction: () => void };
};

type ToastItem = ToastInput & { id: number };

const MAX_TOASTS = 3;
const SUCCESS_MS = 6000;

const ToastContext = createContext<{
  show: (toast: ToastInput) => number;
  dismiss: (id: number) => void;
} | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

function ToastView({ toast, onDismiss }: { toast: ToastItem; onDismiss: () => void }) {
  const [paused, setPaused] = useState(false);
  const tone = toast.tone ?? "success";
  const Icon = tone === "error" ? OctagonX : CircleCheck;

  // Always calls the latest handler without restarting the timer when the parent re-renders.
  const dismiss = useEffectEvent(onDismiss);

  useEffect(() => {
    // Success toasts leave after 6 s and wait while hovered or focused; errors stay until dismissed.
    if (tone === "error" || paused) return;
    const timer = setTimeout(() => dismiss(), SUCCESS_MS);
    return () => clearTimeout(timer);
  }, [tone, paused]);

  return (
    <div
      className={styles.toast}
      data-tone={tone}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <Icon size={18} className={styles.toastIcon} aria-hidden="true" />
      <div className={styles.toastMessage}>{toast.message}</div>
      {toast.action && (
        <button
          type="button"
          className={styles.toastAction}
          onClick={() => {
            toast.action!.onAction();
            onDismiss();
          }}
        >
          {toast.action.label}
        </button>
      )}
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={onDismiss}
        className={styles.toastClose}
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * Success toasts are announced politely and fade after 6 s; errors are announced assertively and
 * stay until dismissed. At most three are shown. The two live regions always exist so announcements work.
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => setToasts((all) => all.filter((t) => t.id !== id)), []);
  const show = useCallback((toast: ToastInput) => {
    const id = nextId.current++;
    setToasts((all) => [...all, { ...toast, id }].slice(-MAX_TOASTS));
    return id;
  }, []);
  const value = useMemo(() => ({ show, dismiss }), [show, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className={styles.region} role="region" aria-label="Notifications">
        <div role="status">
          {toasts
            .filter((t) => (t.tone ?? "success") === "success")
            .map((t) => (
              <ToastView key={t.id} toast={t} onDismiss={() => dismiss(t.id)} />
            ))}
        </div>
        <div role="alert">
          {toasts
            .filter((t) => t.tone === "error")
            .map((t) => (
              <ToastView key={t.id} toast={t} onDismiss={() => dismiss(t.id)} />
            ))}
        </div>
      </div>
    </ToastContext.Provider>
  );
}
