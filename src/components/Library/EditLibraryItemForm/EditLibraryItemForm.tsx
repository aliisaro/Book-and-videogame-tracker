import styles from "./EditLibraryItemForm.module.css";
import { Button } from "../../UI/Button/Button";
import { useState } from "react";
import { useLibraryStore } from "../../../store/LibraryStore";
import { bookGenres, gameGenres, type ProgressStatus, type LibraryItem } from "../../../store/LibraryStore";

export function EditLibraryItemForm({ item } : {item: LibraryItem}) {
  const genres = item.mediaType === "Book" ? bookGenres : gameGenres;
  const updateLibraryItem = useLibraryStore((state) => state.updateLibraryItem);

  const [pagesRead, setPagesRead] = useState(item.pagesRead ?? 0);
  const [totalPages, setTotalPages] = useState(item.totalPages ?? 0);
  const [completionPercentage, setCompletionPercentage] = useState(item.completionPercentage ?? 0);
  const [itemGenre, setItemGenre] = useState(item.genre ?? "");
  const [status, setStatus] = useState<ProgressStatus>(item.status);
  const [isActive, setIsActive] = useState(item.isCurrent);
  const [startDate, setStartDate] = useState(item.startDate ?? "");
  const [finishDate, setFinishDate] = useState(item.finishDate ?? "");
  const [goalDate, setGoalDate] = useState(item.goalDate ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let newStatus = status;
    if (finishDate) newStatus = "Finished";
    else if (isActive && status === "NotStarted") newStatus = "Started";

    updateLibraryItem(item.id, {
      pagesRead: pagesRead,
      totalPages: totalPages,
      completionPercentage: completionPercentage,
      genre: itemGenre || null,
      status: newStatus,
      isCurrent: isActive,
      startDate: startDate || null,
      finishDate: finishDate || null,
      goalDate: goalDate || null,
    });
  };

  return (
    <div className={styles.formContainer}>
      <div className={styles.coverAndInfo}>
        <img src={item.coverUrl}></img>
        <ul>
          <li>{item.creator}</li>
          <li>description here</li>
        </ul>
      </div>

      <form onSubmit={handleSubmit}>
        <div className={styles.labelAndInput}>
          <label>Is active: </label>
          
          <div className={styles.radioWrapper}>
            <label className={styles.radioLabel} >
              <input 
                id="acive-yes" 
                type="radio" 
                name="active" 
                checked={isActive} 
                onChange={() => setIsActive(true)} 
                />
              <span>Yes</span>
            </label>

            <label className={styles.radioLabel} >
              <input 
                id="active-no" 
                type="radio" 
                name="active" 
                checked={!isActive}
                onChange={() => setIsActive(false)}
                />
              <span>No</span>
            </label>
          </div>
        </div>

        <div className={styles.labelAndInput}>
          <label>Genre:</label>
          <select value={itemGenre} onChange={(e) => setItemGenre(e.target.value)}>
            <option value="">None</option>

            {genres.map((genreOption) => (
              <option key={genreOption} value={genreOption}>
                {genreOption}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.labelAndInput}>
          <label>Status:</label>
          <select value={status} onChange={(e) => setStatus(e.target.value as ProgressStatus)}>
            <option value="NotStarted">Not started</option>
            <option value="Started">Started</option>
            <option value="Finished">Finished</option>
          </select>
        </div>

        {item.mediaType === "Book" && 
          <>
            <div className={styles.labelAndInput}>
              <label> Pages read:</label>
              <input type="number" min={0} value={pagesRead} onChange={(e) => setPagesRead(e.target.valueAsNumber || 0)}/>
            </div>

            <div className={styles.labelAndInput}>
              <label> Total pages:</label>
              <input type="number" min={0} value={totalPages} onChange={(e) => setTotalPages(e.target.valueAsNumber || 0)}/>
            </div>
          </>
        }

        <div className={styles.labelAndInput}>
          <label> Completion percentage:</label>
          <input type="number" min={0} max={100} value={completionPercentage} onChange={(e) => setCompletionPercentage(e.target.valueAsNumber || 0)}></input>
        </div>

        <div className={styles.labelAndInput}>
          <label> Start date:</label>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}/>
        </div>

        <div className={styles.labelAndInput}>
          <label> Finish date:</label>
          <input type="date" value={finishDate} onChange={(e) => setFinishDate(e.target.value)}/>
        </div>

        <div className={styles.labelAndInput}>
          <label> Goal date: </label>
          <input type="date" value={goalDate} onChange={(e) => setGoalDate(e.target.value)}/>
        </div>
        
        <Button>Save</Button>
      </form>
    </div>
  );
}
