export type MedicationPhase = {
  id: string;
  name: string;
  /** YYYY-MM-DD */
  startDate: string;
  /** YYYY-MM-DD 或空字符串（表示尚未结束 / 持续至今） */
  endDate: string;
  /** 原始输入顺序，用于在同日起始及重叠阶段保持原输入顺序 */
  inputOrder: number;
};

export type PhaseDraft = {
  name: string;
  startDate: string;
  endDate: string;
};

export type PhaseValidationError = {
  field: "name" | "startDate" | "endDate";
  code:
    | "empty_name"
    | "name_too_long"
    | "missing_start_date"
    | "invalid_start_date"
    | "invalid_end_date"
    | "reversed_dates";
  message: string;
};

export type PhaseValidationResult =
  | {
      ok: true;
      value: {
        name: string;
        startDate: string;
        endDate: string;
      };
    }
  | {
      ok: false;
      error: PhaseValidationError;
    };

export type TimelineOverlap = {
  firstId: string;
  secondId: string;
  firstName: string;
  secondName: string;
  startIso: string;
  /** null 表示两个阶段都未设结束日期，从 startIso 起持续并行 */
  endIso: string | null;
};

export type TimelineItem = MedicationPhase & {
  /** 在时间轴上的展示序号（从 1 开始） */
  displayIndex: number;
  /** 是否未设结束日期 */
  isOngoing: boolean;
  /** 含首尾两端的自然天数；未设结束日期时为 null */
  durationDays: number | null;
  /** 是否与其他阶段起始日期相同 */
  isSameStartDate: boolean;
  /** 与之时间重叠的其他阶段 ID 列表（按展示顺序） */
  overlappingIds: string[];
  /** 横向时间轴条起点百分比（0 ~ 100） */
  barLeftPct: number;
  /** 横向时间轴条宽度百分比（0 ~ 100） */
  barWidthPct: number;
};

export type TimelineAxis = {
  minIso: string;
  maxKnownIso: string;
  midIso: string | null;
  hasOngoing: boolean;
  knownSpanDays: number;
  axisTotalDays: number;
};

export type MedicationTimelineModel = {
  items: TimelineItem[];
  overlaps: TimelineOverlap[];
  sameStartDates: string[];
  ongoingCount: number;
  axis: TimelineAxis | null;
};

export const MAX_PHASE_NAME_LENGTH = 60;

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * 严格解析 YYYY-MM-DD 为 UTC 纪元天数（从 1970-01-01 起算）。
 * 拒绝 2026-02-30、2026-13-01 等无效日期，且不受本地时区与夏令时影响。
 */
export function parseIsoDateToDayNumber(raw: string): number | null {
  const match = ISO_DATE_RE.exec(raw.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1900 || year > 2199 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const utcMs = Date.UTC(year, month - 1, day);
  const utc = new Date(utcMs);
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() + 1 !== month ||
    utc.getUTCDate() !== day
  ) {
    return null;
  }

  return Math.floor(utcMs / MS_PER_DAY);
}

/** 将 UTC 纪元天数转回 YYYY-MM-DD。 */
export function formatDayNumberToIso(dayNumber: number): string {
  const utc = new Date(dayNumber * MS_PER_DAY);
  return `${String(utc.getUTCFullYear()).padStart(4, "0")}-${pad2(utc.getUTCMonth() + 1)}-${pad2(utc.getUTCDate())}`;
}

/**
 * 检测日期倒置，供输入框实时提示与提交校验复用。
 * 仅在起止日期均合法且结束日期早于起始日期时返回提示文案。
 */
export function getReversedDateMessage(startDate: string, endDate: string): string | null {
  const startRaw = startDate.trim();
  const endRaw = endDate.trim();
  if (!startRaw || !endRaw) return null;

  const startDay = parseIsoDateToDayNumber(startRaw);
  const endDay = parseIsoDateToDayNumber(endRaw);
  if (startDay === null || endDay === null) return null;

  if (endDay < startDay) {
    return `结束日期（${endRaw}）早于起始日期（${startRaw}），请核对起止日期后再保存。如果该阶段尚未结束，可将结束日期留空。`;
  }
  return null;
}

