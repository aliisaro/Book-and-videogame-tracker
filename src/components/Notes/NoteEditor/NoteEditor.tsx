import styles from "./NoteEditor.module.css";
import { EditorContent } from "@tiptap/react";
import type { Editor } from "@tiptap/react";

export function NoteEditor({ editor }: { editor: Editor | null }) {
  return (
    <div>
      <EditorContent editor={editor} className={styles.content} />
    </div>
  );
}
