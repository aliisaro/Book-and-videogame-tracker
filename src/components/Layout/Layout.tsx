import styles from "./Layout.module.css";
import { Outlet } from "react-router-dom";
import { Navigation } from "../UI/Navigation/Navigation";
import { Toast } from "../UI/Toast/Toast";
import { ConfirmDialog } from "../UI/ConfirmDialog/ConfirmDialog";
import { Tooltip } from "../UI/Tooltip/Tooltip";

export function Layout() {
  return (
    <div className={styles.layout}>
      <main>
        <Outlet />
      </main>
      <Navigation />
      <Toast />
      <ConfirmDialog />
      <Tooltip />
    </div>
  );
}