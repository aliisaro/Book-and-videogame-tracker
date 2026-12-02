import styles from "./Statistics.module.css"
import { useLibraryStore } from "../../store/LibraryStore";
import { Panel } from "../../components/UI/Panel/Panel";

export function Statistics() {
  const libraryItems = useLibraryStore((state) => state.libraryItems);

  const totalItemsCount = libraryItems.length;
  const totalBooksCount = libraryItems.filter((item) => item.mediaType === "Book").length;
  const totalGamesCount = libraryItems.filter((item) => item.mediaType === "Videogame").length;

  const startedBooksCount = libraryItems.filter((item) => item.mediaType === "Book" && item.status === "Started").length;
  const startedGamesCount = libraryItems.filter((item) => item.mediaType === "Videogame" && item.status === "Started").length;

  const finishedBooksCount = libraryItems.filter((item) => item.mediaType === "Book" && item.status === "Finished").length;
  const finishedGamesCount = libraryItems.filter((item) => item.mediaType === "Videogame" && item.status === "Finished").length;
  const bookCompletionRate = totalBooksCount ? Math.round(finishedBooksCount / totalBooksCount * 100) : 0;
  const gamesCompletionRate = totalGamesCount ? Math.round(finishedGamesCount / totalGamesCount * 100) : 0;

  const lastBookFinished = libraryItems.filter((item) => item.mediaType === "Book" && item.status === "Finished" && item.finishDate).sort((a, b) => b.finishDate!.localeCompare(a.finishDate!))[0];
  const lastGameFinished = libraryItems.filter((item) => item.mediaType === "Videogame" && item.status === "Finished" && item.finishDate).sort((a, b) => b.finishDate!.localeCompare(a.finishDate!))[0];

  return (
    <div className={styles.statisticsContainer}>
      <h1>Statistics</h1>

      <Panel>
        <div className={styles.statistics}>

          <div className={styles.statCard}>
            <span>Total items</span>
            <span>{totalItemsCount}</span>
          </div>

          <div className={styles.statCard}>
            <span>Books</span>
            <span>{totalBooksCount}</span>
          </div>

          <div className={styles.statCard}>
            <span>Videogames</span>
            <span>{totalGamesCount}</span>
          </div>

          <div className={styles.statCard}>
            <span>Books started</span>
            <span>{startedBooksCount}</span>
          </div>

          <div className={styles.statCard}>
            <span>Videogames started</span>
            <span>{startedGamesCount}</span>
          </div>
        </div>
      </Panel>

      <span>Last finished book: {lastBookFinished ? `${lastBookFinished.title}, (${lastBookFinished.finishDate})` : "no data"}</span>
      <span>Last finished game: {lastGameFinished ? `${lastGameFinished.title}, ${lastGameFinished.finishDate}` : "no data"}</span>
      <span>Finished books count: {finishedBooksCount}</span>
      <span>Finished games count: {finishedGamesCount}</span>
      <span>Book completion rate: {bookCompletionRate}%</span>
      <span>Game completion rate: {gamesCompletionRate}%</span>
    </div>
  );
}
