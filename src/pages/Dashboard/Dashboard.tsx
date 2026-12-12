import styles from "./Dashboard.module.css"
import { useState } from "react";
import { ActiveItems } from "../../components/ActiveItems/ActiveItems";
import { StreakCalendar } from "../../components/StreakCalendar/StreakCalendar";
import { getToday } from "../../utils/utils";

export function Dashboard() {
  const today = getToday();
  const [selectedDay, setSelectedDay] = useState(today);

  return (
    <div className={styles.dashboardContainer}>
      <h1>Dashboard</h1>

      <StreakCalendar selectedDay={selectedDay} onSelectDay={setSelectedDay} />

      <div className={styles.activeItemsRow}>
        <ActiveItems mediaType="Book"/>
        <ActiveItems mediaType="Videogame"/>
      </div>
    </div>
  );
}
