import styles from "./ActiveLibraryItem.module.css";
import { useState } from "react";
import { useLibraryStore, type MediaType } from "../../store/LibraryStore";
import { EditLibraryItemForm } from "../LibraryItemForm/EditLibraryItemForm";
import { Modal } from "../UI/Modal/Modal";
import { ProgressWheel } from "../UI/ProgressWheel/ProgressWheel";
import { LibraryItemCard } from "../LibraryItemCard/LibraryItemCard";
import { faChevronLeft, faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Panel } from "../UI/Panel/Panel";
import { Button } from "../UI/Button/Button";

export function ActiveLibraryItem({ mediaType }: { mediaType: MediaType }) {
  const libraryItems = useLibraryStore((state) => state.libraryItems);
  const activeItems = libraryItems.filter((item) => item.mediaType === mediaType && item.isCurrent);
  
  const [activeItemIndex, setActiveItemIndex] = useState(0);
  const index = Math.min(activeItemIndex, Math.max(activeItems.length - 1, 0)); // an item may have been removed since the index was set
  const activeItem = activeItems[index];

  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const editingItem = libraryItems.find((item) => item.id === editingItemId);

  const bookProgress = activeItem && activeItem.totalPages > 0
      ? Math.min(100, Math.round((activeItem.pagesRead / activeItem.totalPages) * 100))
      : 0;  

  return (
    <>
      <Panel>
          <div className={styles.activeItemContainer}>
            <h3>
              <span>{mediaType === "Book" ? "Currently reading" : "Currently playing"}</span>
              <span className={styles.pagesCount}>{activeItems.length > 0 ? index + 1 : 0}  / 3</span>
            </h3>
          
          {activeItem ? (
            <>
              <div className={styles.activeItem}>
                <LibraryItemCard 
                  key={activeItem.externalId} 
                  title={activeItem.title} 
                  coverUrl={activeItem.coverUrl} 
                  hideTooltip 
                  onClick={() => setEditingItemId(activeItem.id)}
                />

                <div className={styles.itemData}>
                  <label>{activeItem.title}</label>
                  <div className={styles.separator}></div>
                  <label>Start date:</label>
                  <span>{activeItem.startDate || "not specified"}</span>
                  <label>Goal date:</label>
                  <span>{activeItem.goalDate || "not specified"}</span>
                </div>
                
                <div className={styles.progress}>
                  <ProgressWheel
                    value={String(activeItem.mediaType === "Book" ? bookProgress : activeItem.completionPercentage)}
                  />
                  {activeItem.mediaType === "Book" && activeItem.totalPages > 0 && (
                    <span>{activeItem.pagesRead} / {activeItem.totalPages}<br />pages</span>
                  )}
                </div>
              </div>


              <div className={styles.indexDots}>
                <Button 
                  disabled={activeItems.length <= 1}
                  onClick={() => setActiveItemIndex((index - 1 + activeItems.length) % activeItems.length)}>
                  <FontAwesomeIcon icon={faChevronLeft}></FontAwesomeIcon>
                </Button>

                {activeItems.map((item, i) => (
                  <button 
                    key={item.id} 
                    className={`${styles.dot} ${i === index ? styles.active : ""}`} 
                    onClick={() => setActiveItemIndex(i)}></button>
                ))}

                <Button 
                  disabled={activeItems.length <= 1}
                  onClick={() => setActiveItemIndex((index + 1) % activeItems.length)}>
                  <FontAwesomeIcon icon={faChevronRight}></FontAwesomeIcon>
                </Button>
              </div>
            </>
          ) : (
            <p>No active items.</p>
          )}
        </div>
      </Panel>

      {editingItem && (
        <Modal title={editingItem.title} onClose={() => setEditingItemId(null)}>
          <EditLibraryItemForm key={editingItem.id} item={editingItem} />
        </Modal>
      )}
    </>
  );
}
