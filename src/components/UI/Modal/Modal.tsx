import { createPortal } from "react-dom";
import styles from "./Modal.module.css";
import { Panel } from "../Panel/Panel";
import { Button } from "../Button/Button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faXmark } from "@fortawesome/free-solid-svg-icons";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export function Modal({ title, onClose, children }: ModalProps) {
  return createPortal(
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()} aria-label={title}>
        <Panel variant="default">
          <div className={styles.header}>
            <h3>{title}</h3>
            <Button variant="ghost" onClick={onClose}><FontAwesomeIcon icon={faXmark} /></Button>
          </div>

          <div className={styles.content}>
            {children}
          </div>
        </Panel>
      </div>
    </div>,
    document.body
  );
}
