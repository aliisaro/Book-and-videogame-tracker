import type { Challenge } from "../store/ChallengeStore";
import type { LibraryItem } from "../store/LibraryStore";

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

export function getDateDifference(date1: Date, date2: Date):number {

  if (date1 < date2) { return 0 };

  const difference = Math.ceil((date1.getTime() - date2.getTime()) / (1000 * 60 * 60 * 24));

  return difference;
}

// ISO week number of any date: weeks start on Monday, and week 1 is the week with the year's first Thursday
export function getWeekNumber(today = new Date()): number {
  const thursday = new Date(today.getFullYear(), today.getMonth(), today.getDate()); // midnight, so whole days are counted
  thursday.setDate(thursday.getDate() + 3 - ((thursday.getDay() + 6) % 7)); // this week's Thursday decides the week and year

  const january1 = new Date(thursday.getFullYear(), 0, 1);
  const dayOfYear = Math.round((thursday.getTime() - january1.getTime()) / (1000 * 60 * 60 * 24)); // 0 = January 1

  return Math.floor(dayOfYear / 7) + 1;
}

// returns the 7 days (Monday to Sunday) of the current week, or of an earlier one (weeksAgo = 1 is last week)
export function getCurrentWeekDays(weeksAgo = 0): Date[] {
  const monday = getMonday(new Date());
  monday.setDate(monday.getDate() - weeksAgo * 7);

  // build the week: Monday + 0 days, Monday + 1 day, ... Monday + 6 days
  const currentWeekDays: Date[] = [];

  for (let i = 0; i < 7; i++) {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    currentWeekDays.push(day);
  }

  return currentWeekDays;
}

// consecutive read days ending today, or yesterday if today isn't marked yet
export function getStreak(daysRead: string[], frozenDays: string[]): number {
  const readingDays = new Set(daysRead);
  const freezedDays = new Set(frozenDays);

  const day = new Date();
  const today = getToday();

  // streak remains today unless yesterdays reading  wasn't toggled or freezed
  if (!readingDays.has(today) && !freezedDays.has(today) ) {
    day.setDate(day.getDate() - 1); // start counting from yesterday
  }
  
  let streak = 0;
  while (readingDays.has(formatDate(day)) || freezedDays.has(formatDate(day))) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}

export function getBestStreak(daysRead: string[], frozenDays: string[]): number {
  const days = [...new Set([...daysRead, ...frozenDays])].sort();

  let current = 0;
  let best = 0;
  let expected = "";

  for (const date of days) {
    if (date === expected) {
      current++
    } else {
      current = 1; 
    }

    best = Math.max(best, current);

    const next = new Date(`${date}T00:00`);
    next.setDate(next.getDate() + 1);
    expected = formatDate(next);
  }

  return best;
}

export function getBestStreakDate(daysRead: string[], frozenDays: string[]): string {
  if (daysRead.length === 0) {
    return "No data";
  }

  const days = [...new Set([...daysRead, ...frozenDays])].sort();

  let current = 0;
  let best = 0;
  let expected = "";
  let currentStart = ""
  let startDate = ""
  let endDate = ""

  for (const date of days) {
    if (date === expected) {
      current++
    } else {
      current = 1;
      currentStart = date;
    }

    if (current > best) {
      best = current;
      startDate = currentStart;
      endDate = date;
    }

    const next = new Date(`${date}T00:00`);
    next.setDate(next.getDate() + 1);
    expected = formatDate(next);
  }

  return (`${startDate} | ${endDate}`);
}

export function getBookProgress(pagesRead: number, totalPages: number): number {
  if (totalPages == 0 ) {
    return 0;
  }

  if (totalPages < 0 || pagesRead < 0) {
    return 0;
  }

  const progress = Math.min(100, Math.round((pagesRead / totalPages) * 100));

  return progress;
}

export function getChallengeFinishedCount(libraryItems: LibraryItem[], challenge: Challenge): number {
  const { startDate, endDate } = challenge;

  const finishedItemsCount =
  
  libraryItems.filter((item) =>
    item.status === "Finished"
    && (!challenge.genre || item.genre === challenge.genre)
    && item.mediaType === challenge.mediaType
    && (!(startDate && endDate) || (item.finishDate && item.finishDate >= startDate && item.finishDate <= endDate))
    ).length;

  return finishedItemsCount;
}

export function getChallengeProgress(libraryItems: LibraryItem[], challenge: Challenge): number {
  const count = getChallengeFinishedCount(libraryItems, challenge);

  const completionPercentage = Math.min(100, Math.round((count / challenge.goal) * 100));

  return completionPercentage;
}
