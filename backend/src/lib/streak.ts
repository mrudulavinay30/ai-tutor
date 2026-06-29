/**
 * Calculate the new streak based on activity
 */
export function calculateStreak(
  currentStreak: number,
  lastActiveDate: Date | null,
  nowDate: Date,
  clientTimezoneOffsetMinutes: number | null = null
): number {
  if (currentStreak === undefined || currentStreak === null) currentStreak = 0;

  const offsetMinutes = clientTimezoneOffsetMinutes !== null && clientTimezoneOffsetMinutes !== undefined
    ? clientTimezoneOffsetMinutes
    : nowDate.getTimezoneOffset();

  const getLocalStartOfDay = (date: Date) => {
    const localDate = new Date(date.getTime() - (offsetMinutes * 60000));
    localDate.setUTCHours(0, 0, 0, 0);
    return localDate.getTime();
  };

  const todayLocalStart = getLocalStartOfDay(nowDate);
  const lastActiveLocalStart = lastActiveDate ? getLocalStartOfDay(lastActiveDate) : null;
  let newStreak = currentStreak;

  const oneDayMs = 24 * 60 * 60 * 1000;

  if (!lastActiveLocalStart || todayLocalStart - lastActiveLocalStart > oneDayMs) {
    // Missed a day or first time
    newStreak = 1;
  } else if (todayLocalStart - lastActiveLocalStart === oneDayMs) {
    // Streak continues!
    newStreak = currentStreak + 1;
  } // else: Same day submission, streak stays the same

  return newStreak;
}
