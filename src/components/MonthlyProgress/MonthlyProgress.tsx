import styles from "./MonthlyProgress.module.css"
import { useHabitStore } from "../../store/HabitStore";
import { Panel } from "../UI/Panel/Panel";
import { ProgressWheel } from "../UI/ProgressWheel/ProgressWheel";
import { formatDate } from "../../utils/utils";

type MonthlyProgressProps = {
  year: number;
  month: number;
};

export function MonthlyProgress({ year, month }: MonthlyProgressProps) {
  const habits = useHabitStore((state) => state.habits);
  const completions = useHabitStore((state) => state.completions);

  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const monthStart = formatDate(new Date(year, month, 1)).slice(0, 7); // "YYYY-MM"

  const dailyHabits = habits.filter((habit) => habit.frequency === "Daily");
  const weeklyHabits = habits.filter((habit) => habit.frequency === "Weekly");
  const extraHabits = habits.filter((habit) => habit.frequency === "NoFrequency");

  const dailyHabitsCompletedThisMonth = 
    completions.filter((completion) => completion.date.startsWith(monthStart) 
    && dailyHabits.some((habit) => habit.id === completion.habitId)).length;

  const weeklyHabitsCompletedThisMonth = 
    completions.filter((completion) => completion.date.startsWith(monthStart) 
    && weeklyHabits.some((habit) => habit.id === completion.habitId)).length;

  const extraHabitsCompletedThisMonth = 
    completions.filter((completion) => completion.date.startsWith(monthStart) 
    && extraHabits.some((habit) => habit.id === completion.habitId)).length;

  const totalHabitCountThisMonth = dailyHabits.length * 30 +  weeklyHabits.length * 30;
  const totalHabitCompletionsThisMonth = dailyHabitsCompletedThisMonth + weeklyHabitsCompletedThisMonth;
  const completionPercentage = ((totalHabitCompletionsThisMonth / totalHabitCountThisMonth) * 100).toFixed(0)

  return (
    <Panel className={styles.monthlyProgressContainer}>
      <h3>Monthly progress</h3>
      <div className={styles.wrapper}>
        <div className={styles.topRow}>
          <div>
            <p>Daily habit completions: {dailyHabitsCompletedThisMonth}</p>
            <p>Weekly habit completions: {weeklyHabitsCompletedThisMonth}</p>
            <p>Total: {totalHabitCompletionsThisMonth}</p>
          </div>
          <ProgressWheel value={completionPercentage} />
        </div>

        <div>
          Extra habits completions: {extraHabitsCompletedThisMonth}
        </div>
      </div>
    </Panel>
  );
}
