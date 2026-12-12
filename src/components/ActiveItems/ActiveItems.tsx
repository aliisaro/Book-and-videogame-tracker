import styles from "./ActiveItems.module.css";
import { useState } from "react";
import { useLibraryStore, type MediaType } from "../../store/LibraryStore";
import { LibraryItemForm } from "../LibraryItem/LibraryItemForm/LibraryItemForm";
import { Modal } from "../UI/Modal/Modal";
import { ProgressWheel } from "../UI/ProgressWheel/ProgressWheel";
import { LibraryItemCard } from "../LibraryItem/LibraryItemCard/LibraryItemCard";
import { faChevronLeft, faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Panel } from "../UI/Panel/Panel";
import { Button } from "../UI/Button/Button";
import { getBookProgress } from "../../utils/utils";

const MAX_ACTIVE_ITEMS = 3;

export function ActiveItems({ mediaType }: { mediaType: MediaType }) {
  const libraryItems = useLibraryStore((state) => state.libraryItems);
  const activeItems = libraryItems.filter((item) => item.mediaType === mediaType && item.isCurrent);
  
  const [activeItemIndex, setActiveItemIndex] = useState(0);
  const index = Math.min(activeItemIndex, Math.max(activeItems.length - 1, 0)); // an item may have been removed since the index was set
  const activeItem = activeItems[index];

  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const editingItem = libraryItems.find((item) => item.id === editingItemId);

  const bookProgress = activeItem && getBookProgress(activeItem.pagesRead, activeItem.totalPages);  

  return (
    <>
      <Panel variant="frosted">
        <div className={styles.activeItemsContainer}>
          <div className={styles.header}>
            <h2>{mediaType === "Book" ? "Currently reading" : "Currently playing"}</h2>
            <span>{activeItems.length > 0 ? index + 1 : 0}  / {MAX_ACTIVE_ITEMS}</span>
          </div>
        
        {activeItem ? (
          <>
            <div className={styles.activeItem}>
              <LibraryItemCard 
                key={activeItem.externalId} 
                coverUrl={activeItem.coverUrl} 
                onClick={() => setEditingItemId(activeItem.id)}
              />
              
              <div className={styles.itemData}>
                <ProgressWheel
                  value={String(activeItem.mediaType === "Book" ? bookProgress : activeItem.completionPercentage)}
                />

                <div className={styles.info}>
                  <h3>{activeItem.title}</h3>
                  <div className={styles.separator}></div>
                  
                  <dl>
                    <dt>Start date:</dt>
                    <dd>{activeItem.startDate || "none"}</dd>
                    <dt>Goal date:</dt>
                    <dd>{activeItem.goalDate || "none"}</dd>
                    {activeItem.mediaType === "Book" && activeItem.totalPages > 0 ? (
                      <>
                        <dt>Pages:</dt>
                        <dd>{activeItem.pagesRead} / {activeItem.totalPages}</dd>
                      </>
                    ) : (
                      <>
                        <dt>&nbsp;</dt>
                        <dd></dd>
                      </>
                    )}
                  </dl>
                </div>
              </div>
            </div>

            <div className={styles.indexDots}>
              <Button 
                size="small"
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
                size="small"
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
          <LibraryItemForm key={editingItem.id} item={editingItem} />
        </Modal>
      )}
    </>
  );
}
