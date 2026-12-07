import styles from "./NoteCard.module.css";

export function NoteCard({ children } : { children: React.ReactNode }) {
  return (
    <div className={styles.note}>
      <div className={styles.noteContent}>{children}</div>
    </div>
  );
}
