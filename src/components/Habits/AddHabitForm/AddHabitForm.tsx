import styles from "./AddHabitForm.module.css";
import { useState } from "react";
import { Button } from "../../UI/Button/Button";
import { NEEDS, type NeedName, type Frequency } from "../../../game/constants";
import { useHabitStore } from "../../../store/HabitStore";
import { showToast } from "../../UI/Toast/Toast";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faAdd, faCancel } from "@fortawesome/free-solid-svg-icons";

export function AddHabitForm({ frequency, onCancel }: { frequency: Frequency; onCancel: () => void }) {
  const addHabit = useHabitStore((state) => state.addHabit);
  const [title, setTitle] = useState("");
  const [need, setNeed] = useState<NeedName | "">(""); 

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();

    if (title.trim() === "" || need === "") return;

    try {
      addHabit(title, need, frequency)
      showToast({ title: "Habit added successfully!", type: "success"})
    } catch {
      showToast({ title: "Failed to add habit...", type: "error"})
    }

    setTitle("");
    setNeed("");
  };

  return (
    <form onSubmit={handleAddHabit} className={styles.addHabitForm}>
      <select required value={need} onChange={(e) => setNeed(e.target.value as NeedName)}>
        <option value="" disabled>Need</option>
        {NEEDS.map((item) => (
          <option key={item} value={item}>{item}</option>
        ))}
      </select>

      <input required type="text" placeholder="Type habit title..." value={title} onChange={(e) => setTitle(e.target.value)}></input>

      <Button variant="ghost"><FontAwesomeIcon icon={faAdd}/></Button>

      {/* preventDefault so this click doesn't also submit the form */}
      <Button variant="ghost" onClick={(e) => { e.preventDefault(); onCancel(); }}><FontAwesomeIcon icon={faCancel}/></Button>
    </form>
  );
}
