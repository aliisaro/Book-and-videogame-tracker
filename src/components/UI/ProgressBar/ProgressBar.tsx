import styles from "./ProgressBar.module.css";

type ProgressBarProps = {
  value: number;
}

export function ProgressBar({ value }: ProgressBarProps) {
  const totalBlocks = 100;
  const filledBlocks = Math.min(totalBlocks, Math.max(0, Math.floor(value)));

  return (
    <div className={styles.progressBar}>
      {Array.from({ length: totalBlocks }).map((_, i) => (
        <div
          key={i}
          className={i < filledBlocks ? styles.block : styles.blockEmpty}
        ></div>
      ))}
    </div>
  );
}
