import styles from "./RadarChart.module.css";
import { useHabitStore } from "../../../store/HabitStore";
import { NEEDS } from "../../../game/constants";
import { formatDate, getCurrentWeekDays, getToday } from "../../../utils/utils";

export function RadarChart() {
  const habits = useHabitStore((state) => state.habits);
  const completions = useHabitStore((state) => state.completions);

  // the 7 days of this week as "YYYY-MM-DD" strings
  const thisWeek = getCurrentWeekDays().map((day) => formatDate(day));

  // completion rate of habits (0 to 1) per need, in the same order as NEEDS
  const ratios = NEEDS.map((need) => {
    const habitsOfNeed = habits.filter((habit) => habit.need === need);

    let maxCompletionAmount = 0;
    let done = 0;

    for (const habit of habitsOfNeed) {
      if (habit.frequency === "Daily") {
        // only count the days since the habit was created (habits without a creation date count from Monday)
        const startDay = habit.createdAt;
        const daysSinceCreated = thisWeek.filter((day) => day >= startDay && day <= getToday()).length;
        maxCompletionAmount += daysSinceCreated;
      } else {
        maxCompletionAmount += 1;
      }
      
      done += completions.filter((completion) => completion.habitId === habit.id && thisWeek.includes(completion.date)).length;
    }

    // a need with no habits would divide by 0, so give it 0
    if (maxCompletionAmount === 0) return 0;

    return done / maxCompletionAmount;
  });

  const fullPoints = [
    { x: 50, y: 0 },
    { x: 89, y: 19 },
    { x: 99, y: 61 },
    { x: 72, y: 95 },
    { x: 28, y: 95 },
    { x: 1, y: 61 },
    { x: 11, y: 19 },
  ];
  
  const points = fullPoints.map((point, index) => {
    const d = ratios[index]; // distance from center 
    const x = 50 + (point.x - 50) * d;
    const y = 50 + (point.y - 50) * d;
    return `${x}% ${y}%`;
  });

  const polygon = `polygon(${points.join(", ")})`;

  return (
    <div className={styles.chart}>
      <div className={styles.background} />
      <div 
        className={styles.data} 
        style={{ clipPath: polygon }}
      />

      {NEEDS.map((need, index) => {
        // same formula as before, but with 1.15 so the label sits just outside the edge
        const x = 50 + (fullPoints[index].x - 50) * 1.15;
        const y = 50 + (fullPoints[index].y - 50) * 1.15;

        return (
          <span
            key={need}
            className={styles.label}
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            {need}
          </span>
        );
      })}
    </div>
  );
}
