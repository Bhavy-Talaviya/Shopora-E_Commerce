export interface DateRange {
  start: Date;
  end: Date;
}

export interface RevenueDateRanges {
  today: DateRange;
  yesterday: DateRange;
  thisWeek: DateRange;
  lastWeek: DateRange;
}

/**
 * Returns start/end UTC-consistent local day boundaries for revenue reporting.
 * Weeks start on Monday at 00:00:00.000.
 */
export function getRevenueDateRanges(referenceDate: Date = new Date()): RevenueDateRanges {
  const startOfToday = new Date(referenceDate);
  startOfToday.setHours(0, 0, 0, 0);

  const endOfToday = new Date(startOfToday);
  endOfToday.setDate(endOfToday.getDate() + 1);

  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);

  // Monday = 0, Sunday = 6
  const dayOfWeek = (startOfToday.getDay() + 6) % 7;
  const startOfThisWeek = new Date(startOfToday);
  startOfThisWeek.setDate(startOfThisWeek.getDate() - dayOfWeek);

  const startOfLastWeek = new Date(startOfThisWeek);
  startOfLastWeek.setDate(startOfLastWeek.getDate() - 7);

  return {
    today: { start: startOfToday, end: endOfToday },
    yesterday: { start: startOfYesterday, end: startOfToday },
    thisWeek: { start: startOfThisWeek, end: endOfToday },
    lastWeek: { start: startOfLastWeek, end: startOfThisWeek },
  };
}
