import styles from "../LibraryStatistics/LibraryStatistics.module.css"
import { useLibraryStore } from "../../store/LibraryStore";
import { Panel
  
 } from "../UI/Panel/Panel";
export function Statistics() {
  const libraryItems = useLibraryStore((state) => state.libraryItems);

  const lastBookFinished = libraryItems.filter((item) => item.mediaType === "Book" && item.status === "Finished" && item.finishDate).sort((a, b) => b.finishDate!.localeCompare(a.finishDate!))[0];
  const lastGameFinished = libraryItems.filter((item) => item.mediaType === "Videogame" && item.status === "Finished" && item.finishDate).sort((a, b) => b.finishDate!.localeCompare(a.finishDate!))[0];
  const finishedBooksCount = libraryItems.filter((item) => item.mediaType === "Book" && item.status === "Finished").length;
  const finishedGamesCount = libraryItems.filter((item) => item.mediaType === "Videogame" && item.status === "Finished").length;
  const totalBooksCount = libraryItems.filter((item) => item.mediaType === "Book").length;
  const bookCompletionRate = totalBooksCount ? Math.round(finishedBooksCount / totalBooksCount * 100) : 0;
  const totalGamesCount = libraryItems.filter((item) => item.mediaType === "Videogame").length;
  const gamesCompletionRate = totalGamesCount ? Math.round(finishedGamesCount / totalGamesCount * 100) : 0;

  return (
    <Panel>
      <div className={styles.statistics}>
        <span>Last finished book: {lastBookFinished ? `${lastBookFinished.title}, (${lastBookFinished.finishDate})` : "no data"}</span>
        <span>Last finished game: {lastGameFinished ? `${lastGameFinished.title}, ${lastGameFinished.finishDate}` : "no data"}</span>
        <span>Finished books count: {finishedBooksCount}</span>
        <span>Finished games count: {finishedGamesCount}</span>
        <span>Book completion rate: {bookCompletionRate}%</span>
        <span>Game completion rate: {gamesCompletionRate}%</span>
      </div>
    </Panel>
  );
}
