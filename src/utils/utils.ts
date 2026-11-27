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