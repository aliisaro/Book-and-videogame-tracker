import styles from "./Needs.module.css";
import { ProgressBar } from "../../UI/ProgressBar/ProgressBar";
import { useHabitStore } from "../../../store/HabitStore";
import { useUserStore } from "../../../store/UserStore";
import { getValueOfNeed, getUnspentCompletions } from "../../../utils/utils";
import { NEEDS } from "../../../game/constants";

export function Needs() {
  const habits = useHabitStore((state) => state.habits);
  const completedHabits = useHabitStore((state) => state.completions);
  const needValues = useUserStore((state) => state.needs);

  return (
    <div className={styles.needContainer}>
      {NEEDS.map((need) => {
        const charges = getUnspentCompletions(need, habits, completedHabits).length;

        return (
          <div key={need} className={`${styles.needItem} ${need}`}>
            {charges > 0 ? (
              <span className={styles.star}>★</span>
              ) : (
              <span className={styles.emptyStar}>★</span>
              )
            }
            <span>{need}</span>
            <ProgressBar value={getValueOfNeed(need, needValues[need], habits, completedHabits)} />
          </div>
        );
      })}
    </div>
  );
}
