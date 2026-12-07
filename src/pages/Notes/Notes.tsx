import styles from "./Notes.module.css"
import { NoteForm } from "../../components/Notes/NoteForm";
import { useState } from "react";
import { Button } from "../../components/UI/Button/Button";
import { Panel } from "../../components/UI/Panel/Panel";
import { useNoteStore } from "../../store/NoteStore";
import { Pagination } from "../../components/UI/Pagination/Pagination";
import { NotePreview } from "../../components/Notes/NotePreview";

export function Notes () {
  const notes = useNoteStore((state) => state.notes);

  // id of the note being edited, null = none
  const [isCreatingNote, setIsCreatingNote] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  // ---------- Pagination ----------
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 1;
  const totalPages = Math.ceil(notes.length / itemsPerPage);
  const page = Math.min(currentPage, Math.max(totalPages, 1));
  const startIndex = (page - 1) * itemsPerPage;
  const paginatedNotes = notes.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className={styles.notesContainer}>
      <h1>Notes</h1>

      <Panel>
        <div className={styles.top}>
          <Button onClick={() => setIsCreatingNote(true)}>New note</Button>
        </div>

        <div className={styles.noteList}>
         {isCreatingNote &&
            <NoteForm onCancel={() => setIsCreatingNote(false)} />
          }

          {paginatedNotes.map((note) => note.id === editingNoteId ? (
            <NoteForm key={note.id} note={note} onCancel={() => setEditingNoteId(null)} />
            ) : (
             <NotePreview note={note} onEdit={() => setEditingNoteId(note.id)}></NotePreview>
            )
          )}
        </div>

        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage}></Pagination>
      </Panel>

    </div>
  )
}
