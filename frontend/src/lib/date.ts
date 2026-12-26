export const DEFAULT_TIME_ZONE = "America/Sao_Paulo";
export const TIME_ZONE_COOKIE = "coreflow-tz";

export function isTimeZone(value: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

/** Calendar day (YYYY-MM-DD) of an instant in the given time zone. */
export function toDateKey(date: Date, timeZone?: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "2-digit",
    timeZone,
    year: "numeric",
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((entry) => entry.type === type)?.value;

  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function addDays(dateKey: string, amount: number) {
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

/** Monday of the week that contains the given day. */
export function startOfWeek(dateKey: string) {
  const weekday = new Date(`${dateKey}T00:00:00.000Z`).getUTCDay();
  return addDays(dateKey, -((weekday + 6) % 7));
}

/** A streak stays alive until the current day ends without a completion. */
export function getCurrentStreak(logDates: Set<string>, today: string) {
  let streak = 0;
  let cursor = logDates.has(today) ? today : addDays(today, -1);

  while (logDates.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}
