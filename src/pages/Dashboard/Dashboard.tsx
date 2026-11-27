import styles from "./Dashboard.module.css"
import { Panel } from "../../components/UI/Panel/Panel";
import { ActiveLibraryItem } from "../../components/Library/ActiveLibraryItem/ActiveLibraryItem";
import { LibraryStatistics } from "../../components/Library/LibraryStatistics/LibraryStatistics";

export function Dashboard() {

  return (
    <div className={styles.dashboardContainer}>
      <Panel variant="glass">
        <h2>Dashboard</h2>
        <LibraryStatistics></LibraryStatistics>
      </Panel>

      <Panel>
        <h3>Currently reading</h3>

        <div className={styles.activeItem}>
          <ActiveLibraryItem mediaType="Book"/>
        </div>

        <h3>Currently playing</h3>

        <div className={styles.activeItem}>
          <ActiveLibraryItem mediaType="Videogame"/>
        </div>
      </Panel>
    </div>
  );
}
