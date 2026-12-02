import { create } from "zustand";
import { persist } from "zustand/middleware";
/*import { useNoteStore } from "./NoteStore";*/

export const MediaTypes = ["Book", "Videogame"] as const;
export type MediaType = (typeof MediaTypes)[number];

export const bookGenres = [
  "Fantasy", "Scifi", "Dystopian", "Horror", "Mystery", "Thriller", "Romance", "Historical fiction",
  "Classics", "Poetry", "Manga", "Comics", "Biography", "History", "Science",
  "Philosophy", "Theology", "Psychology", "Self-help", "Non fiction",
];

export const gameGenres = [
  "Action", "Adventure", "RPG", "JRPG", "Platformer", "Puzzle", "Strategy",
  "Simulation", "Cozy", "Horror", "Shooter", "Fighting", "Racing", "Sports",
  "Roguelike", "Metroidvania", "Visual novel", "Sandbox", "Life simulation",
];

export const ProgressStatuses = ["Not started", "Started", "Finished", "Played enough"] as const;
export type ProgressStatus = (typeof ProgressStatuses)[number];

export type LibraryItem = {
  id: string;
  externalId: string;
  coverUrl: string;
  title: string;
  creator: string;
  description: string;
  year: number | null;
  mediaType: MediaType;
  pagesRead: number;
  totalPages: number;
  completionPercentage: number;
  genre: string | null;
  status: ProgressStatus;
  canBeFinished: boolean;
  isCurrent: boolean;
  startDate: string | null;
  finishDate: string | null;
  goalDate: string | null;
};

export type NewLibraryItem = Pick<LibraryItem, "externalId" | "coverUrl" | "title" | "creator" | "description" | "year" | "mediaType">;

export type LibraryItemUpdate = Partial<Pick<LibraryItem, "pagesRead" | "totalPages" | "completionPercentage" | "genre" | "status" | "canBeFinished" | "isCurrent" | "startDate" | "finishDate" | "goalDate">>;

interface LibraryStore {
  libraryItems: LibraryItem[];
  addLibraryItem: (item: NewLibraryItem) => void;
  updateLibraryItem: (id: string, update: LibraryItemUpdate) => void;
  deleteLibraryItem: (id: string) => void;
}

export const useLibraryStore = create<LibraryStore>()(
  persist(
    (set) => ({
      libraryItems: [],

      addLibraryItem: (item) => {
        const newItem: LibraryItem = {
          ...item,
          id: crypto.randomUUID(),
          pagesRead: 0,
          totalPages: 0,
          completionPercentage: 0,
          genre: null,
          status: "Not started",
          canBeFinished: true,
          isCurrent: false,
          startDate: null,
          finishDate: null,
          goalDate: null,
        };
        set((state) => ({ libraryItems: [...state.libraryItems, newItem] }));
      },

      updateLibraryItem: (id, changes) => {
        set((state) => ({
          libraryItems: state.libraryItems.map((item) =>
            item.id === id ? { ...item, ...changes } : item,
          ),
        }));
      },

      deleteLibraryItem: (id) => {
        set((state) => ({
          libraryItems: state.libraryItems.filter((item) => item.id !== id),
        }));

        /*useNoteStore.getState().loadNotes(); // reload notes after server clears possible librayItemIds*/
      },
    }),   
    {
      name: "Library-storage",
      version: 1,
    },
  ),
);
