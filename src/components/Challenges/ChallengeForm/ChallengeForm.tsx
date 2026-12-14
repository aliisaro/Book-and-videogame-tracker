import styles from "./ChallengeForm.module.css";
import { useState } from "react";
import { Button } from "../../UI/Button/Button";
import { DateField } from "../../UI/DateField/DateField";
import { useChallengesStore, type Challenge, type ChallengeUpdate } from "../../../store/ChallengeStore";
import { showToast } from "../../UI/Toast/showToast";
import { bookGenres, gameGenres } from "../../../store/LibraryStore";
import { confirmDialog } from "../../UI/ConfirmDialog/showConfirm";

type ChallengeFormProps = {
  challenge?: Challenge;
}

export function ChallengeForm({ challenge }: ChallengeFormProps) {
  const createChallenge =  useChallengesStore((state) => state.createChallenge);
  const updateChallenge =  useChallengesStore((state) => state.updateChallenge);
  const deleteChallenge =  useChallengesStore((state) => state.deleteChallenge);

  const [changes, setChanges] = useState<ChallengeUpdate>({});
  const form = { ...challenge, ...changes };
  const change = (update: ChallengeUpdate) => setChanges((previous) => ({ ...previous, ...update }));
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (challenge) {
      updateChallenge(challenge.id, {...changes});
      showToast({ title: "Challenge updated!", type: "success" });
    } else {
      const { title, mediaType, goal, period = "none" } = changes;

      if (!title || !mediaType || !goal) {
        showToast({ title: "Please fill in title, media type and goal.", type: "warning" });
        return;
      }

      createChallenge({ ...changes, title, mediaType, goal, period });
      showToast({ title: "Challenge created", type: "success" });
    }
  };

  const handleDelete = async (id: string) => {
    const ok = await confirmDialog({title: "Delete item", message: "Are you sure you want to delete this from your library?", confirmLabel: "Delete"});
    if (!ok) return;
    deleteChallenge(id);
  };
  
  return (
    <form className={styles.challengeForm} onSubmit={handleSubmit}>

      <div className={styles.row}>
        <label className={styles.fieldLabel} htmlFor="title">Title*</label> 
        <input
          id="title"
          required
          type="text"
          value={form.title}
          onChange={(e) => change({ title: e.target.value})}
        />
      </div>

      <div className={styles.row}>
        <span id="media-type" className={styles.fieldLabel}>Media type*</span>

        <div role="radiogroup">
          <label className={styles.radio}>
            Book
            <input
              id="book"
              required
              type="radio"
              value={form.mediaType}
              checked={form.mediaType === "Book"}
              onChange={() => change({ mediaType: "Book", genre: null })}
            />
          </label>

          <label className={styles.radio}>
            Videogame
            <input
              id="videogame"
              required
              type="radio"
              value={form.mediaType}
              checked={form.mediaType === "Videogame"}
              onChange={() => change({ mediaType: "Videogame", genre: null })}
            />
          </label>
        </div>
      </div>

      <div className={styles.row}>
        <label className={styles.fieldLabel} htmlFor="goal">Goal*</label>
        <input
          id="goal"
          required
          type="number"
          min={1}
          value={form.goal ?? ""}
          onChange={(e) => change({ goal: Number(e.target.value) })}
        />
      </div>

      <div className={styles.row}>
        <label className={styles.fieldLabel} htmlFor="genre">Genre</label>
        {form.mediaType === "Book" ? (
          <select id="genre" value={form.genre ?? ""} onChange={(e) => change({ genre: e.target.value || null })}>
            <option value="">None</option>
            {bookGenres.map((genre) => 
              <option key={genre} value={genre}>{genre}</option>
            )}
          </select>
          ) : (
          <select id="genre" value={form.genre ?? ""} onChange={(e) => change({ genre: e.target.value || null })}>
            <option value="">None</option>
            {gameGenres.map((genre) => 
              <option key={genre} value={genre}>{genre}</option>
            )}
          </select>
          )
        }
      </div>

      <DateField 
        label="Start date" 
        value={form.startDate || ""} 
        onChange={(startDate) => change({ startDate })}
      />

      <DateField 
        label="End date" 
        value={form.endDate || ""} 
        onChange={(endDate) => change({ endDate })}
      />

      <div className={styles.buttons}>
        {challenge &&
          <Button type="button" variant="ghost" onClick={() => handleDelete(challenge.id)}>Delete</Button>
        }
        <Button type="submit">Save</Button>
      </div>
    </form>
  );
}
