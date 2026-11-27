import styles from "./ActiveLibraryItem.module.css";
import { useState } from "react";
import { useLibraryStore } from "../../../store/LibraryStore";
import type { MediaType } from "../../../store/LibraryStore";
import { EditLibraryItemForm } from "../EditLibraryItemForm/EditLibraryItemForm";
import { Modal } from "../../UI/Modal/Modal";
import { ProgressWheel } from "../../UI/ProgressWheel/ProgressWheel";
import { LibraryItemCard } from "../LibraryItemCard/LibraryItemCard";
import { faArrowLeft, faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export function ActiveLibraryItem({ mediaType }: { mediaType: MediaType }) {
  const libraryItems = useLibraryStore((state) => state.libraryItems);
  const activeItems = libraryItems.filter((item) => item.mediaType === mediaType && item.isCurrent);
  const [activeItemIndex, setActiveItemIndex] = useState(0);
  const index = Math.min(activeItemIndex, Math.max(activeItems.length - 1, 0)); // an item may have been removed since the index was set
  const activeItem = activeItems[index];

  const [isEditing, setIsEditing] = useState(false);

  const bookProgress = activeItem && activeItem.totalPages > 0
      ? Math.min(100, Math.round((activeItem.pagesRead / activeItem.totalPages) * 100))
      : 0;

  return (
    <>
      {activeItem ? (
        <div className={styles.activeItemContainer}>
          <div className={styles.activeItem}>
            <LibraryItemCard 
              key={activeItem.externalId} 
              title={activeItem.title} 
              coverUrl={activeItem.coverUrl} 
              hideTooltip 
              onClick={() => setIsEditing(true)}
            />

            <div className={styles.itemData}>
              <span>{activeItem.title}</span>
              <label>Creator</label>
              <span>{activeItem.creator}</span>
              {activeItem.mediaType === "Book" && 
              <>
                <label>Total pages</label>
                <span>{activeItem.totalPages}</span>
                <label>Pages read</label>
                <span>{activeItem.pagesRead}</span>
              </>
              }
              <label>Start date</label>
              <span>{activeItem.startDate || "not specified"}</span>
              <label>Goal date</label>
              <span>{activeItem.goalDate || "not specified"}</span>
            </div>
            
            {activeItem.mediaType === "Book" ? (
              <ProgressWheel value={String(bookProgress)} />
            ) : (
              <ProgressWheel value={String(activeItem.completionPercentage)} />
            )}
          </div>

          {activeItems.length > 1 && (
            <div className={styles.indexDots}>
              <button className={styles.arrow} onClick={() => setActiveItemIndex((index - 1 + activeItems.length) % activeItems.length)}>
                <FontAwesomeIcon icon={faArrowLeft}></FontAwesomeIcon>
              </button>

              {activeItems.map((item, i) => (
                <button 
                  key={item.id} 
                  className={`${styles.dot} ${i === index ? styles.active : ""}`} 
                  onClick={() => setActiveItemIndex(i)}></button>
              ))}

              <button className={styles.arrow} onClick={() => setActiveItemIndex((index + 1) % activeItems.length)}>
                <FontAwesomeIcon icon={faArrowRight}></FontAwesomeIcon>
              </button>
            </div>
          )}
        </div>
      ) : (
        <p>No active items.</p>
      )}

      {isEditing && activeItem && (
        <Modal title={`${activeItem.title}`} onClose={() => setIsEditing(false)}>
          <EditLibraryItemForm item={activeItem} />
        </Modal>
      )}
    </>
  );
}
