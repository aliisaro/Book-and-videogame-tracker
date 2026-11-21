import type { CSSProperties } from "react";
import styles from "./ProgressWheel.module.css";

type ProgressWheelProps = {
  value: string;
};

export function ProgressWheel({ value }: ProgressWheelProps) {
  const style = { "--value": value } as CSSProperties;

  return (
    <div className={styles.wheel} style={style}>
      {value}%
    </div>
  );
}
