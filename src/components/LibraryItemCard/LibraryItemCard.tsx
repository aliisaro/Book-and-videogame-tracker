import styles from "./LibraryItemCard.module.css";
import Placeholder from "../../assets/icons/book.png";
import type { ProgressStatus } from "../../store/LibraryStore";

const STATUS = {
  All: "All",
  NotStarted: "Not started",
  Started: "Started",
  Finished: "Finished",
};

type LibraryItemCardProps = {
  title: string;
  coverUrl: string;
  hideTooltip?: boolean;
  status?: ProgressStatus;
  onClick?: () => void;
  onAdd?: () => void;
}

export function LibraryItemCard({ title, coverUrl, hideTooltip, status, onClick, onAdd }: LibraryItemCardProps) {
  return (
    <div data-tooltip={hideTooltip ? undefined : title} className={styles.item} onClick={onClick}>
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
