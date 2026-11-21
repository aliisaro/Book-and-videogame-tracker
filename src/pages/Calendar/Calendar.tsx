import styles from "./Calendar.module.css"
import { useState } from "react";
import { MonthlyCalendar } from "../../components/MonthlyCalendar/MonthlyCalendar";
import { MonthlyProgress } from "../../components/MonthlyProgress/MonthlyProgress";

export default function Calendar() {
  // the month lives here so the calendar and the progress panel always show the same one
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  function changeMonth(change: number) {
    const newDate = new Date(year, month + change, 1);
    setYear(newDate.getFullYear());
    setMonth(newDate.getMonth());
  }

  return (
    <div className={styles.calendarContainer}>
      <MonthlyCalendar year={year} month={month} onChangeMonth={changeMonth} />
      <MonthlyProgress year={year} month={month} />
    </div>
  );
}
