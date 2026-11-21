import styles from "./Navigation.module.css";
import { NavLink } from "react-router-dom";
import { Panel } from "../UI/Panel/Panel";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCalendar, faGamepad, faHome, faList, faPerson, faShop } from "@fortawesome/free-solid-svg-icons";

export function Navigation() {
  const navItems = [
    { id: "Game", link: "/", icon: faGamepad},
    { id: "Habits", link: "/habits", icon: faList},
    { id: "Calendar", link: "/calendar", icon: faCalendar},
    { id: "Profile", link: "/profile", icon: faPerson},
  ]
  
  return (
    <nav>
      <Panel variant="glass">
        <div className={styles.navLinks}>
          {navItems.map((item) => (
            <NavLink key={item.id} to={item.link} end className={({ isActive }) => (isActive ? styles.activeLink : "")}>
              <FontAwesomeIcon icon={item.icon} />
            </NavLink>
          ))}
        </div>
      </Panel>
    </nav>
  );
}