import styles from "./Note.module.css";
import { useState } from "react";
import { Button } from "../../UI/Button/Button";
import { NoteCard } from "../../UI/NoteCard/NoteCard";
import { useNoteStore, type Note } from "../../../store/NoteStore";
import { NoteEditor } from "./../NoteEditor/NoteEditor"
import { useNoteEditor } from "./../NoteEditor/UseNoteEditor";
import type { JSONContent } from "@tiptap/react";
import { showToast } from "../../UI/Toast/showToast";
import { MenuBar } from "./../MenuBar/Menubar";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faCancel, faExpand, faMinimize } from "@fortawesome/free-solid-svg-icons";
import { useLibraryStore } from "../../../store/LibraryStore";
import { Modal } from "../../UI/Modal/Modal";

type NoteFormProps = {
  note?: Note;
  startExpanded?: boolean;
  onCancel: () => void;
}

export function NoteForm({ note, startExpanded = false, onCancel }: NoteFormProps) {
  const libraryItems = useLibraryStore((state) => state.libraryItems);
  const addNote = useNoteStore((state) => state.addNote);
  const updateNote = useNoteStore((state) => state.updateNote);

  const [noteTitle, setNoteTitle] = useState(note?.title ?? "");
  const [noteSource, setNoteSource] = useState(note?.libraryItemId ?? "");
  const [noteContent, setNoteContent] = useState<JSONContent | null>(note?.content ?? null);
  
  const [isExpanded, setIsExpanded] = useState(startExpanded);

  const editor = useNoteEditor({ content: note?.content, onChange: setNoteContent });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (noteTitle.trim() === "" || noteContent === null) return;

    if (note) {
      updateNote(note.id, { title: noteTitle.trim(), libraryItemId: noteSource, content: noteContent, updatedAt: new Date().toISOString() });
      showToast({ title: "Note updated", type: "success" });
    } else {
      addNote({ title: noteTitle.trim(), libraryItemId: noteSource, content: noteContent, createdAt: new Date().toISOString() });
      showToast({ title: "New note created!", type: "success" });
    }
    onCancel();
  };

  const card = (
    <NoteCard expanded={isExpanded}>
      <form className={styles.addNoteForm} onSubmit={handleSubmit}>

        <div className={styles.header}>
          <input
            required
            type="text"
            placeholder="Title..."
            value={noteTitle}
            onChange={(e) => setNoteTitle(e.target.value)}>
          </input>

          <Button type="button" variant="ghost" onClick={() => setIsExpanded((prev) => !prev)}>
            {isExpanded ? 
              <FontAwesomeIcon icon={faMinimize}/> 
            : 
              <FontAwesomeIcon icon={faExpand}/> 
            }
          </Button>
        </div>

        <div className={styles.dates}>
          <span>
            Created: {note?.createdAt.slice(0, 10)}
            {note && note.updatedAt &&
              <span> | Updated: {note?.updatedAt.slice(0, 10)}</span>
            }
          </span>
       
          <div className={styles.source}>
            <label htmlFor="note-source">Source: </label>

            <select id="note-source" value={noteSource} onChange={(e) => setNoteSource(e.target.value)}>
              <option value={0}>No source</option>
              {libraryItems.map((item) => (
                <option id={item.id} value={item.id}>{item.title}</option>
              ))}
            </select>
          </div>

        </div>

        <NoteEditor editor={editor} />

        <div className={styles.footer}>
          {editor && <MenuBar editor={editor} />}

          <div className={styles.buttons}>
            <Button type="button" variant="ghost" onClick={onCancel}><FontAwesomeIcon icon={faCancel}/></Button>
            <Button type="submit" variant="ghost"><FontAwesomeIcon icon={faCheck}/></Button>
          </div>
        </div>
      </form>
    </NoteCard>
  );
    
  return isExpanded
    ? <Modal noPanel onClose={() => setIsExpanded(false)}>{card}</Modal>
    : card;
}
