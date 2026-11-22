import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useUserStore } from "./UserStore";
import { HABIT_REWARDS, EXTRA_HABIT_BOOST, type NeedName } from "../game/constants";
import { findCompletionOnDay, canAddCompletion, getUnspentCompletions, getToday } from "../utils/utils";

export type Habit = {
  id: number;
  title: string;
  need: NeedName;
  frequency: string;
  createdAt: string; // "YYYY-MM-DD"
};

export type HabitCompletion = {
  habitId: number;
  date: string;
  used?: boolean; // true once an interaction has spent this completion's reward
};

interface HabitStore {
  habits: Habit[];
  completions: HabitCompletion[];
  addHabit: (title: string, need: NeedName, frequency: string, createdAt: string) => void;
  updateHabit: (id: number, title: string, need: NeedName, createdAt: string) => void;
  toggleCompleted: (habitId: number, date: string) => void;
  deleteHabit: (id: number) => void;
  spendCompletion: (need: NeedName) => number;
}

export const useHabitStore = create<HabitStore>()(
  persist(
    (set, get) => ({
      habits: [
        { id: 1, title: "Good sleep", need: "Energy", frequency: "Daily", createdAt: getToday()},
        { id: 2, title: "Healthy meal", need: "Satiety", frequency: "Daily", createdAt: getToday()},
        { id: 3, title: "Shower", need: "Hygiene", frequency: "Daily", createdAt: getToday()},
        { id: 4, title: "Cardio (1h+)", need: "Activity", frequency: "Daily", createdAt: getToday()},
        { id: 5, title: "Read / practice a skill", need: "Enrichment", frequency: "Daily", createdAt: getToday()},
        { id: 6, title: "Chat with someone", need: "Social", frequency: "Daily", createdAt: getToday()},
        { id: 7, title: "Wash dishes", need: "Environment", frequency: "Daily", createdAt: getToday()},
        { id: 8, title: "Brush teeth", need: "Hygiene", frequency: "Daily", createdAt: getToday()},
        { id: 9, title: "Chores", need: "Environment", frequency: "Weekly", createdAt: getToday()},
        { id: 10, title: "Go to social event", need: "Social", frequency: "Weekly", createdAt: getToday()},
        { id: 11, title: "Strength train", need: "Activity", frequency: "Weekly", createdAt: getToday()},
        { id: 12, title: "Finish a book", need: "Enrichment", frequency: "NotSpecified", createdAt: getToday()},
        { id: 13, title: "Finish a game", need: "Enrichment", frequency: "NotSpecified", createdAt: getToday()},
        { id: 14, title: "Clean out fridge", need: "Environment", frequency: "NotSpecified", createdAt: getToday()},
        { id: 15, title: "Clean out closet", need: "Environment", frequency: "NotSpecified", createdAt: getToday()},
      ],

      completions: [],

      addHabit: (title, need, frequency, createdAt) => {
        set((state) => ({habits: [...state.habits, { id: Date.now(), title, need, frequency, createdAt }]}));
      },

      updateHabit: (id, title, need, createdAt) => {
        set((state) => ({
          habits: state.habits.map((habit) => (habit.id === id ? { ...habit, title, need, createdAt } : habit)),
        }));
      },

      toggleCompleted: (habitId, date = getToday()) => {
        const { habits, completions } = get();

        const habit = habits.find((habit) => habit.id === habitId);
        if (!habit) return;

        const reward = HABIT_REWARDS[habit.frequency];
        const existingCompletion = findCompletionOnDay(habit, date, completions); // the tick for that day (or week, for weekly habits)

        if (!existingCompletion) {
          if (!canAddCompletion(habit, date, completions)) return; // no future days
          set({ completions: [...completions, { habitId, date: date }] });
          useUserStore.getState().addCoins(reward); // give reward
        } else {
          if (existingCompletion.used) return; // stop if its reward was already spent on an interaction
          set({ completions: completions.filter((completion) => completion !== existingCompletion) });
          useUserStore.getState().addCoins(-reward); // retract reward
        }
      },
      
      // spends one unspent completion of the need (marks it as used) and returns how many %
      // to add to the need's saved value (NeedStore)
      spendCompletion: (need) => {
        const { habits, completions } = get();

        // the first unspent completion of the need
        const completionToSpend = getUnspentCompletions(need, habits, completions)[0];
        if (!completionToSpend) return 0;

        // a new list where the chosen completion is marked as used
        const updatedCompletions = completions.map((completion) => {
          if (completion === completionToSpend) {
            return { ...completion, used: true };
          }
          return completion;
        });
        set({ completions: updatedCompletions });

        const habit = habits.find((habit) => habit.id === completionToSpend.habitId);
        if (!habit) return 0;

        // a need is split equally between its habits. The extra habits (NotSpecified) are left out.
        const habitsThatAffectNeed = habits.filter((habit) => habit.need === need && habit.frequency !== "NotSpecified");
        const needShare = 100 / habitsThatAffectNeed.length;

        if (habit.frequency === "Daily") {
          return needShare;
        } else if (habit.frequency === "NotSpecified") {
          return EXTRA_HABIT_BOOST;
        } else {
          // weekly: nothing is added to the saved value. Marking it as used is enough,
          // getValueOfNeed counts it for the next 7 days
          return 0;
        }
      },

      deleteHabit: (id) => {
        set((state) => ({ habits: state.habits.filter((habit) => habit.id !== id) }));
      },
    }),
    {
      name: "habit-storage",
      version: 1,
    },
  ),
);