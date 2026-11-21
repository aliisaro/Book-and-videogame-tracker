import styles from "./Note.module.css";

interface NoteProps {
  title: string;
  children?: React.ReactNode;
}

export function Note({ title, children }: NoteProps) {
  return (
    <div className={styles.note}>
      <span className={styles.title}>{title}</span>
      <div className={styles.noteContent}>{children}</div>
      <div className={styles.margin}></div>
    </div>
  );
}