/** 校验用户输入的单个阶段草稿。 */
export function validatePhaseDraft(draft: PhaseDraft): PhaseValidationResult {
  const name = draft.name.trim();
  const startDate = draft.startDate.trim();
  const endDate = draft.endDate.trim();

  if (!name) {
    return {
      ok: false,
      error: {
        field: "name",
        code: "empty_name",
        message: "请填写阶段名称，例如「示例阶段一：起始适应期」。",
      },
    };
  }

  if (name.length > MAX_PHASE_NAME_LENGTH) {
    return {
      ok: false,
      error: {
        field: "name",
        code: "name_too_long",
        message: `阶段名称请控制在 ${MAX_PHASE_NAME_LENGTH} 个字以内，以便页面查看与打印排版。`,
      },
    };
  }

  if (!startDate) {
    return {
      ok: false,
      error: {
        field: "startDate",
        code: "missing_start_date",
        message: "请选择该阶段的起始日期。",
      },
    };
  }

  const startDay = parseIsoDateToDayNumber(startDate);
  if (startDay === null) {
    return {
      ok: false,
      error: {
        field: "startDate",
        code: "invalid_start_date",
        message: "起始日期格式无效，请使用有效的公历日期（YYYY-MM-DD）。",
      },
    };
  }

  if (endDate !== "") {
    const endDay = parseIsoDateToDayNumber(endDate);
    if (endDay === null) {
      return {
        ok: false,
        error: {
          field: "endDate",
          code: "invalid_end_date",
          message: "结束日期格式无效，请修正或留空表示尚未结束。",
        },
      };
    }

    const reversedMessage = getReversedDateMessage(startDate, endDate);
    if (reversedMessage) {
      return {
        ok: false,
        error: {
          field: "endDate",
          code: "reversed_dates",
          message: reversedMessage,
        },
      };
    }
  }

  return {
    ok: true,
    value: {
      name,
      startDate,
      endDate,
    },
  };
}

/**
 * 构建排序后的用药安排时间轴视图模型。
 *
 * 排序规则：
 * 1. 按起始日期升序排列；
 * 2. 起始日期相同时，严格保持用户原输入顺序（inputOrder 升序）。
 *
 * 重叠处理：
 * - 所有存在日期交集的阶段均按原输入并列保留，不合并、不删减、不自动调整，
 *   也不推断任何临床冲突或调整建议。
 */
