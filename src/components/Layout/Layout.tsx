import styles from "./Layout.module.css";
import { Outlet } from "react-router-dom";
import { Navigation } from "../Navigation/Navigation";

export function Layout() {
  return (
    <div className={styles.layout}>
      <main>
        <Outlet />
      </main>
      <Navigation />
    </div>
  );
}