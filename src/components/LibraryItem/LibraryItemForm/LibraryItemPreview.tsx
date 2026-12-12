import styles from "./LibraryItem.module.css";
import Placeholder from "../../../assets/icons/Book.png";
import { Button } from "../../UI/Button/Button";
import type { NewLibraryItem } from "../../../store/LibraryStore";

export function LibraryItemPreview({ item, onAdd }: { item: NewLibraryItem; onAdd: () => void }) {
  return (
    <div>
      <div className={styles.coverAndInfo}>
        <img src={item.coverUrl || Placeholder} alt={item.title} />
        <ul>
          <li>{item.creator}</li>
          {item.year && <li>({item.year})</li>}
          <li>{item.description}</li>
        </ul>
      </div>

      <Button onClick={onAdd} className={styles.addButton}>Add to library</Button>
    </div>
  );
}