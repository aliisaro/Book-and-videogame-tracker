import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "../Button/Button";
import { Panel } from "../Panel/Panel";
import { CONFIRM_EVENT, type ConfirmRequest } from "./showConfirm";
import styles from "./ConfirmDialog.module.css";

export function ConfirmDialog() {
  const [request, setRequest] = useState<ConfirmRequest | null>(null);

  useEffect(() => {
    const handleShow = (e: Event) => setRequest((e as CustomEvent<ConfirmRequest>).detail);
    window.addEventListener(CONFIRM_EVENT, handleShow);
    return () => window.removeEventListener(CONFIRM_EVENT, handleShow);
  }, []);

  if (!request) return null;

  const answer = (ok: boolean) => {
    request.resolve(ok);
    setRequest(null);
  };

  return createPortal(
    <div className={styles.backdrop}>
      <Panel className={styles.dialog}>
        <div role="alertdialog" aria-label={request.title}>
          <h2 className={styles.title}>{request.title}</h2>
          {request.message && <p>{request.message}</p>}

          <div className={styles.dialogButtons}>
            <Button variant="ghost" onClick={() => answer(false)}>Cancel</Button>
            <Button onClick={() => answer(true)}>{request.confirmLabel ?? "Confirm"}</Button>
          </div>
        </div>
      </Panel>
    </div>,
    document.body,
  );
}
