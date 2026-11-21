import styles from "./MonthlyCalendar.module.css";
import { useHabitStore, type Habit } from "../../store/HabitStore";
import { formatDate, getToday, getMonday, getWeekNumber, findCompletionOnDay } from "../../utils/utils";
import { Fragment } from "react";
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

function getCompletionsText(habits: Habit[]): string | undefined {
  const groups = FREQUENCY_GROUPS
    .map(({ label, frequency }) => {
      const lines = habits.filter((habit) => habit.frequency === frequency).map((habit) => `• ${habit.title}`);
      return lines.length > 0 ? [label, ...lines].join("\n") : "";
    })
    .filter((group) => group !== "");

  return groups.length > 0 ? groups.join("\n\n") : undefined;
}

type MonthlyCalendarProps = {
  year: number;
  month: number; // 0 = January
  onChangeMonth: (change: number) => void; // -1 = previous month, 1 = next month
};

export function MonthlyCalendar({ year: viewYear, month: viewMonth, onChangeMonth }: MonthlyCalendarProps) {
  const habits = useHabitStore((state) => state.habits);
  const completions = useHabitStore((state) => state.completions);

  const today = new Date();

  const daysInMonth = (isLeapYear(viewYear) ? DAYS_LEAP : DAYS)[viewMonth];
  const emptyCells = getStartDayOfMonth(viewYear, viewMonth);

  function getCompletedHabits(date: string) {
    return completions
      .filter((completion) => completion.date === date)
      .map((completion) => habits.find((habit) => habit.id === completion.habitId))
      .filter((habit) => habit !== undefined);
  }

  const dailyHabits = habits.filter((habit) => habit.frequency === "Daily");
  const weeklyHabits = habits.filter((habit) => habit.frequency === "Weekly");

  function renderWeeklyProgress(day: Date) {
    // nothing to show without weekly habits, or for weeks that haven't started yet
    const monday = formatDate(getMonday(day));
    if (weeklyHabits.length === 0 || monday > getToday()) return <div />;

    const isDoneThisWeek = (habit: Habit) => findCompletionOnDay(habit, formatDate(day), completions) !== undefined;
    const doneHabits = weeklyHabits.filter(isDoneThisWeek);
    const notDoneHabits = weeklyHabits.filter((habit) => !isDoneThisWeek(habit));

    const tooltipParts = [];
    if (doneHabits.length > 0) tooltipParts.push(["Done", ...doneHabits.map((habit) => `• ${habit.title}`)].join("\n"));
    if (notDoneHabits.length > 0) tooltipParts.push(["Not done", ...notDoneHabits.map((habit) => `• ${habit.title}`)].join("\n"));

    return (
      <div className={styles.weekProgress} data-tooltip={tooltipParts.join("\n\n")}>
        {doneHabits.length}/{weeklyHabits.length}
      </div>
    );
  }

  function isToday(a: Date, b: Date) {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  return (
    <Panel variant="glass">
      <header className={styles.header}>
        <Button onClick={() => onChangeMonth(-1)}>Prev</Button>
        <h2>{MONTHS[viewMonth]} {viewYear}</h2>
        <Button onClick={() => onChangeMonth(1)}>Next</Button>
      </header>

      <div className={styles.calendaryBody}>
        <div className={styles.columnLabel}>Week</div>

        {DAYS_OF_THE_WEEK.map((d) => (
          <div key={d} className={styles.weekDay}>
            {d}
          </div>
        ))}

        <div className={styles.columnLabel}>Weekly habits</div>

        {/* If the month doesn't start on a Monday, the first row's week number goes before the empty cells */}
        {emptyCells > 0 && (
          <div className={styles.weekNumber}>{getWeekNumber(new Date(viewYear, viewMonth, 1))}</div>
        )}

        {/* Empty cells so day 1 lands on the right weekday */}
        {Array.from({ length: emptyCells }, (_, i) => (
          <div key={`empty-${i}`} />
        ))}

        {Array.from({ length: daysInMonth }, (_, i) => {
          const dayNumber = i + 1;
          const cellDate = new Date(viewYear, viewMonth, dayNumber);
          const column = (emptyCells + i) % 7; // 0 = Monday, 6 = Sunday
          const isMonday = column === 0;
          const isRowEnd = column === 6 || dayNumber === daysInMonth;
          const cellDateString = formatDate(cellDate);
          const isPast = cellDate <= today;

          const completedHabits = getCompletedHabits(cellDateString);

          const dailyCompletionCount = completedHabits.filter((habit) => habit.frequency === "Daily").length;
          const percentage = dailyHabits.length === 0 ? 0 : Math.round((dailyCompletionCount / dailyHabits.length) * 100); // decides the colour

          return (
            <Fragment key={dayNumber}>
              {isMonday && <div className={styles.weekNumber}>{getWeekNumber(cellDate)}</div>}

              <div
                className={`${styles.day} ${isToday(cellDate, today) ? styles.currentDate : ""}`}
                data-tooltip={getCompletionsText(completedHabits)}
              >
                {dayNumber}
                <span className={`${styles.completionPercentage} ${getPercentageClass(percentage)}`}>
                  {completedHabits.length > 0 ? `${dailyCompletionCount} / ${dailyHabits.length}` : isPast ? <FontAwesomeIcon icon={faClose} />: ""}
                </span>
              </div>

              {isRowEnd && (
                <>
                  {/* if the month ends mid-week, fill the rest of the row so the progress stays in the last column */}
                  {Array.from({ length: 6 - column }, (_, k) => <div key={k} />)}
                  {renderWeeklyProgress(cellDate)}
                </>
              )}
            </Fragment>
          );
        })}
      </div>
    </Panel>
  );
}
