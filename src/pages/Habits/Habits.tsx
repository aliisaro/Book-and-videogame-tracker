import styles from "./Habits.module.css";
import { getWeekNumber } from "../../utils/utils";
import { HabitLogs } from "../../components/Habits/HabitLogs/HabitLogs";

export default function Habits() {  
  const today = new Date();

  return (
    <div className={styles.container}>
      <h3>Current week: {getWeekNumber(today)}</h3>
      <HabitLogs />
    </div>
  );
}