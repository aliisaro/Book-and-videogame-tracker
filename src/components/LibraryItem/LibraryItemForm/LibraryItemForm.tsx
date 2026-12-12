import styles from "./LibraryItem.module.css";
import { Button } from "../../UI/Button/Button";
import { ProgressBar } from "../../UI/ProgressBar/ProgressBar";
import { useId, useState } from "react";
import { useLibraryStore, type LibraryItemUpdate } from "../../../store/LibraryStore";
import { useNoteStore } from "../../../store/NoteStore";
import { bookGenres, gameGenres, type ProgressStatus, type LibraryItem } from "../../../store/LibraryStore";
import { showToast } from "../../UI/Toast/showToast";
import { confirmDialog } from "../../UI/ConfirmDialog/showConfirm";
import { getBookProgress } from "../../../utils/utils";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLink } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router";

const MAX_CURRENT_ITEMS = 3;

type DateFieldProps = {
  label: string;
  value: string | null;
  onChange: (value: string | null) => void;
};

// iOS has no reliable way to empty a date input, so it gets its own clear button
function DateField({ label, value, onChange }: DateFieldProps) {
  const id = useId();

  return (
    <div>
      <div className={styles.dateHeader}>
        <label className={styles.fieldLabel} htmlFor={id}>{label}</label>
        {value &&
          <button type="button" className={styles.clearDate} aria-label={`Clear ${label.toLowerCase()}`} onClick={() => onChange(null)}>
            Clear
          </button>
        }
      </div>
      <input
        id={id}
        type="date"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
      />
    </div>
  );
}

