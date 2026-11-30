import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "../Button/Button";
import { Panel } from "../Panel/Panel";
import styles from "./ConfirmDialog.module.css";

type Confirm = {
  title: string;
  message?: string;
  confirmLabel?: string;
};

type Request = Confirm & { resolve: (ok: boolean) => void };

const CONFIRM_EVENT = "show-confirm";

// call from anywhere: if (await confirmDialog({ title: "Delete item?" })) { ... }
// eslint-disable-next-line react-refresh/only-export-components
export function confirmDialog(data: Confirm): Promise<boolean> {
  return new Promise((resolve) => {
    window.dispatchEvent(new CustomEvent<Request>(CONFIRM_EVENT, { detail: { ...data, resolve } }));
  });
}

export function ConfirmDialog() {
  const [request, setRequest] = useState<Request | null>(null);

  useEffect(() => {
    const handle = (e: Event) => setRequest((e as CustomEvent<Request>).detail);
    window.addEventListener(CONFIRM_EVENT, handle);
    return () => window.removeEventListener(CONFIRM_EVENT, handle);
  }, []);

  if (!request) return null;

  const answer = (ok: boolean) => {
    request.resolve(ok);
    setRequest(null);
  };

  return createPortal(
    <div className={styles.backdrop}>
      <Panel className={styles.dialog}>
        <div role="alertdialog">
          <h3 className={styles.title}>{request.title}</h3>
          {request.message && <p>{request.message}</p>}

          <div className={styles.dialogButtons}>
            <Button variant="ghost" onClick={() => answer(false)}>Cancel</Button>
            <Button variant="default" onClick={() => answer(true)}>{request.confirmLabel ?? "Confirm"}</Button>
          </div>
        </div>
      </Panel>
    </div>,
    document.getElementById("root") ?? document.body,
  );
}
