import styles from "./Navigation.module.css";
import { NavLink } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBook, faHome, faBarChart, faNoteSticky, faMedal } from "@fortawesome/free-solid-svg-icons";

export function Navigation() {

  const navItems = [
    { id: "Library", link: "/library", icon: faBook},
    { id: "Notes", link: "/notes", icon: faNoteSticky},
    { id: "Dashboard", link: "/", icon: faHome},
    { id: "Statistics", link: "/statistics", icon: faBarChart },
    { id: "Challenges", link: "/challenges", icon: faMedal }
  ]
  
  return (
    <div className={styles.nav}>
      <div className={styles.navLinks}>
        {navItems.map((item) => (
          <NavLink key={item.id} to={item.link} end aria-label={item.id} className={({ isActive }) => (isActive ? styles.activeLink : "")}>
            <FontAwesomeIcon icon={item.icon} /><span className={styles.navText}>{item.id}</span>
          </NavLink>
        ))}
      </div>
    </div>
  );
}