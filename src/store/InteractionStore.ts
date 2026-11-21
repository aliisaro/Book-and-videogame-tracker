import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Interactions } from "../game/Interactions.ts";
import { useHabitStore } from "../store/HabitStore.ts";
import { useUserStore } from "../store/UserStore.ts";
import { TEST_MODE, NEEDS } from "../game/constants.ts";
import { getUnspentCompletions, getToday } from "../utils/utils.ts";

type InteractionCompletion = {
  interactionId: string;
  date: string;
};

interface InteractionStore {
  completedInteractions: InteractionCompletion[];
  selectedObject: string | null;
  selectedInteraction: string | null;
  setSelectedObject: (objectId: string) => void;
  setSelectedInteraction: (interactionId: string) => void;
  completeInteraction: (interactionId: string) => void;
  autoCompleteInteractions: () => void;
  isInteractionAvailable: (interactionId: string) => boolean;
}

export const useInteractionStore = create<InteractionStore>()(
  persist(
    (set, get) => ({
      completedInteractions: [],

      selectedObject: null,
      selectedInteraction: null,

      setSelectedObject: (objectId: string) => {
        set({ selectedObject: objectId });
      },

      setSelectedInteraction: (interactionId) => {
        set({ selectedInteraction: interactionId });
      },

      completeInteraction: (interactionId) => {
        const today = getToday();

        const interaction = Interactions[interactionId];
        
        if (interaction?.need && !TEST_MODE) {
          const userStore = useUserStore.getState();

          if (interaction.unlockedByDefault) {
            userStore.addToNeed(interaction.need, 50); // always-available interactions give 50% boost
          } else {
            // spend one unspent habit completion of the need that the interaction affects, 
            // it returns how many % to add to the need
            const amount = useHabitStore.getState().spendCompletion(interaction.need);

            userStore.addToNeed(interaction.need, amount);
          }
        }

        set((state) => {
          // only today's interactions are ever checked (nap and snack once a day), so older ones are dropped
          const doneToday = state.completedInteractions.filter((completion) => completion.date === today);

          return {
            selectedObject: null,
            selectedInteraction: null,
            completedInteractions: [...doneToday, { interactionId, date: today }],
          };
        });
      },

      // spends every unspent habit completion and adds the rewards to the matching needs
      autoCompleteInteractions: () => {
        if (TEST_MODE) return;

        const { habits, completions, spendCompletion } = useHabitStore.getState();
        const { addToNeed } = useUserStore.getState();

        for (const need of NEEDS) {
          const unspentCount = getUnspentCompletions(need, habits, completions).length;

          // spendCompletion marks one completion as used per call, so call it once for each
          let total = 0;
          for (let i = 0; i < unspentCount; i++) {
            total += spendCompletion(need);
          }

          // one update per need instead of one per completion (addToNeed caps at 100)
          if (total > 0) addToNeed(need, total);
        }
      },

      isInteractionAvailable: (interactionId) => {
        const interaction = Interactions[interactionId];
        if (!interaction) return false;

        if (TEST_MODE) return true;

        // interactions without needs don't affect the needs, so they are available/repeatable regardless of habit completions
        if (!interaction.need) return true;

        // always-available interactions that affect needs (e.g. nap, snack) can be done once per day
        if (interaction.unlockedByDefault) {
          const today = getToday();
          const wasDoneToday = get().completedInteractions.some((completion) => completion.interactionId === interactionId && completion.date === today);
          return !wasDoneToday;
        }

        // Otherwise the interaction requires an unspent habit completion
        const { habits, completions } = useHabitStore.getState();

        // get all unspent habit completions of this interactions corresponding need
        const unspentCompletions = getUnspentCompletions(interaction.need, habits, completions);

        // if a need has more than 0 unspent completions, interaction is available
        return unspentCompletions.length > 0;
      },
    }),
    {
      name: "interaction-storage",
      // save only completedInteractions
      partialize: (state) => ({
        completedInteractions: state.completedInteractions,
      }),
    },
  ),
);