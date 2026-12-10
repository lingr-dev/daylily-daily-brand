import assert from "node:assert/strict";
import test from "node:test";
import { isAnalyticsExcludedPath } from "../../../lib/analytics-isolation.ts";
import {
  FICTIONAL_EXAMPLE_PHASES,
  buildMedicationTimeline,
  formatOverlapSpan,
  formatPhaseDateRange,
  getReversedDateMessage,
  parseIsoDateToDayNumber,
  validatePhaseDraft,
  type MedicationPhase,
} from "./medication-timeline.ts";

test("乱序输入按起始日期严格升序排列", () => {
  const input: MedicationPhase[] = [
    {
      id: "c",
      name: "示例阶段 C：后期维持",
      startDate: "2026-06-01",
      endDate: "2026-07-15",
      inputOrder: 0,
    },
    {
      id: "a",
      name: "示例阶段 A：起始阶段",
      startDate: "2026-01-10",
      endDate: "2026-02-10",
      inputOrder: 1,
    },
    {
      id: "b",
      name: "示例阶段 B：中期调整",
      startDate: "2026-03-05",
      endDate: "2026-04-20",
      inputOrder: 2,
    },
  ];

  const timeline = buildMedicationTimeline(input);
  assert.deepEqual(
    timeline.items.map((item) => item.id),
    ["a", "b", "c"],
  );
  assert.deepEqual(
    timeline.items.map((item) => item.displayIndex),
    [1, 2, 3],
  );
  assert.equal(timeline.items[0].durationDays, 32);
  assert.equal(timeline.overlaps.length, 0);
  assert.equal(timeline.axis?.minIso, "2026-01-10");
  assert.equal(timeline.axis?.maxKnownIso, "2026-07-15");
});

test("同日起始阶段严格保留原输入顺序并标记同日起始", () => {
  const input: MedicationPhase[] = [
    {
      id: "first",
      name: "示例阶段甲（先输入）",
      startDate: "2026-03-01",
      endDate: "2026-04-30",
      inputOrder: 0,
    },
    {
      id: "second",
      name: "示例阶段乙（后输入）",
      startDate: "2026-03-01",
      endDate: "2026-03-20",
      inputOrder: 1,
    },
  ];

  const timeline = buildMedicationTimeline(input);
  assert.deepEqual(
    timeline.items.map((item) => item.id),
    ["first", "second"],
  );
  assert.deepEqual(timeline.sameStartDates, ["2026-03-01"]);
  assert.equal(timeline.items[0].isSameStartDate, true);
  assert.equal(timeline.items[1].isSameStartDate, true);
  assert.equal(timeline.overlaps.length, 1);
  assert.equal(formatOverlapSpan(timeline.overlaps[0]), "2026-03-01 至 2026-03-20");
});

test("无结束日期阶段视为持续中并延伸至时间轴右侧", () => {
  const input: MedicationPhase[] = [
    {
      id: "closed",
      name: "示例阶段一：前期阶段",
      startDate: "2026-01-01",
      endDate: "2026-01-31",
      inputOrder: 0,
    },
    {
      id: "ongoing",
      name: "示例阶段二：持续阶段",
      startDate: "2026-02-01",
      endDate: "",
      inputOrder: 1,
    },
  ];

  const validation = validatePhaseDraft({
    name: "示例阶段二：持续阶段",
    startDate: "2026-02-01",
    endDate: "",
  });
  assert.equal(validation.ok, true);

  const timeline = buildMedicationTimeline(input);
  assert.equal(timeline.ongoingCount, 1);
  assert.equal(timeline.axis?.hasOngoing, true);
  assert.equal(timeline.items[1].isOngoing, true);
  assert.equal(timeline.items[1].durationDays, null);
  assert.equal(
    formatPhaseDateRange(timeline.items[1]),
    "2026-02-01 起（未设结束日期）",
  );
  assert.ok(timeline.items[1].barWidthPct > 0);
  assert.equal(
    Math.round(timeline.items[1].barLeftPct + timeline.items[1].barWidthPct),
    100,
  );
});

