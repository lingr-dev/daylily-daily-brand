import assert from "node:assert/strict";
import test from "node:test";
import {
  BLANK_ROW_COUNT,
  DAILY_ROW_COUNT,
  LOG_COLUMNS,
  WEEKLY_ROWS_PER_DAY,
  buildMedicationLogSheet,
  formatDayWithWeekday,
  parseIsoDate,
} from "./medication-log.ts";

test("复用原有的六个记录字段", () => {
  assert.deepEqual(LOG_COLUMNS, [
    "日期",
    "药品与用量",
    "计划时间",
    "实际服用时间",
    "状态",
    "备注",
  ]);
});

test("周表以 2026-12-29 起始时跨年连续至 2027-01-04", () => {
  const sheet = buildMedicationLogSheet("weekly", "2026-12-29");
  assert.equal(sheet.kind, "weekly");
  assert.equal(sheet.rowsPerDay, WEEKLY_ROWS_PER_DAY);
  assert.deepEqual(
    sheet.days.map((day) => `${day.iso} ${day.weekday}`),
    [
      "2026-12-29 周二",
      "2026-12-30 周三",
      "2026-12-31 周四",
      "2027-01-01 周五",
      "2027-01-02 周六",
      "2027-01-03 周日",
      "2027-01-04 周一",
    ],
  );
  assert.equal(formatDayWithWeekday(sheet.days[0]), "2026-12-29（周二）");
  assert.equal(formatDayWithWeekday(sheet.days[6]), "2027-01-04（周一）");
});

test("同一日期切换回日表时只生成当天 12 行记录栏", () => {
  const sheet = buildMedicationLogSheet("daily", "2026-12-29");
  assert.equal(sheet.kind, "daily");
  assert.equal(sheet.rowsPerDay, DAILY_ROW_COUNT);
  assert.equal(sheet.days.length, 1);
  assert.equal(sheet.days[0].iso, "2026-12-29");
  assert.equal(sheet.days[0].weekday, "周二");
});

test("周表正确处理平年二月、闰年二月与小月跨月", () => {
  const nonLeap = buildMedicationLogSheet("weekly", "2026-02-26");
  assert.equal(nonLeap.kind, "weekly");
  assert.deepEqual(
    nonLeap.days.map((day) => day.iso),
    [
      "2026-02-26",
      "2026-02-27",
      "2026-02-28",
      "2026-03-01",
      "2026-03-02",
      "2026-03-03",
      "2026-03-04",
    ],
  );

  const leap = buildMedicationLogSheet("weekly", "2028-02-27");
  assert.equal(leap.kind, "weekly");
  assert.deepEqual(
    leap.days.map((day) => day.iso),
    [
      "2028-02-27",
      "2028-02-28",
      "2028-02-29",
      "2028-03-01",
      "2028-03-02",
      "2028-03-03",
      "2028-03-04",
    ],
  );

  const april = buildMedicationLogSheet("weekly", "2026-04-28");
  assert.equal(april.kind, "weekly");
  assert.equal(april.days[6].iso, "2026-05-04");
});

test("空日期或非法日期安全回退到 12 行通用空表", () => {
  for (const raw of ["", "   ", "2026-02-30", "2026-13-01", "not-a-date"]) {
    assert.equal(parseIsoDate(raw), null);
    const sheet = buildMedicationLogSheet("weekly", raw);
    assert.equal(sheet.kind, "blank");
    assert.equal(sheet.rowsPerDay, BLANK_ROW_COUNT);
    assert.equal(sheet.days.length, 0);
  }
});
