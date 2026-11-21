import type { ReactNode } from "react";
import styles from "./Screen.module.css";

type ScreenProps = {
  className?: string;
  children: ReactNode;
};

export function Screen({ children, className=""}: ScreenProps) {
  return (
    <div className={`${styles.screen} ${className}`}>
      {children}
    </div>
  );
}
