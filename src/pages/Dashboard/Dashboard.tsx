import styles from "./Dashboard.module.css"
import { useState } from "react";
import { ActiveLibraryItem } from "../../components/ActiveLibraryItem/ActiveLibraryItem";
import { WeeklyCalendar } from "../../components/WeeklyCalendar/WeeklyCalendar";
import { getToday } from "../../utils/utils";

export function Dashboard() {
  const today = getToday();
  const [selectedDay, setSelectedDay] = useState(today);

  return (
    <div className={styles.dashboardContainer}>
      <h1>Dashboard</h1>

      <WeeklyCalendar selectedDay={selectedDay} onSelectDay={setSelectedDay} />

      <ActiveLibraryItem mediaType="Book"/>

      <ActiveLibraryItem mediaType="Videogame"/>
    </div>
  );
}