export function buildMedicationTimeline(
  phases: readonly MedicationPhase[],
): MedicationTimelineModel {
  const validEntries: Array<{
    phase: MedicationPhase;
    startDay: number;
    endDay: number | null;
  }> = [];

  for (const phase of phases) {
    const startDay = parseIsoDateToDayNumber(phase.startDate);
    if (startDay === null) continue;

    const trimmedEnd = phase.endDate.trim();
    const endDay = trimmedEnd === "" ? null : parseIsoDateToDayNumber(trimmedEnd);
    if (trimmedEnd !== "" && (endDay === null || endDay < startDay)) continue;

    validEntries.push({
      phase: {
        ...phase,
        name: phase.name.trim(),
        startDate: phase.startDate.trim(),
        endDate: trimmedEnd,
      },
      startDay,
      endDay,
    });
  }

  if (validEntries.length === 0) {
    return {
      items: [],
      overlaps: [],
      sameStartDates: [],
      ongoingCount: 0,
      axis: null,
    };
  }

  validEntries.sort((a, b) => {
    if (a.startDay !== b.startDay) return a.startDay - b.startDay;
    return a.phase.inputOrder - b.phase.inputOrder;
  });

  const startDateCounts = new Map<string, number>();
  for (const entry of validEntries) {
    startDateCounts.set(
      entry.phase.startDate,
      (startDateCounts.get(entry.phase.startDate) ?? 0) + 1,
    );
  }
  const sameStartDates = [...startDateCounts.entries()]
    .filter(([, count]) => count > 1)
    .map(([iso]) => iso);

  const overlapMap = new Map<string, Set<string>>();
  const overlaps: TimelineOverlap[] = [];

  for (let i = 0; i < validEntries.length; i++) {
    const first = validEntries[i];
    const firstEnd = first.endDay ?? Number.POSITIVE_INFINITY;

    for (let j = i + 1; j < validEntries.length; j++) {
      const second = validEntries[j];
      const secondEnd = second.endDay ?? Number.POSITIVE_INFINITY;

      if (first.startDay <= secondEnd && second.startDay <= firstEnd) {
        const overlapStartDay = Math.max(first.startDay, second.startDay);
        const overlapEndRaw = Math.min(firstEnd, secondEnd);
        const overlapEndIso = Number.isFinite(overlapEndRaw)
          ? formatDayNumberToIso(overlapEndRaw)
          : null;

        overlaps.push({
          firstId: first.phase.id,
          secondId: second.phase.id,
          firstName: first.phase.name,
          secondName: second.phase.name,
          startIso: formatDayNumberToIso(overlapStartDay),
          endIso: overlapEndIso,
        });

        const firstSet = overlapMap.get(first.phase.id) ?? new Set<string>();
        firstSet.add(second.phase.id);
        overlapMap.set(first.phase.id, firstSet);

        const secondSet = overlapMap.get(second.phase.id) ?? new Set<string>();
        secondSet.add(first.phase.id);
        overlapMap.set(second.phase.id, secondSet);
      }
    }
  }

  const minDay = validEntries[0].startDay;
  let maxKnownDay = minDay;
  let ongoingCount = 0;

  for (const entry of validEntries) {
    if (entry.endDay === null) {
      ongoingCount++;
      if (entry.startDay > maxKnownDay) maxKnownDay = entry.startDay;
    } else if (entry.endDay > maxKnownDay) {
      maxKnownDay = entry.endDay;
    }
  }

  const hasOngoing = ongoingCount > 0;
  const knownSpanDays = maxKnownDay - minDay + 1;
  // 若存在未设结束日期的阶段，在右侧预留开放延伸区，避免最晚起始的持续中阶段被挤成极窄一条。
  const tailDays = hasOngoing ? Math.max(7, Math.ceil(knownSpanDays * 0.2)) : 0;
  const axisTotalDays = knownSpanDays + tailDays;

  const midDay =
    knownSpanDays >= 3 ? Math.floor((minDay + maxKnownDay) / 2) : null;

  const items: TimelineItem[] = validEntries.map((entry, index) => {
    const isOngoing = entry.endDay === null;
    const durationDays = isOngoing ? null : entry.endDay! - entry.startDay + 1;

    const rawLeftPct = ((entry.startDay - minDay) / axisTotalDays) * 100;
    const rawWidthPct = isOngoing
      ? 100 - rawLeftPct
      : ((durationDays ?? 1) / axisTotalDays) * 100;

    const barLeftPct = Number(rawLeftPct.toFixed(2));
    const barWidthPct = Number(Math.max(rawWidthPct, 0).toFixed(2));

    return {
      ...entry.phase,
      displayIndex: index + 1,
      isOngoing,
      durationDays,
      isSameStartDate: (startDateCounts.get(entry.phase.startDate) ?? 0) > 1,
      overlappingIds: [...(overlapMap.get(entry.phase.id) ?? [])],
      barLeftPct,
      barWidthPct,
    };
  });

  return {
    items,
    overlaps,
    sameStartDates,
    ongoingCount,
    axis: {
      minIso: formatDayNumberToIso(minDay),
      maxKnownIso: formatDayNumberToIso(maxKnownDay),
      midIso: midDay !== null ? formatDayNumberToIso(midDay) : null,
      hasOngoing,
      knownSpanDays,
      axisTotalDays,
    },
  };
}

export function formatPhaseDateRange(item: Pick<TimelineItem, "startDate" | "endDate" | "isOngoing">): string {
  if (item.isOngoing) {
    return `${item.startDate} 起（未设结束日期）`;
  }
  return `${item.startDate} 至 ${item.endDate}`;
}

export function formatOverlapSpan(overlap: Pick<TimelineOverlap, "startIso" | "endIso">): string {
  if (overlap.endIso === null) {
    return `${overlap.startIso} 起持续并行`;
  }
  if (overlap.startIso === overlap.endIso) {
    return `${overlap.startIso} 当日交汇`;
  }
  return `${overlap.startIso} 至 ${overlap.endIso}`;
}

/**
 * 虚构演示数据：全部使用明显虚构的阶段名称，不含真实药名、剂量或临床方案。
 * 用于静态说明区展示，以及用户主动点击「填入虚构示例」时体验排期效果。
 */
export const FICTIONAL_EXAMPLE_PHASES: readonly MedicationPhase[] = [
  {
    id: "example-1",
    name: "示例阶段一：初始适应期",
    startDate: "2026-01-10",
    endDate: "2026-02-09",
    inputOrder: 0,
  },
  {
    id: "example-2",
    name: "示例阶段二：过渡衔接期",
    startDate: "2026-02-01",
    endDate: "2026-03-15",
    inputOrder: 1,
  },
  {
    id: "example-3",
    name: "示例阶段三：日常辅助并行期",
    startDate: "2026-02-01",
    endDate: "",
    inputOrder: 2,
  },
  {
    id: "example-4",
    name: "示例阶段四：长期稳定维持期",
    startDate: "2026-03-16",
    endDate: "",
    inputOrder: 3,
  },
] as const;
