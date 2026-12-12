import { create } from "zustand";
import { persist } from "zustand/middleware";
import { type MediaType } from "./LibraryStore";

export type Challenge = {
  id: string;
  title: string;
  mediaType: MediaType;
  startDate: string | null;
  endDate: string | null;
  active: boolean;
  genre: string | null;
  goal: number;
  period: "none" | "monthly";
  completionDates: string[];
}

export type ChallengeUpdate = Partial<Pick<Challenge, "startDate" | "endDate" | "active">>;

interface ChallengeStore {
  challenges: Challenge[];
  updateChallenge: (challengeId: string, changes: ChallengeUpdate) => void;
}

export const useChallengesStore = create<ChallengeStore>()(
  persist(
    (set) => ({

      challenges: [
        { id: "1", title: "Read 10 books", mediaType: "Book", startDate: null, endDate: null, active: false, genre: null, goal: 10, period: "none", completionDates: [] },
        { id: "2", title: "Read 100 books", mediaType: "Book", startDate: null, endDate: null, active: false, genre: null, goal: 100, period: "none", completionDates: [] },
      ],

      updateChallenge: (challengeId, changes) => {
        set((state) => ({
          challenges: state.challenges.map((challenge) =>
            challenge.id === challengeId ? { ...challenge, ...changes } : challenge,
          ),
        }));
        }
      }),
    { name: "Challenge-storage", version: 1 },
  ),
);