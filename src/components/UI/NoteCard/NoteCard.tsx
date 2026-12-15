import styles from "./NoteCard.module.css";

type NoteCardProps = {
  children: React.ReactNode;
  // fixed height in the list by default, grows with its content (up to the screen) when expanded
  expanded?: boolean;
}

export function NoteCard({ children, expanded = false }: NoteCardProps) {
  return (
    <div className={`${styles.note} ${expanded ? styles.expanded : ""}`}>
      <div className={styles.noteContent}>{children}</div>
    </div>
  );
}
