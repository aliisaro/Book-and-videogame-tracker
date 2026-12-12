import styles from "./Statistics.module.css"
import { useLibraryStore } from "../../store/LibraryStore";
import { Panel } from "../../components/UI/Panel/Panel";
import { LibraryItemCard } from "../../components/LibraryItem/LibraryItemCard/LibraryItemCard";
import { LibraryItemForm } from "../../components/LibraryItem/LibraryItemForm/LibraryItemForm";
import { Modal } from "../../components/UI/Modal/Modal";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBook, faGhost } from "@fortawesome/free-solid-svg-icons";

export function Statistics() {
  const libraryItems = useLibraryStore((state) => state.libraryItems);

  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const editingItem = libraryItems.find((item) => item.id === editingItemId);
  
  const totalBooksCount = libraryItems.filter((item) => item.mediaType === "Book").length;
  const totalGamesCount = libraryItems.filter((item) => item.mediaType === "Videogame").length;

  const startedBooksCount = libraryItems.filter((item) => item.mediaType === "Book" && item.status === "Started").length;
  const startedGamesCount = libraryItems.filter((item) => item.mediaType === "Videogame" && item.status === "Started").length;

  const finishedBooksCount = libraryItems.filter((item) => item.mediaType === "Book" && item.status === "Finished").length;
  const finishedGamesCount = libraryItems.filter((item) => item.mediaType === "Videogame" && item.status === "Finished").length;

  const lastBookFinished = libraryItems
    .filter((item) => item.mediaType === "Book" && (item.status === "Finished" || item.finishDate))
    .sort((a, b) => (b.finishDate ?? "").localeCompare(a.finishDate ?? ""))[0];
    
  const lastGameFinished = libraryItems
    .filter((item) => item.mediaType === "Videogame" && (item.status === "Finished" || item.finishDate))
    .sort((a, b) => (b.finishDate ?? "").localeCompare(a.finishDate ?? ""))[0];

  return (
    <div className={styles.statisticsContainer}>
      <h1>Statistics</h1>

      <Panel variant="frosted">
        <div className={styles.statistics}>

          <div className={styles.statCard}>
            <span>Books</span>
            <div className={styles.iconAndCount}>
              <span><FontAwesomeIcon icon={faBook}/></span>
              <span>{totalBooksCount}</span>
            </div>
          </div>

          <div className={styles.statCard}>
            <span>Started books</span>
            <span>{startedBooksCount}</span>
          </div>

          <div className={styles.statCard}>
            <span>Finished books</span>
            <span>{finishedBooksCount}</span>
          </div>

          <div className={styles.statCard}>
            <span>Videogames</span>
            <div className={styles.iconAndCount}>
              <span><FontAwesomeIcon icon={faGhost}/></span>
              <span>{totalGamesCount}</span>
            </div>
          </div>

          <div className={styles.statCard}>
            <span>Started videogames</span>
            <span>{startedGamesCount}</span>
          </div>

          <div className={styles.statCard}>
            <span>Finished videogames</span>
            <span>{finishedGamesCount}</span>
          </div>
        </div>
      </Panel>


      <div className={styles.lastFinishedItems}>
        <Panel variant="frosted">
          <h2 className={styles.heading}>Last book finished</h2>
            {lastBookFinished && 
              <div className={styles.itemCard}>

                <LibraryItemCard 
                  key={lastBookFinished.id} 
                  coverUrl={lastBookFinished.coverUrl} 
                  onClick={() => setEditingItemId(lastBookFinished.id)} 
                />

               <div className={styles.info}>
                  <h3>{lastBookFinished.title}</h3>

                  <div className={styles.separator}></div>

                  <dl>
                    <dt>Start date:</dt>
                    <dd>{lastBookFinished.startDate || "none"}</dd>
                    <dt>Finish date:</dt>
                    <dd>{lastBookFinished.finishDate || "none"}</dd>
                  </dl>
                </div>
              </div>
            }
        </Panel>

        <Panel variant="frosted">
          <h2 className={styles.heading}>Last game finished</h2>
            {lastGameFinished && 
              <div className={styles.itemCard}>

                <LibraryItemCard 
                  key={lastGameFinished.id} 
                  coverUrl={lastGameFinished.coverUrl} 
                  onClick={() => setEditingItemId(lastGameFinished.id)} 
                />

               <div className={styles.info}>
                  <h3>{lastGameFinished.title}</h3>

                  <div className={styles.separator}></div>

                  <dl>
                    <dt>Start date:</dt>
                    <dd>{lastGameFinished.startDate || "none"}</dd>
                    <dt>Finish date:</dt>
                    <dd>{lastGameFinished.finishDate || "none"}</dd>
                  </dl>
                </div>
              </div>
            }
        </Panel>  
      </div>
      
      {editingItem && (
        <Modal title={editingItem.title} onClose={() => setEditingItemId(null)}>
          <LibraryItemForm key={editingItem.id} item={editingItem} />
        </Modal>
      )}
    </div>
  );
}