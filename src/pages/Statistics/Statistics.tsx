import styles from "./Statistics.module.css"
import { useLibraryStore } from "../../store/LibraryStore";
import { Panel } from "../../components/UI/Panel/Panel";
import { LibraryItemCard } from "../../components/LibraryItem/LibraryItemCard";
import { LibraryItemForm } from "../../components/LibraryItem/LibraryItemForm";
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

  const lastBookFinished = libraryItems.filter((item) => item.mediaType === "Book" && item.status === "Finished" || item.finishDate).sort((a, b) => b.finishDate!.localeCompare(a.finishDate!))[0];
  const lastGameFinished = libraryItems.filter((item) => item.mediaType === "Videogame" && item.status === "Finished" || item.finishDate).sort((a, b) => b.finishDate!.localeCompare(a.finishDate!))[0];

  return (
    <div className={styles.statisticsContainer}>
      <h1>Statistics</h1>

      <Panel variant="secondary">
        <div className={styles.statistics}>

          <div className={styles.statCard}>
            <span>BOOKS COUNT</span>
            <div className={styles.iconAndCount}>
              <span><FontAwesomeIcon icon={faBook}/></span>
              <span>{totalBooksCount}</span>
            </div>
          </div>

          <div className={styles.statCard}>
            <span>STARTED BOOKS</span>
            <span>{startedBooksCount}</span>
          </div>

          <div className={styles.statCard}>
            <span>FINISHED BOOKS</span>
            <span>{finishedBooksCount}</span>
          </div>

          <div className={styles.statCard}>
            <span>VIDEOGAMES COUNT</span>
            <div className={styles.iconAndCount}>
              <span><FontAwesomeIcon icon={faGhost}/></span>
              <span>{totalGamesCount}</span>
            </div>
          </div>

          <div className={styles.statCard}>
            <span>STARTED VIDEOGAMES</span>
            <span>{startedGamesCount}</span>
          </div>

          <div className={styles.statCard}>
            <span>FINISHED VIDEOGAMES</span>
            <span>{finishedGamesCount}</span>
          </div>
        </div>
      </Panel>

      <Panel>
        <div className={styles.lastFinishedItems}>

          <div className={styles.card}>
            <span>LAST BOOK FINISHED</span>
            {lastBookFinished ? (
              <>
                <span>{lastBookFinished.finishDate ? `${lastBookFinished.finishDate}` : "Date: no date"}</span>
                
                <LibraryItemCard 
                  key={lastBookFinished.id} 
                  coverUrl={lastBookFinished.coverUrl} 
                  onClick={() => setEditingItemId(lastBookFinished.id)} 
                />
              </>
            ) : (
              <span>No data</span>
            )
          }
          </div>

          <div className={styles.card}>
            <span>LAST GAME FINISHED</span>
              {lastGameFinished ? (
                <>
                  <span>{lastGameFinished.finishDate ? `${lastGameFinished.finishDate}` : "[No date]"}</span>
                  
                  <LibraryItemCard 
                    key={lastGameFinished.id} 
                    coverUrl={lastGameFinished.coverUrl} 
                    onClick={() => setEditingItemId(lastGameFinished.id)} 
                  />
                </>
              ) : (
                <span>No data</span>
              )
            }
          </div>
        </div>
      </Panel>

      {editingItem && (
        <Modal title={editingItem.title} onClose={() => setEditingItemId(null)}>
          <LibraryItemForm key={editingItem.id} item={editingItem} />
        </Modal>
      )}
    </div>
  );
}
