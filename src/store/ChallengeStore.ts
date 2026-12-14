import { create } from "zustand";
import { persist } from "zustand/middleware";
import { type MediaType } from "./LibraryStore";

export type Challenge = {
  id: string;
  title: string;
  mediaType: MediaType;
  startDate: string | null;
  endDate: string | null;
  genre: string | null;
  goal: number;
  period: "none" | "monthly";
  completionDates: string[];
}

export type NewChallenge = Pick<Challenge, "title" | "mediaType" | "goal" | "period">  & Partial<Pick<Challenge, "genre" | "startDate" | "endDate">>;

export type ChallengeUpdate = Partial<NewChallenge>;

interface ChallengeStore {
  challenges: Challenge[];
  createChallenge: (challenge: NewChallenge) => void;
  updateChallenge: (id: string, changes: ChallengeUpdate) => void;
  deleteChallenge: (id: string) => void;
}

export const useChallengesStore = create<ChallengeStore>()(
  persist(
    (set) => ({

      challenges: [
        { id: "1", title: "Read 10 books", mediaType: "Book", startDate: null, endDate: null, active: false, genre: null, goal: 10, period: "none", completionDates: [] },
        { id: "2", title: "Read 100 books", mediaType: "Book", startDate: null, endDate: null, active: false, genre: null, goal: 100, period: "none", completionDates: [] },
      ],

      createChallenge: (challenge) => {
        const newChallenge: Challenge = {
          genre: null,
          startDate: null,
          endDate: null,
          ...challenge,
          completionDates: [],
          id: crypto.randomUUID(),
        };
        set((state) => ({ challenges: [...state.challenges, newChallenge] }));

      },

      updateChallenge: (id, changes) => {
        set((state) => ({
          challenges: state.challenges.map((challenge) =>
            challenge.id === id ? { ...challenge, ...changes } : challenge),
          }));
        },

      deleteChallenge: (id) => {
        set((state) => ({challenges: state.challenges.filter((challenge) => challenge.id !== id)})
        )},
      }),
    { name: "Challenge-storage", version: 1 },
  ),
);