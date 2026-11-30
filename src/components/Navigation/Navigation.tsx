import styles from "./Navigation.module.css";
import { NavLink } from "react-router-dom";
import { Panel } from "../UI/Panel/Panel";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBook, faHome } from "@fortawesome/free-solid-svg-icons";

export function Navigation() {
  const navItems = [
    { id: "Library", link: "/Library", icon: faBook},
    { id: "Dashboard", link: "/", icon: faHome},
  ]
  
  return (
    <div className={styles.nav}>
      <Panel variant="glass">
        <div className={styles.navLinks}>
          {navItems.map((item) => (
            <NavLink key={item.id} to={item.link} end className={({ isActive }) => (isActive ? styles.activeLink : "")}>
              <FontAwesomeIcon icon={item.icon} />
            </NavLink>
          ))}
        </div>
      </Panel>
    </div>
  );
}