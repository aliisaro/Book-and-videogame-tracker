import styles from "./HabitForm.module.css";
import { useState } from "react";
import { Button } from "../../UI/Button/Button";
import { NEEDS, type NeedName, type Frequency } from "../../../game/constants";
import { useHabitStore, type Habit } from "../../../store/HabitStore";
import { showToast } from "../../UI/Toast/Toast";
import { getToday } from "../../../utils/utils";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAdd, faCancel, faCheck } from "@fortawesome/free-solid-svg-icons";

// Adds a new habit, or edits an existing one when a habit is given
export function HabitForm({ frequency, habit, onCancel }: { frequency: Frequency; habit?: Habit; onCancel: () => void }) {
  const addHabit = useHabitStore((state) => state.addHabit);
  const updateHabit = useHabitStore((state) => state.updateHabit);

  // when editing, the fields start with the habit's current values
  const [title, setTitle] = useState(habit?.title ?? "");
  const [need, setNeed] = useState<NeedName | "">(habit?.need ?? "");
  const [createdAt, setCreatedAt] = useState(habit?.createdAt ?? getToday());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (title.trim() === "" || need === "") return;

    try {
      if (habit) {
        updateHabit(habit.id, title, need, createdAt);
        showToast({ title: "Habit updated successfully!", type: "success"})
      } else {
        addHabit(title, need, frequency, createdAt);
        showToast({ title: "Habit added successfully!", type: "success"})
      }
    } catch {
      showToast({ title: "Failed to save habit...", type: "error"})
    }

    if (habit) {
      onCancel(); // closes the form after editing
    } else {
      setTitle("");
      setNeed("");
      setCreatedAt(getToday());
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.habitForm}>
      <select required value={need} onChange={(e) => setNeed(e.target.value as NeedName)}>
        <option value="" disabled>Need</option>
        {NEEDS.map((item) => (
          <option key={item} value={item}>{item}</option>
        ))}
      </select>

      <input required type="text" placeholder="Type habit title..." value={title} onChange={(e) => setTitle(e.target.value)}></input>

      {/* the day the habit starts counting from (max = today, so it can't be in the future) */}
      <input required type="date" max={getToday()} value={createdAt} onChange={(e) => setCreatedAt(e.target.value)}></input>

      <Button variant="ghost"><FontAwesomeIcon icon={habit ? faCheck : faAdd}/></Button>

      {/* preventDefault so this click doesn't also submit the form */}
      <Button variant="ghost" onClick={(e) => { e.preventDefault(); onCancel(); }}><FontAwesomeIcon icon={faCancel}/></Button>
    </form>
  );
}
