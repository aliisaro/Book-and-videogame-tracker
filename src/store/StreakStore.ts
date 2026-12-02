import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getStreak, getToday } from "../utils/utils";

interface StreakStore {
  daysRead: string[]; // "YYYY-MM-DD"
  freezesBalance: number;
  frozenDays: string[]; // "YYYY-MM-DD"
  toggleReadDay: (selectedDay: string) => void;
  spendFreeze: () => void;
}

export const useStreakStore = create<StreakStore>()(
  persist(
    (set, get) => ({
      daysRead: [],

      freezesBalance: 0,

      frozenDays: [],

      toggleReadDay: (selectedDay) => {
        
        set(({ daysRead }) => {

          const streaksBeforeToggle = Math.floor(getStreak(daysRead, get().frozenDays) / 7)

          const newDaysRead = daysRead.includes(selectedDay)
            ? daysRead.filter((d) => d !== selectedDay) // unmark
            : [...daysRead, selectedDay];               // mark 

          const streaksAfterToggle = Math.floor(getStreak(newDaysRead, get().frozenDays) / 7)

          let freezeReward = 0;

          if (streaksAfterToggle > streaksBeforeToggle) {
            freezeReward += 1;
          } else if (streaksAfterToggle < streaksBeforeToggle) {
            freezeReward -= 1;
          } 

          // Can go negative (a "debt") to prevent freeze farming
          const newFreezes = get().freezesBalance + freezeReward;
 
          return { daysRead: newDaysRead, freezesBalance: newFreezes };
        });
      },

      spendFreeze: () => {
        set(({ frozenDays }) => {
          
          const today = getToday();
          const daysRead = get().daysRead;
          const freezesBalance = get().freezesBalance;

          if (freezesBalance <= 0) {
            return {};
          }

          if (frozenDays.includes(today) || daysRead.includes(today)) { 
            return {}; 
          }
   
          const newFrozenDays = [...frozenDays, today];
          const newFreezeBalance = freezesBalance - 1;

          return { frozenDays: newFrozenDays, freezesBalance: newFreezeBalance };
        });
      },  

    }),
    { name: "Streak-storage", version: 1 },
  ),
);