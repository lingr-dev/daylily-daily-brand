export type MedicationLogMode = "daily" | "weekly";

export type CalendarDay = {
  /** YYYY-MM-DD */
  iso: string;
  year: number;
  month: number;
  day: number;
  /** 周日 ~ 周六 */
  weekday: string;
};

export type MedicationLogSheetModel =
  | {
      kind: "blank";
      rowsPerDay: number;
      days: [];
    }
  | {
      kind: "daily";
      rowsPerDay: number;
      days: [CalendarDay];
    }
  | {
      kind: "weekly";
      rowsPerDay: number;
      days: CalendarDay[];
    };

export const LOG_COLUMNS = [
  "日期",
  "药品与用量",
  "计划时间",
  "实际服用时间",
  "状态",
  "备注",
] as const;

export const BLANK_ROW_COUNT = 12;
export const DAILY_ROW_COUNT = 12;
export const WEEKLY_DAY_COUNT = 7;
export const WEEKLY_ROWS_PER_DAY = 3;

const WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"] as const;
const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function buildCalendarDayFromUtc(date: Date): CalendarDay {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  return {
    iso: `${String(year).padStart(4, "0")}-${pad2(month)}-${pad2(day)}`,
    year,
    month,
    day,
    weekday: WEEKDAYS[date.getUTCDay()],
  };
}

/**
 * 严格解析 YYYY-MM-DD。使用 UTC 历法计算，避免时区或夏令时导致的跨日偏移，
 * 并拒绝 2026-02-30 等不存在的日期。
 */
export function parseIsoDate(value: string): CalendarDay | null {
  const match = ISO_DATE_RE.exec(value.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1900 || year > 2199 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() + 1 !== month ||
    utc.getUTCDate() !== day
  ) {
    return null;
  }

  return buildCalendarDayFromUtc(utc);
}

/** 按自然历法向后偏移指定天数，正确跨越月末、闰年和跨年边界。 */
export function addCalendarDays(start: CalendarDay, offsetDays: number): CalendarDay {
  const utc = new Date(Date.UTC(start.year, start.month - 1, start.day + offsetDays));
  return buildCalendarDayFromUtc(utc);
}

/** 返回客户端本地时区的当天 ISO 日期（YYYY-MM-DD）。 */
export function formatLocalIsoDate(now: Date = new Date()): string {
  return `${String(now.getFullYear()).padStart(4, "0")}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

export function formatDayWithWeekday(day: CalendarDay): string {
  return `${day.iso}（${day.weekday}）`;
}

/** 根据模式与起始日期构建日表、连续 7 天周表，或无日期时的通用空表。 */
export function buildMedicationLogSheet(
  mode: MedicationLogMode,
  startDateIso: string,
): MedicationLogSheetModel {
  const start = parseIsoDate(startDateIso);
  if (!start) {
    return {
      kind: "blank",
      rowsPerDay: BLANK_ROW_COUNT,
      days: [],
    };
  }

  if (mode === "daily") {
    return {
      kind: "daily",
      rowsPerDay: DAILY_ROW_COUNT,
      days: [start],
    };
  }

  const days = Array.from({ length: WEEKLY_DAY_COUNT }, (_, index) =>
    addCalendarDays(start, index),
  );
  return {
    kind: "weekly",
    rowsPerDay: WEEKLY_ROWS_PER_DAY,
    days,
  };
}
