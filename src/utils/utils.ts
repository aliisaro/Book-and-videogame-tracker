import type { NeedName } from "../game/constants";
import type { Habit, HabitCompletion } from "../store/HabitStore";

// turns a Date into a "YYYY-MM-DD" string
export function formatDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// turns a "YYYY-MM-DD" string back into a Date
export function parseDate(text: string): Date {
  const [year, month, day] = text.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// today as a "YYYY-MM-DD" string
export function getToday(): string {
  return formatDate(new Date());
}

// the Monday (at midnight) of the Monday-Sunday week the given date is in
export function getMonday(date: Date): Date {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate()); // a copy at midnight, the original stays unchanged
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7)); // getDay(): Sunday=0, so Sunday→6, Monday→0

  return monday;
}

// ISO week number of any date: weeks start on Monday, and week 1 is the week with the year's first Thursday
export function getWeekNumber(today = new Date()): number {
  const thursday = new Date(today.getFullYear(), today.getMonth(), today.getDate()); // midnight, so whole days are counted
  thursday.setDate(thursday.getDate() + 3 - ((thursday.getDay() + 6) % 7)); // this week's Thursday decides the week and year

  const january1 = new Date(thursday.getFullYear(), 0, 1);
  const dayOfYear = Math.round((thursday.getTime() - january1.getTime()) / (1000 * 60 * 60 * 24)); // 0 = January 1

  return Math.floor(dayOfYear / 7) + 1;
}

// returns the 7 days (Monday to Sunday) of the current week
export function getCurrentWeekDays(): Date[] {
  const monday = getMonday(new Date());

  // build the week: Monday + 0 days, Monday + 1 day, ... Monday + 6 days
  const currentWeekDays: Date[] = [];

  for (let i = 0; i < 7; i++) {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    currentWeekDays.push(day);
  }

  return currentWeekDays;
}

// whether a completion can still affect the need: weekly ones for 7 days, all others only on the day they were done
function isActiveCompletion(habit: Habit, completion: HabitCompletion): boolean {
  const oldestCountingDay  = new Date();

  // weekly habit completions stay completed for 7 days, all others stay completed on the completion day
  if (habit.frequency === "Weekly") {
    oldestCountingDay.setDate(oldestCountingDay.getDate() - 6); // today + the 6 days before it = 7 days
  }

  const isStillActive = completion.date >= formatDate(oldestCountingDay )

  return isStillActive;
}

// finds the habit's active completion object (the latest one if several are active), or undefined if it has none
export function findActiveCompletion(habit: Habit, allCompletions: HabitCompletion[]): HabitCompletion | undefined {
  const activeCompletions = allCompletions.filter((completion) => completion.habitId === habit.id && isActiveCompletion(habit, completion));
  const latestCompletion = activeCompletions.sort((a, b) => b.date.localeCompare(a.date))[0];

  return latestCompletion;
}

// "YYYY-MM-DD" of the Monday of the week (Monday to Sunday) the given day is in
function getWeekStart(date: string): string {
  return formatDate(getMonday(parseDate(date)));
}

// finds the habit's completion done during the current Monday-Sunday week, or undefined if it has none
export function findCompletionThisWeek(habit: Habit, allCompletions: HabitCompletion[]): HabitCompletion | undefined {
  const thisWeek = getWeekStart(getToday());

  return allCompletions.find((completion) => completion.habitId === habit.id && getWeekStart(completion.date) === thisWeek);
}

// finds the habit's completion for a given "YYYY-MM-DD" day: weekly habits match any completion in that day's
// Monday-Sunday week, all others only a completion done on exactly that day
export function findCompletionOnDay(habit: Habit, day: string, allCompletions: HabitCompletion[]): HabitCompletion | undefined {
  if (habit.frequency === "Weekly") {
    const weekStart = getWeekStart(day);
    return allCompletions.find((completion) => completion.habitId === habit.id && getWeekStart(completion.date) === weekStart);
  }

  return allCompletions.find((completion) => completion.habitId === habit.id && completion.date === day);
}

// a completion can't be removed if it's in-game interaction was spent
export function canRemoveCompletion(completion: HabitCompletion): boolean {
  const canRemoveCompletion = !completion.used;

  return canRemoveCompletion;
}

// a habit can be ticked on today or an earlier day up until creation date, not in the future. 
// A weekly habit can only be ticked once per Monday-Sunday week
export function canAddCompletion(habit: Habit, date: string, allCompletions: HabitCompletion[]): boolean {
  if (date > getToday()) return false;
  if (date < habit.createdAt) return false;

  if (habit.frequency !== "Weekly") return true;

  const weekStart = getWeekStart(date);
  const alreadyDoneThatWeek = allCompletions.some((completion) => completion.habitId === habit.id && getWeekStart(completion.date) === weekStart);

  return !alreadyDoneThatWeek;
}

// returns an array of unspent completions of a need: habit completions that are active and unused
export function getUnspentCompletions (need: NeedName, habits: Habit[], allCompletions: HabitCompletion[]): HabitCompletion[] {
  const completions: HabitCompletion[] = [];

  for (const completion of allCompletions) {
    const habit = habits.find((habit) => habit.id === completion.habitId);
    if (!habit) continue; // the habit was deleted, skip this completion

    const belongsToNeed = habit.need === need;
    const isUnspent = !completion.used;
    const isActive = isActiveCompletion(habit, completion);

    if (belongsToNeed && isUnspent && isActive) {
      completions.push(completion);
    }
  }

  return completions;
}

// gets a need's value (0-100): the stored daily part plus the share of each weekly habit that was spent and is still active
export function getValueOfNeed(need: NeedName, storedValue: number, habits: Habit[], allCompletions: HabitCompletion[]): number {
  // habits with no frequency aren't part of the need's share, they give a flat boost instead
  const habitsThatAffectNeed = habits.filter((habit) => habit.need === need && habit.frequency !== "NotSpecified");

  // divide max need value (100) by amount of habits (e.g. 3 habits = 33.33% share each)
  const needShare = 100 / habitsThatAffectNeed.length; 

  let addedValue = 0;

  // go through all the habits that affect the need
  for (const habit of habitsThatAffectNeed) {
    if (habit.frequency !== "Weekly") continue;

    // checks whether the habit has a spent completion that is still active (7 days from its date)
    const hasSpentActiveCompletion = allCompletions.some((completion) => completion.habitId === habit.id && completion.used && isActiveCompletion(habit, completion));

    // if so, add its share to addedValue variable (overlapping completions only count once)
    if (hasSpentActiveCompletion) {
      addedValue += needShare;
    }
  }

  // add new value to stored value of the need, cap at 100%
  const newNeedValue = Math.min(100, storedValue + addedValue);

  return newNeedValue;
}