import { createPortal } from "react-dom";
import styles from "./Modal.module.css";
import { Button } from "../Button/Button";
import { Panel } from "../Panel/Panel";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";

type ModalProps = {
  title?: string;
  onClose: () => void;
  noPanel?: boolean;
  children: React.ReactNode;
}

export function Modal({ title, onClose, noPanel = false, children }: ModalProps) {
  return createPortal(
    <div className={styles.backdrop} onClick={(e) => e.target === e.currentTarget && onClose()}>
      {noPanel ? (
        <div className={styles.bare}>{children}</div>
      ) : (
        <Panel className={styles.modal}>
          <div className={styles.header}>
            <h2>{title}</h2>
            <Button variant="ghost" onClick={onClose}><FontAwesomeIcon icon={faXmark} /></Button>
          </div>

          <div className={styles.content}>
            {children}
          </div>
        </Panel>
      )}
    </div>,
    document.body
  );
}
