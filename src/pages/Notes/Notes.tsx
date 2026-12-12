import styles from "./Notes.module.css"
import { useSearchParams } from "react-router-dom";
import { NoteForm } from "../../components/Notes/NoteForm/NoteForm";
import { useState } from "react";
import { Button } from "../../components/UI/Button/Button";
import { Panel } from "../../components/UI/Panel/Panel";
import { useNoteStore  } from "../../store/NoteStore";
import { Pagination } from "../../components/UI/Pagination/Pagination";
import { SearchBar } from "../../components/UI/SearchBar/SearchBar";
import { NotePreview } from "../../components/Notes//NoteForm/NotePreview";
import { useLibraryStore } from "../../store/LibraryStore";

export function Notes () {
  const notes = useNoteStore((state) => state.notes);
  const libraryItems = useLibraryStore((state) => state.libraryItems);

  // id of the note being edited, null = none
  const [isCreatingNote, setIsCreatingNote] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  // ---------- Pagination with sorting and filtering by search term----------
  const [searchParams, setSearchParams] = useSearchParams();
  const linkedNoteId = searchParams.get("note");

  const [sortOrder, setSortOrder] = useState("Newest");
  const [searchTerm, setSearchTerm] = useState("");
  const term = searchTerm.trim().toLowerCase();

  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 6;

  const matchingNotes = notes.filter((note) => {
    // if note is opened from a library item, show only that note
    if (linkedNoteId) return note.id === linkedNoteId;

    const source = libraryItems.find((item) => item.id === note.libraryItemId);
    
    return (
      note.title.toLowerCase().includes(term) || source?.title.toLowerCase().includes(term)
    );
  });

  const totalPages = Math.ceil(notes.length / itemsPerPage);
  const page = Math.min(currentPage, Math.max(totalPages, 1));
  const startIndex = (page - 1) * itemsPerPage;

  const sortedNotes = [...matchingNotes].sort((a, b) => {
    if (a.pinned && !b.pinned) {
      return -1;
    }

    if (!a.pinned && b.pinned) {
      return 1;
    }

    if (sortOrder === "Oldest") {
      return a.createdAt.localeCompare(b.createdAt)
    }
    
    return b.createdAt.localeCompare(a.createdAt) 
    }
  );

  const paginatedNotes = sortedNotes.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className={styles.notesContainer}>
      <h1>Notes</h1>

      <SearchBar
        placeholder="Type note or library item title..."
        searchTerm={searchTerm}
        onChange={(value) => { setSearchTerm(value); setCurrentPage(1); }}
        onSubmit={() => {}}
      />

      <Panel variant="frosted">
        <div className={styles.top}>
          <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}> 
            <option id="Newest" value="Newest">Newest</option>
            <option id="Oldest" value="Oldest">Oldest</option>
          </select>

          <div className={styles.buttons}>
            {linkedNoteId && 
              <Button onClick={() => setSearchParams({})}>Show all notes</Button>
            }
            <Button onClick={() => setIsCreatingNote(true)}>New note</Button>
          </div>
        </div>

        <div className={styles.noteList}>
         {isCreatingNote &&
            <NoteForm onCancel={() => setIsCreatingNote(false)} />
          }

          {paginatedNotes.map((note) => note.id === editingNoteId ? (
            <NoteForm key={note.id} note={note} onCancel={() => setEditingNoteId(null)} />
            ) : (
             <NotePreview key={note.id} note={note} onEdit={() => setEditingNoteId(note.id)}></NotePreview>
            )
          )}
        </div>

        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage}></Pagination>
      </Panel>

    </div>
  )
}