test("日期倒置给出明确校验错误且不进入有效时间轴", () => {
  const draft = {
    name: "示例倒置阶段",
    startDate: "2026-05-10",
    endDate: "2026-04-20",
  };
  const result = validatePhaseDraft(draft);
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.error.field, "endDate");
    assert.equal(result.error.code, "reversed_dates");
    assert.match(result.error.message, /早于起始日期/);
  }

  const liveMsg = getReversedDateMessage("2026-05-10", "2026-04-20");
  assert.ok(liveMsg);
  assert.match(liveMsg, /2026-04-20/);
  assert.match(liveMsg, /2026-05-10/);

  // 相同起止日期（单日阶段）不应判为倒置
  assert.equal(getReversedDateMessage("2026-05-10", "2026-05-10"), null);
  const singleDay = validatePhaseDraft({
    name: "示例单日阶段",
    startDate: "2026-05-10",
    endDate: "2026-05-10",
  });
  assert.equal(singleDay.ok, true);
});

test("重叠阶段按原输入并列保留并记录重叠区间，不做删改", () => {
  const input: MedicationPhase[] = [
    {
      id: "p1",
      name: "示例基础阶段",
      startDate: "2026-01-01",
      endDate: "2026-03-15",
      inputOrder: 0,
    },
    {
      id: "p2",
      name: "示例并行阶段",
      startDate: "2026-02-10",
      endDate: "2026-04-20",
      inputOrder: 1,
    },
    {
      id: "p3",
      name: "示例持续并行阶段",
      startDate: "2026-03-01",
      endDate: "",
      inputOrder: 2,
    },
  ];

  const timeline = buildMedicationTimeline(input);
  assert.equal(timeline.items.length, 3);
  assert.deepEqual(
    timeline.items.map((item) => item.id),
    ["p1", "p2", "p3"],
  );
  assert.equal(timeline.overlaps.length, 3);
  assert.equal(formatOverlapSpan(timeline.overlaps[0]), "2026-02-10 至 2026-03-15");
  assert.equal(formatOverlapSpan(timeline.overlaps[1]), "2026-03-01 至 2026-03-15");
  assert.equal(formatOverlapSpan(timeline.overlaps[2]), "2026-03-01 至 2026-04-20");
  assert.deepEqual(timeline.items[0].overlappingIds, ["p2", "p3"]);
});

test("非法公历日期被拒绝，闰年日期正常解析", () => {
  assert.equal(parseIsoDateToDayNumber("2026-02-30"), null);
  assert.equal(parseIsoDateToDayNumber("2026-13-01"), null);
  assert.equal(parseIsoDateToDayNumber("not-a-date"), null);
  assert.notEqual(parseIsoDateToDayNumber("2028-02-29"), null);
});

test("内置虚构示例数据全部合法且包含重叠、同日起始与未结束阶段", () => {
  for (const phase of FICTIONAL_EXAMPLE_PHASES) {
    assert.match(phase.name, /示例/);
    const res = validatePhaseDraft(phase);
    assert.equal(res.ok, true);
  }
  const model = buildMedicationTimeline(FICTIONAL_EXAMPLE_PHASES);
  assert.equal(model.items.length, FICTIONAL_EXAMPLE_PHASES.length);
  assert.ok(model.sameStartDates.length >= 1);
  assert.ok(model.overlaps.length >= 1);
  assert.ok(model.ongoingCount >= 1);
});

test("第三方统计路由隔离仅匹配 /tools/medication-timeline/ 及其子路径，不影响其他页面", () => {
  assert.equal(isAnalyticsExcludedPath("/tools/medication-timeline"), true);
  assert.equal(isAnalyticsExcludedPath("/tools/medication-timeline/"), true);
  assert.equal(isAnalyticsExcludedPath("/tools/medication-timeline/print/"), true);

  assert.equal(isAnalyticsExcludedPath("/"), false);
  assert.equal(isAnalyticsExcludedPath("/features/medication/"), false);
  assert.equal(isAnalyticsExcludedPath("/tools/care-handover/"), false);
  assert.equal(isAnalyticsExcludedPath("/beliefs/"), false);
  assert.equal(isAnalyticsExcludedPath(null), false);
});
