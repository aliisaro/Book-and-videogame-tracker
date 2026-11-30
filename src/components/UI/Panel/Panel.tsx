import type { ReactNode } from "react";
import styles from "./Panel.module.css";

type PanelProps = {
  variant?: "glass" | "default" | "secondary";
  className?: string;
  children: ReactNode;
};

export function Panel({ variant = "default", className = "", children }: PanelProps) {

  return (
    <div className={`${styles.panelContainer} ${styles[variant]} ${className}`}>
      <div className={styles.content}>
        {children}
      </div>
    </div>
  );
}
