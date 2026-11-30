import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./Toast.module.css";
import { TOAST_EVENT, type ToastData } from "./showToast";

export function Toast() {
  const [toast, setToast] = useState<ToastData | null>(null);

  useEffect(() => {
    const handleShow = (e: Event) => setToast((e as CustomEvent<ToastData>).detail);
    window.addEventListener(TOAST_EVENT, handleShow);
    return () => window.removeEventListener(TOAST_EVENT, handleShow);
  }, []);

  // auto-hide; a new toast replaces the current one and restarts the timer
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), toast.duration ?? 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;

  return createPortal(
    <div className={`${styles.toast} ${styles[toast.type ?? "info"]}`} role="alert">
      <div>
        <p className={styles.title}>{toast.title}</p>
        {toast.message && <p>{toast.message}</p>}
      </div>
      <button className={styles.close} onClick={() => setToast(null)} aria-label="Close">
        ×
      </button>
    </div>,
    document.body,
  );
}