export function LibraryItemForm({ item } : { item: LibraryItem }) {
  const genres = item.mediaType === "Book" ? bookGenres : gameGenres;
  const deleteLibraryItem = useLibraryStore((state) => state.deleteLibraryItem);
  const updateLibraryItem = useLibraryStore((state) => state.updateLibraryItem);

  const [changes, setChanges] = useState<LibraryItemUpdate>({});
  const form = { ...item, ...changes };

  const bookCompletionPercentage = getBookProgress(form.pagesRead, form.totalPages);
  
  const notes = useNoteStore((state) => state.notes);
  const linkedNotes = notes.filter((note) => note.libraryItemId === item.id);
  const libraryItems = useLibraryStore((state) => state.libraryItems);
  const currentCount = libraryItems.filter((other) => other.mediaType === item.mediaType && other.isCurrent && other.id !== item.id).length;
  const limitReached = !item.isCurrent && currentCount >= MAX_CURRENT_ITEMS;

  const change = (update: LibraryItemUpdate) => setChanges((previous) => ({ ...previous, ...update }));
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (form.isCurrent && limitReached) {
      showToast({ title: `You can only have ${MAX_CURRENT_ITEMS} current items`, type: "error" });
      return;
    }

    let status = form.status;
    if (form.finishDate) status = "Finished";
    else if (form.isCurrent && status === "Not started") status = "Started";
 
    updateLibraryItem(item.id, { ...changes, status });
    showToast({ title: "Item updated", type: "success" });
    setChanges({});
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmDialog({title: "Delete item", message: "Are you sure you want to delete this from your library?", confirmLabel: "Delete"});
    if (!ok) return;
    deleteLibraryItem(id);
  };

  return (
    <div>
      <div className={styles.coverAndInfo}>
        <img src={item.coverUrl}></img>
        <ul>
          <li>{item.creator}</li>
          <li>{item.year ?? "Publish year unavailable"}</li>
          <li>{item.description}</li>
        </ul>
      </div>

      <form className={styles.formContainer} onSubmit={handleSubmit}>
        <div>
          <span className={styles.fieldLabel}>Notes</span>
          {linkedNotes.map((note) => 
            <Link 
              key={note.id}
              to={`/notes?note=${note.id}`}
            >
              <FontAwesomeIcon icon={faLink} />
              {note.title}
            </Link>
          )}
        </div>
        <div className={styles.radioWrapper}>
          <span className={styles.fieldLabel}>Current</span>

          <label className={styles.radio} >
            <input 
              id="active-yes" 
              type="radio" 
              name="active"
              checked={form.isCurrent}
              onChange={() => change({ isCurrent: true })}
            />
            <span>Yes</span>
          </label>

          <label className={styles.radio}>
            <input 
              id="active-no" 
              type="radio" 
              name="active" 
              checked={!form.isCurrent}
              onChange={() => change({ isCurrent: false })}
            />
            <span>No</span>
          </label>
        </div>

        {item.mediaType === "Videogame" && 
          <div className={styles.radioWrapper}>
            <span className={styles.fieldLabel}>Can be finished</span>

            <label className={styles.radio} >
              <input 
                id="finishable-yes" 
                type="radio" 
                name="finishable"
                checked={form.canBeFinished}
                onChange={() => change({ canBeFinished: true })}
              />
              <span>Yes</span>
            </label>

            <label className={styles.radio}>
              <input 
                id="finishable-no" 
                type="radio" 
                name="finishable" 
                checked={!form.canBeFinished}
                onChange={() => change({ canBeFinished: false })}
              />
              <span>No</span>
            </label>
          </div>
        }

        {item.mediaType === "Book" && 
          <div className={styles.progressWrapper}>
            <span className={styles.fieldLabel}>Progress</span>
            <ProgressBar value={bookCompletionPercentage}/>
          </div>
        }

        {item.mediaType === "Book" && 
          <div className={styles.wrapper}>
            <div>
              <label className={styles.fieldLabel} htmlFor="pages-read">Pages read</label>
              <input 
                id="pages-read"
                type="number" 
                min={0} 
                value={form.pagesRead} 
                onChange={(e) => change({ pagesRead: e.target.valueAsNumber || 0 })}
              />
            </div>

            <div>
              <label className={styles.fieldLabel} htmlFor="total-pages">Total pages</label>
              <input 
                id="total-pages"
                type="number" 
                min={0} 
                value={form.totalPages} 
                onChange={(e) => 
                change({ totalPages: e.target.valueAsNumber || 0 })}
              />
            </div>
          </div>
        }
   
        {(item.mediaType === "Videogame" && item.canBeFinished) && 
          <div className={styles.progressWrapper}>
            <span className={styles.fieldLabel}>Progress</span>
            <ProgressBar value={form.completionPercentage}/>
          </div>
        }

        <div className={styles.wrapper}>
          <div>
            <label className={styles.fieldLabel} htmlFor="genre">Genre</label>
            <select 
              id="genre" 
              value={form.genre ?? ""} 
              onChange={(e) => change({ genre: e.target.value || null })}
            >
              <option value="">None</option>

              {genres.map((genreOption) => (
                <option key={genreOption} value={genreOption}>
                  {genreOption}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={styles.fieldLabel} htmlFor="status">Status</label>
            <select 
              id="status" 
              value={form.status} 
              onChange={(e) => change({ status: e.target.value as ProgressStatus })}
            >

              <option value="Not started">Not started</option>
              <option value="Started">Started</option>

              {item.canBeFinished !== false && <option value="Finished">Finished</option>}
              {(!item.canBeFinished && item.mediaType === "Videogame") && <option value="Played enough">Played enough</option>}
            </select>
          </div>
        </div>

        <div className={styles.wrapper}>
          {(item.mediaType === "Videogame" && item.canBeFinished) && 
            <div>
              <label className={styles.fieldLabel} htmlFor="completion">Completion %</label>
                <input 
                  id="completion"
                  type="number" 
                  min={0} 
                  max={100} 
                  value={form.completionPercentage} 
                  onChange={(e) => change({ completionPercentage: e.target.valueAsNumber || 0 })}
                />
            </div>
          }
            <DateField label="Start date" value={form.startDate} onChange={(startDate) => change({ startDate })} />
            <DateField label="Finish date" value={form.finishDate} onChange={(finishDate) => change({ finishDate })} />
            <DateField label="Goal date" value={form.goalDate} onChange={(goalDate) => change({ goalDate })} />
        </div>

        <div className={styles.formButtons}>
          <Button variant="ghost" type="button" onClick={() => handleDelete(item.id)}>Delete</Button>

          <Button type="submit">Save</Button>
        </div>
      </form>
    </div>
  );
}
