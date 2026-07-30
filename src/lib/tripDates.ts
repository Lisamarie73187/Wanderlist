/**
 * Date helpers for mapping itinerary day numbers onto calendar dates.
 *
 * start_date is a Postgres `date` (YYYY-MM-DD) with no timezone. Passing that
 * string to `new Date()` parses it as UTC midnight, which renders as the
 * previous day west of Greenwich — so components are built explicitly in
 * local time instead.
 */

/** Parses a YYYY-MM-DD date string as local midnight. */
export const parseTripDate = (value: string): Date | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const [, year, month, day] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));

  return Number.isNaN(date.getTime()) ? null : date;
};

/** Formats a Date as YYYY-MM-DD in local time, for storage and date inputs. */
export const toDateInputValue = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/** The calendar date for a given itinerary day (day 1 === start date). */
export const dateForDay = (startDate: string | undefined, day: number): Date | null => {
  if (!startDate) return null;

  const start = parseTripDate(startDate);
  if (!start) return null;

  const result = new Date(start);
  result.setDate(result.getDate() + (day - 1));
  return result;
};

/** Short weekday + date label, e.g. "Fri, Aug 15". */
export const formatDayLabel = (startDate: string | undefined, day: number): string | null => {
  const date = dateForDay(startDate, day);
  if (!date) return null;

  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
};

/** Inclusive number of days between start and end date, or null if either is missing/invalid. */
export const dayCountBetween = (startDate: string, endDate: string): number | null => {
  const start = parseTripDate(startDate);
  const end = parseTripDate(endDate);
  if (!start || !end) return null;

  const msPerDay = 24 * 60 * 60 * 1000;
  const diff = Math.round((end.getTime() - start.getTime()) / msPerDay) + 1;
  return diff > 0 ? diff : null;
};
