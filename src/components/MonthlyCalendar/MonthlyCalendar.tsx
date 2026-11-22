import styles from "./MonthlyCalendar.module.css";
import { useHabitStore, type Habit } from "../../store/HabitStore";
import { formatDate, getToday, getMonday, getWeekNumber, findCompletionOnDay } from "../../utils/utils";
import { Button } from "../UI/Button/Button";
import { Panel } from "../UI/Panel/Panel";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClose } from "@fortawesome/free-solid-svg-icons";

const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const DAYS_LEAP = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const DAYS_OF_THE_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = ["Jan", "Feb", "Mar","Apr","May", "Jun","Jul", "Aug","Sep", "Oct","Nov","Dec"];

function isLeapYear(year: number) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function getStartDayOfMonth(year: number, month: number) {
  return (new Date(year, month, 1).getDay() + 6) % 7;
}

// the red / yellow / green text colour used for the completion numbers
function getPercentageClass(percentage: number) {
  return percentage <= 30 ? styles.low : percentage <= 60 ? styles.medium : styles.high;
}

const FREQUENCY_GROUPS = [
  { label: "Daily", frequency: "Daily" },
  { label: "Weekly", frequency: "Weekly" },
  { label: "Extra", frequency: "NotSpecified" },
];

type MonthlyCalendarProps = {
  year: number;
  month: number; // 0 = January
  onChangeMonth: (change: number) => void; // -1 = previous month, 1 = next month
};

export function MonthlyCalendar({ year: viewYear, month: viewMonth, onChangeMonth }: MonthlyCalendarProps) {
  const habits = useHabitStore((state) => state.habits);
  const completions = useHabitStore((state) => state.completions);

  const daysInMonth = (isLeapYear(viewYear) ? DAYS_LEAP : DAYS)[viewMonth];
  const emptyCells = getStartDayOfMonth(viewYear, viewMonth);

  const dailyHabits = habits.filter((habit) => habit.frequency === "Daily");
  const allWeeklyHabits = habits.filter((habit) => habit.frequency === "Weekly");

  // all the cells of the month in order: empty cells (null) until day 1, then every day
  const cells: (Date | null)[] = Array(emptyCells).fill(null);
  for (let dayNumber = 1; dayNumber <= daysInMonth; dayNumber++) {
    cells.push(new Date(viewYear, viewMonth, dayNumber));
  }

  // cut the cells into weeks of 7
  const weeks: (Date | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  return (
    <Panel variant="glass">
      <header className={styles.header}>
        <Button onClick={() => onChangeMonth(-1)}>Prev</Button>
        <h2>{MONTHS[viewMonth]} {viewYear}</h2>
        <Button onClick={() => onChangeMonth(1)}>Next</Button>
      </header>

      <div className={styles.calendaryBody}>
        <div className={styles.row}>
          <div className={styles.columnLabel}>Week</div>

          {DAYS_OF_THE_WEEK.map((d) => (
            <div key={d} className={styles.weekDay}>
              {d}
            </div>
          ))}

          <div className={styles.columnLabel}>Weekly habits</div>
        </div>

        {weeks.map((week) => {
          const firstDay = week.find((day) => day !== null)!; // every week has at least one real day

          const monday = getMonday(firstDay);
          const sunday = new Date(monday);
          sunday.setDate(monday.getDate() + 6);

          // only weekly habits that were created by the end of this week count
          const weeklyHabits = allWeeklyHabits.filter((habit) => habit.createdAt <= formatDate(sunday));

          // for weekly habits, any day of the week works to check if it was done
          const isDoneThisWeek = (habit: Habit) => findCompletionOnDay(habit, formatDate(firstDay), completions) !== undefined;
          const doneHabits = weeklyHabits.filter(isDoneThisWeek);
          const notDoneHabits = weeklyHabits.filter((habit) => !isDoneThisWeek(habit));

          const weekklyHabitTooltip = [];
          if (doneHabits.length > 0) weekklyHabitTooltip.push(["Done", ...doneHabits.map((habit) => `• ${habit.title}`)].join("\n"));
          if (notDoneHabits.length > 0) weekklyHabitTooltip.push(["Not done", ...notDoneHabits.map((habit) => `• ${habit.title}`)].join("\n"));

          return (
            <div key={formatDate(firstDay)} className={styles.row}>
              <div className={styles.weekNumber}>{getWeekNumber(firstDay)}</div>

              {week.map((day, index) => {
                if (!day) return <div key={index} />;

                const dateString = formatDate(day);

                // the habits that were completed on this day
                const completedHabits = completions
                  .filter((completion) => completion.date === dateString)
                  .map((completion) => habits.find((habit) => habit.id === completion.habitId))
                  .filter((habit) => habit !== undefined);

                // tooltip text: the completed habits, grouped by frequency (Daily, Weekly, Extra)
                const completionsByDayTooltip = [];
                for (const { label, frequency } of FREQUENCY_GROUPS) {
                  const titles = completedHabits.filter((habit) => habit.frequency === frequency).map((habit) => `• ${habit.title}`);
                  if (titles.length > 0) completionsByDayTooltip.push([label, ...titles].join("\n"));
                }

                // only daily habits that already existed on this day count
                const dailyHabitsThatDay = dailyHabits.filter((habit) => habit.createdAt <= dateString);
                const hasDailyHabits = dailyHabitsThatDay.length > 0;

                const dailyDone = completedHabits.filter((habit) => habit.frequency === "Daily").length;
                const percentage = hasDailyHabits ? Math.round((dailyDone / dailyHabitsThatDay.length) * 100) : 0; // decides the colour

                return (
                  <div
                    key={dateString}
                    className={`${styles.day} ${dateString === getToday() ? styles.currentDate : ""}`}
                    data-tooltip={completionsByDayTooltip.join("\n\n")}
                  >
                    {day.getDate()}
                    <span className={`${styles.completionPercentage} ${getPercentageClass(percentage)}`}>
                      {hasDailyHabits && dailyDone > 0 && `${dailyDone} / ${dailyHabitsThatDay.length}`}
                      {hasDailyHabits && dailyDone === 0 && dateString <= getToday() && <FontAwesomeIcon icon={faClose} />}
                    </span>
                  </div>
                );
              })}

              {/* nothing to show without weekly habits, or for weeks that haven't started yet */}
              {weeklyHabits.length > 0 && formatDate(monday) <= getToday() && (
                <div className={styles.weekProgress} data-tooltip={weekklyHabitTooltip.join("\n\n")}>
                  {doneHabits.length}/{weeklyHabits.length}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
