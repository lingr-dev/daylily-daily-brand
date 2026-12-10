export type ChecklistItem = {
  readonly id: string;
  readonly label: string;
  readonly note?: string;
};

export type ChecklistSection = {
  readonly id: string;
  readonly step: string;
  readonly title: string;
  readonly summary: string;
  readonly guideLink?: {
    readonly href: string;
    readonly label: string;
  };
  readonly items: readonly ChecklistItem[];
};

export const checklistSections: readonly ChecklistSection[] = [
  {
    id: "medication-history",
    step: "01",
    title: "带上用药历史",
    summary: "先理清目前在吃什么、近一段时间实际怎么吃，以及临时加用或停用过的药物。",
    guideLink: {
      href: "/features/medication/#medication-log",
      label: "需要纸质表格？查看 A4 服药记录表",
    },
    items: [
      {
        id: "history-current",
        label: "核对目前仍在服用的处方药、非处方药和日常补剂，记清药名、规格与平时用法",
      },
      {
        id: "history-log",
        label: "带上近期服药记录（纸质表或手机手帐），分开对照原定计划时间与实际服用时间",
      },
      {
        id: "history-temporary",
        label: "整理近期停用或临时加用过的药物（含外用药、中成药或偶发随手记的临时用药）",
      },
    ],
  },
  {
    id: "adjustment-dates",
    step: "02",
    title: "找出已知调整日期",
    summary: "如果中途换过药、改过用量或调整过时段，提前翻出大致日期和前后对照。",
    guideLink: {
      href: "/features/medication/#history",
      label: "查看如何在萱草日签回看计划改动经过",
    },
    items: [
      {
        id: "adjust-date",
        label: "标出上次复诊或最近一次调整药名、剂量、服用时段的具体日期",
      },
      {
        id: "adjust-diff",
        label: "核对调整前后的旧安排与新安排，方便说明何时起改变以及当时的安排",
      },
      {
        id: "adjust-exceptions",
        label: "记清近期曾有漏服、改时或暂停的大致日期，避免现场只凭印象回忆",
      },
    ],
  },
  {
    id: "existing-materials",
    step: "03",
    title: "清点已有资料",
    summary: "把就诊证件、既往检查和家人共同维护的记录放在一起，进门就能顺手取出。",
    guideLink: {
      href: "/features/medication/#family",
      label: "帮家人准备资料？查看照护手帐说明",
    },
    items: [
      {
        id: "materials-cards",
        label: "带齐身份证、医保卡或电子医保凭证、就诊卡及本次挂号预约信息",
      },
      {
        id: "materials-reports",
        label: "备好近期化验单、检查报告或影像资料，以及上次病历、处方单或药盒照片",
      },
      {
        id: "materials-family",
        label: "如由家人陪同或轮流照护，提前核对好共同维护的照护记录与交接备注",
      },
    ],
  },
  {
    id: "doctor-questions",
    step: "04",
    title: "记下想问医生的问题",
    summary: "诊室时间通常紧凑，把最想确认的事项提前写在纸上，并留出记录新安排的空白。",
    items: [
      {
        id: "questions-priority",
        label: "把本次最想确认的 1–3 个问题排在最前（例如现有安排是否继续、时段能否简化）",
      },
      {
        id: "questions-daily",
        label: "写下近期在服药时间衔接、漏服处理或日常安排上想请医生确认的疑问",
      },
      {
        id: "questions-followup",
        label: "利用下方手写空白，方便复诊现场记下新的安排和下次复诊时间",
      },
    ],
  },
] as const;

export const totalChecklistItems = checklistSections.reduce(
  (sum, section) => sum + section.items.length,
  0,
);
