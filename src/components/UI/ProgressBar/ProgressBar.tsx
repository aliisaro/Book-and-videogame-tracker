import styles from "./ProgressBar.module.css";
import { useState, useEffect } from "react";

type ProgressBarProps = {
  value: number;
}

export function ProgressBar({ value }: ProgressBarProps) {
  const totalBlocks = 100;
  const filledBlocks = Math.floor(value);
  const [shownBlocks, setShownBlocks] = useState(0);

  useEffect(() => {
    if (shownBlocks === filledBlocks) return;

    let step;
    if (filledBlocks > shownBlocks) {
      step = 1;
    } else {
      step = -1;
    }

    // wait a before moving one block
    setTimeout(() => {
      setShownBlocks(shownBlocks + step);
    }, 80);

  }, [shownBlocks, filledBlocks]);

  return (
    <div className={styles.progressBar}>
      {Array.from({ length: totalBlocks }).map((_, i) => (
        <div
          key={i}
          className={i < shownBlocks ? styles.block : styles.blockEmpty}
        ></div>
      ))}
    </div>
  );
}
