import styles from "./Dashboard.module.css"
import { useState } from "react";
import { CurrentItems } from "../../components/CurrentItems/CurrentItems";
import { StreakCalendar } from "../../components/StreakCalendar/StreakCalendar";
import { getToday } from "../../utils/utils";

export function Dashboard() {
  const today = getToday();
  const [selectedDay, setSelectedDay] = useState(today);

  return (
    <div className={styles.dashboardContainer}>
      <h1>Dashboard</h1>

      <StreakCalendar selectedDay={selectedDay} onSelectDay={setSelectedDay} />

      <CurrentItems mediaType="Book"/>

      <CurrentItems mediaType="Videogame"/>
    </div>
  );
}
