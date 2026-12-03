import type { LogEntry } from "@/shared/db";
import { addDays, format, startOfDay, startOfWeek, subWeeks } from "date-fns";

/** One calendar day (local time) that has at least one log. */
export interface DayFlags {
  date: string; // yyyy-MM-dd
  bleeding: boolean;
  protrusion: boolean;
  straining: boolean;
  hardStool: boolean; // Bristol 1-2
}

const dayKey = (d: Date) => format(d, "yyyy-MM-dd");

/** Collapse logs into one row per day that has any log. */
export function buildDays(logs: LogEntry[]): DayFlags[] {
  const byDay = new Map<string, DayFlags>();

  for (const log of logs) {
    const key = dayKey(log.timestamp);
    let day = byDay.get(key);
    if (!day) {
      day = {
        date: key,
        bleeding: false,
        protrusion: false,
        straining: false,
        hardStool: false,
      };
      byDay.set(key, day);
    }
    if (log.anorectal?.bleeding?.present) day.bleeding = true;
    if (log.anorectal?.protrusion?.present) day.protrusion = true;
    if (log.anorectal?.straining?.present) day.straining = true;
    if (log.bristolType === 1 || log.bristolType === 2) day.hardStool = true;
  }

  return [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export function hasAnorectalData(logs: LogEntry[]): boolean {
  return logs.some(
    (l) => l.anorectal && Object.keys(l.anorectal).length > 0,
  );
}

export interface WindowSummary {
  loggedDays: number;
  bleeding: number;
  protrusion: number;
  straining: number;
}

/** Counts of days with each finding in the last `windowDays` days. */
export function summarizeWindow(
  days: DayFlags[],
  now: Date,
  windowDays = 30,
): WindowSummary {
  const start = dayKey(addDays(startOfDay(now), -(windowDays - 1)));
  const inWindow = days.filter((d) => d.date >= start);
  return {
    loggedDays: inWindow.length,
    bleeding: inWindow.filter((d) => d.bleeding).length,
    protrusion: inWindow.filter((d) => d.protrusion).length,
    straining: inWindow.filter((d) => d.straining).length,
  };
}

export interface WeekPoint {
  weekStart: string; // yyyy-MM-dd (Monday)
  bleeding: number;
  protrusion: number;
  straining: number;
}

/** Days-with-finding per week for the last `weeks` weeks (oldest first). */
export function weeklyTrend(
  days: DayFlags[],
  now: Date,
  weeks = 8,
): WeekPoint[] {
  const thisWeek = startOfWeek(now, { weekStartsOn: 1 });
  const points: WeekPoint[] = [];

  for (let i = weeks - 1; i >= 0; i--) {
    const start = subWeeks(thisWeek, i);
    const from = dayKey(start);
    const to = dayKey(addDays(start, 6));
    const inWeek = days.filter((d) => d.date >= from && d.date <= to);
    points.push({
      weekStart: from,
      bleeding: inWeek.filter((d) => d.bleeding).length,
      protrusion: inWeek.filter((d) => d.protrusion).length,
      straining: inWeek.filter((d) => d.straining).length,
    });
  }
  return points;
}

export interface Association {
  exposedDays: number;
  exposedWithOutcome: number;
  otherDays: number;
  otherWithOutcome: number;
}

/** Fewest days required in EACH group before an association is shown. */
export const MIN_DAYS_PER_GROUP = 3;

/**
 * Same-day association between an exposure and bleeding, across days that
 * have at least one log. Returns null if either group is too small, so the
 * UI never reports a "pattern" from a handful of days.
 */
export function bleedingAssociation(
  days: DayFlags[],
  exposure: "straining" | "hardStool",
): Association | null {
  const exposed = days.filter((d) => d[exposure]);
  const other = days.filter((d) => !d[exposure]);

  if (exposed.length < MIN_DAYS_PER_GROUP || other.length < MIN_DAYS_PER_GROUP) {
    return null;
  }

  return {
    exposedDays: exposed.length,
    exposedWithOutcome: exposed.filter((d) => d.bleeding).length,
    otherDays: other.length,
    otherWithOutcome: other.filter((d) => d.bleeding).length,
  };
}

export interface FindingSummary {
  days: number;
  lastDate: string | null; // yyyy-MM-dd of the most recent day with the finding
}

export interface PeriodSummary {
  loggedDays: number;
  bleeding: FindingSummary;
  protrusion: FindingSummary;
  straining: FindingSummary;
}

/** Whole-period counts plus most recent date for each finding (for reports). */
export function summarizePeriod(days: DayFlags[]): PeriodSummary {
  const of = (key: "bleeding" | "protrusion" | "straining"): FindingSummary => {
    const hits = days.filter((d) => d[key]);
    return {
      days: hits.length,
      lastDate: hits.length > 0 ? hits[hits.length - 1].date : null,
    };
  };
  return {
    loggedDays: days.length,
    bleeding: of("bleeding"),
    protrusion: of("protrusion"),
    straining: of("straining"),
  };
}
