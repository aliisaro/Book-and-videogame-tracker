import styles from "./LibraryItemCard.module.css";
import Placeholder from "../../../assets/avatar.jpg";
import type { ProgressStatus } from "../../../store/LibraryStore";

const STATUS = {
  All: "All",
  NotStarted: "Not started",
  Started: "Started",
  Finished: "Finished",
};

interface LibraryItemCardProps {
  title: string;
  coverUrl: string;
  hideTooltip?: boolean;
  status?: ProgressStatus;
  onClick?: () => void;
  onAdd?: () => void;
  onDelete?: () => void;
}

export function LibraryItemCard({ title, coverUrl, hideTooltip, status, onClick, onAdd, onDelete }: LibraryItemCardProps) {
  return (
    <div
      data-tooltip={hideTooltip ? undefined : title}
      className={styles.item}
      onClick={onClick}
    >
      {status && <span className={styles.status}>{STATUS[status]}</span>}

      {onDelete ? (
        <button className={styles.deleteButton} onClick={(e) => { e.stopPropagation();  onDelete();}}>✖</button>
      ) : onAdd && (
        <button className={styles.addButton} onClick={onAdd}>✚</button>
      )}

      <img src={coverUrl || Placeholder} />
    </div>
  );
}
