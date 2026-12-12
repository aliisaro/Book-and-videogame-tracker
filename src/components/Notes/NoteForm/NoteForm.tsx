import styles from "./Note.module.css";
import { useState } from "react";
import { Button } from "../../UI/Button/Button";
import { NoteCard } from "../../UI/NoteCard/NoteCard";
import { useNoteStore, type Note } from "../../../store/NoteStore";
import { formatDate } from "../../../utils/utils";
import { NoteEditor } from "./../NoteEditor/NoteEditor"
import { useNoteEditor } from "./../NoteEditor/UseNoteEditor";
import type { JSONContent } from "@tiptap/react";
import { showToast } from "../../UI/Toast/showToast";
import { confirmDialog } from "../../UI/ConfirmDialog/showConfirm";
import { MenuBar } from "./../MenuBar/Menubar";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faTrash, faCancel } from "@fortawesome/free-solid-svg-icons";
import { useLibraryStore } from "../../../store/LibraryStore";

type NoteFormProps = {
  note?: Note;
  onCancel: () => void;
}

export function NoteForm({ note, onCancel }: NoteFormProps) {
  const libraryItems = useLibraryStore((state) => state.libraryItems);
  const addNote = useNoteStore((state) => state.addNote);
  const updateNote = useNoteStore((state) => state.updateNote);
  const deleteNote = useNoteStore((state) => state.deleteNote);

  const [noteTitle, setNoteTitle] = useState(note?.title ?? "");
  const [noteSource, setNoteSource] = useState(note?.libraryItemId ?? "");
  const [noteContent, setNoteContent] = useState<JSONContent | null>(note?.content ?? null);

  const editor = useNoteEditor({ content: note?.content, onChange: setNoteContent });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (noteTitle.trim() === "" || noteContent === null) return;

    if (note) {
      updateNote(note.id, { title: noteTitle.trim(), libraryItemId: noteSource, content: noteContent });
      showToast({ title: "Note updated", type: "success" });
    } else {
      addNote({ title: noteTitle.trim(), libraryItemId: noteSource, content: noteContent, createdAt: formatDate(new Date()) });
      showToast({ title: "New note created!", type: "success" });
    }
    onCancel();
  };

  const handleDeleteNote = async (noteId: string) => {
		const ok = await confirmDialog({title: "Delete note", message: "Are you sure you want to delete this note?", confirmLabel: "Delete"});
		if (!ok) return;
		deleteNote(noteId);
		showToast({ title: "Note deleted", type: "success" });
  };

  return (
    <NoteCard>
      <form className={styles.addNoteForm} onSubmit={handleSubmit}>

        <div className={styles.header}>
          <input 
            required 
            type="text" 
            placeholder="Title..." 
            value={noteTitle} 
            onChange={(e) => setNoteTitle(e.target.value)}>
          </input>

          <span className={styles.date}>Date: {note?.createdAt}</span>
        </div>

        <div className={styles.source}>
          <label htmlFor="note-source">Source:</label>

          <select id="note-source" value={noteSource} onChange={(e) => setNoteSource(e.target.value)}>
            <option value={0}>No source</option>
            {libraryItems.map((item) => (
              <option id={item.id} value={item.id} >{item.title}</option>
            ))}
          </select>
        </div>

        <NoteEditor editor={editor} />

        <div className={styles.footer}>
          {editor && <MenuBar editor={editor} />}

          <div className={styles.buttons}>
            {note && (
              <Button type="button" variant="ghost" onClick={() => handleDeleteNote(note.id)}><FontAwesomeIcon icon={faTrash}/></Button>
            )}
            <Button type="button" variant="ghost" onClick={onCancel}><FontAwesomeIcon icon={faCancel}/></Button>
            <Button type="submit" variant="ghost"><FontAwesomeIcon icon={faCheck}/></Button>
          </div>
        </div>
      </form>
    </NoteCard>
  );
}
