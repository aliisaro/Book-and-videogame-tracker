import styles from "./Note.module.css";
import { Button } from "../../UI/Button/Button";
import { NoteCard } from "../../UI/NoteCard/NoteCard";
import { NoteEditor } from "./../NoteEditor/NoteEditor";
import { useNoteEditor } from "./../NoteEditor/UseNoteEditor";
import { useNoteStore, type Note } from "../../../store/NoteStore";
import { useLibraryStore } from "../../../store/LibraryStore";
import { showToast } from "../../UI/Toast/showToast";
import { confirmDialog } from "../../UI/ConfirmDialog/showConfirm";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash, faEdit, faThumbTack, faExpand, faMinimize } from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";
import { Modal } from "../../UI/Modal/Modal";

type NotePreviewProps = {
  note: Note;
  onEdit: (wasExpanded: boolean) => void;
}

export function NotePreview({ note, onEdit }: NotePreviewProps) {
  const libraryItems = useLibraryStore((state) => state.libraryItems);
  const linkSource = libraryItems.find((item) => item.id === note.libraryItemId);
  const updateNote = useNoteStore((state) => state.updateNote);
  const deleteNote = useNoteStore((state) => state.deleteNote);
  const editor = useNoteEditor({ content: note.content, editable: false });

  const [isExpanded, setIsExpanded] = useState(false);

  const handleDeleteNote = async (noteId: string) => {
    const ok = await confirmDialog({ title: "Delete note", message: "Are you sure you want to delete this note?", confirmLabel: "Delete" });
    if (!ok) return;
    deleteNote(noteId);
    showToast({ title: "Note deleted", type: "success" });
  };

  const card = (
    <NoteCard expanded={isExpanded}>
      <div className={styles.notePreview}>

        <div className={styles.header}>
          <h2 className={styles.title}>{note.title}</h2>
          <Button
            type="button"
            variant="ghost"
            active={note.pinned}
            onClick={() => updateNote(note.id, { pinned: !note.pinned })}
            >
            <FontAwesomeIcon icon={faThumbTack}/>
          </Button>

          <Button type="button" variant="ghost" onClick={() => setIsExpanded((prev) => !prev)}>
            {isExpanded ? 
              <FontAwesomeIcon icon={faMinimize} /> 
            : 
              <FontAwesomeIcon icon={faExpand} /> 
            }
          </Button>
        </div>

        <div className={styles.dates}>
          <span>
            Created: {note?.createdAt.slice(0, 10)}
            {note.updatedAt &&
              <span> | Updated: {note?.updatedAt.slice(0, 10)}</span>
            }
          </span>

          {linkSource &&
            <span className={styles.source}>Source: {linkSource.title}</span>
          }
        </div>

        <NoteEditor editor={editor} />

        <div className={styles.buttons}>
          <Button type="button" variant="ghost" onClick={() => handleDeleteNote(note.id)}><FontAwesomeIcon icon={faTrash}/></Button>
          <Button type="button" variant="ghost" onClick={() => onEdit(isExpanded)}><FontAwesomeIcon icon={faEdit}/></Button>
        </div>
      </div>
    </NoteCard>
  );

  return isExpanded
    ? <Modal noPanel onClose={() => setIsExpanded(false)}>{card}</Modal>
    : card;
}
