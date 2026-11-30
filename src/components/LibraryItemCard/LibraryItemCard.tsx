import styles from "./LibraryItemCard.module.css";
import Placeholder from "../../assets/icons/Book.png";
import type { ProgressStatus } from "../../store/LibraryStore";

const STATUS = {
  All: "All",
  NotStarted: "Not started",
  Started: "Started",
  Finished: "Finished",
};

type LibraryItemCardProps = {
  coverUrl: string;
  status?: ProgressStatus;
  onClick?: () => void;
  onAdd?: () => void;
}

export function LibraryItemCard({ coverUrl, status, onClick, onAdd }: LibraryItemCardProps) {
  return (
    <div className={styles.item} onClick={onClick}>
      {status && 
        <span className={styles.status}>
          <span id={status} className={styles.dot}></span>
          {STATUS[status]}
        </span>
      }

      {onAdd && 
        <button className={styles.addButton} onClick={onAdd}>
          Add to library
        </button>
      }

      <img src={coverUrl || Placeholder} />
    </div>
  );
}
