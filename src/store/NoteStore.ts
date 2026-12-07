import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { JSONContent } from "@tiptap/core";
import { formatDate } from "../utils/utils";

export type Note = {
  id: string;
  libraryItemId: string | null;
  title: string;
  content: JSONContent; // rich text editor
  media: string | null;
  createdAt: string;
  updatedAt: string | null;
  pinned: boolean;
};

// what is sent to create a note: title, content and type are required, the rest is optional
export type NewNote = Pick<Note, "title" | "content" | "createdAt"> & Partial<Pick<Note,| "libraryItemId" | "media" | "pinned">>;

// what is sent to edit a note: any subset of the fields
export type NoteUpdate = Partial<NewNote>;

interface NoteStore {
  notes: Note[];
  addNote: (note: NewNote) => void;
  updateNote: (id: string, update: NoteUpdate) => void;
  deleteNote: (id: string) => void;
}

export const useNoteStore = create<NoteStore>()(
  persist(
    (set) => ({
        notes: [],

        addNote: (note) => {
          const newNote: Note = {
            libraryItemId: null,
            media: null,
            pinned: false,
            ...note,
            id: crypto.randomUUID(),
            updatedAt: null,
          };
          set((state) => ({ notes: [...state.notes, newNote] }));
        },

        updateNote: (id, changes) => {
          set((state) => ({
            notes: state.notes.map((note) =>
              note.id === id ? { ...note, ...changes } : note,
            ),
          }));
        },

        deleteNote: (id) => {
          set((state) => ({
            notes: state.notes.filter((note) => note.id !== id),
          })
        )},
      }),
    { name: "Note-storage", version: 1 },
  ),
);
