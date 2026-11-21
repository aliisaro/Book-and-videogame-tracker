import { create } from "zustand";
import { persist } from "zustand/middleware";
import { NEEDS, type NeedName } from "../game/constants";
import { getToday } from "../utils/utils";

type NeedScores = Record<NeedName, number>;

// an object with every need set to 0
function emptyNeeds(): NeedScores {
  const values = {} as NeedScores;

  for (const need of NEEDS) {
    values[need] = 0;
  }

  return values;
}

interface UserStore {
  name: string;
  coins: number;

  // needs and doneInteractions are saved for one day
  lastStateUpdate: string;    // date, "YYYY-MM-DD"
  needs: NeedScores;
  doneInteractions: string[]; // once-a-day interactions done today, e.g. ["nap"]

  addCoins: (amount: number) => void;
  syncDay: () => void;
  addToNeed: (need: NeedName, amount: number) => void;
  markInteractionDone: (interactionId: string) => void;
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      name: "",
      coins: 0,
      lastStateUpdate: getToday(),
      needs: emptyNeeds(),
      doneInteractions: [],

      addCoins: (amount) => {
        const coins = Math.max(0, get().coins + amount);
        set({ coins });
      },

      // checks if the saved state is from today, if not, empties needs and done interactions
      syncDay: () => {
        const today = getToday();
        if (get().lastStateUpdate === today) return;

        set({ lastStateUpdate: today, needs: emptyNeeds(), doneInteractions: [] });
      },

      // adds an amount to a need, never goes above 100
      addToNeed: (need, amount) => {
        get().syncDay();
        const needs = { ...get().needs, [need]: Math.min(100, get().needs[need] + amount) };
        set({ needs });
      },

      // remembers that a once-a-day interaction was done today
      markInteractionDone: (interactionId) => {
        get().syncDay();
        if (get().doneInteractions.includes(interactionId)) return;
        const doneInteractions = [...get().doneInteractions, interactionId];
        set({ doneInteractions });
      },
    }),
    {
      name: "user-storage",
      // if the app is opened on a new day, reset straight away
      onRehydrateStorage: () => (state) => state?.syncDay(),
    },
  ),
);
