export const homeCopy = {
  title: "你和家人的健康手帐",
  seoTitle: "萱草日签 | 你和家人的健康手帐（用药计划与服药记录）",
  description:
    "萱草日签是你和家人的健康手帐。支持个人、照护与交换三类手帐，整理已有规律计划、随手记下计划外用药、回看安排变化与历史存证。",
};

export const toolsIndex = {
  path: "/tools/",
  navLabel: "免费工具",
  title: "免费用药与家庭照护打印工具",
  seoTitle: "免费用药与照护打印工具（免登录、A4 可打印）",
  description:
    "免登录直接使用的四款 A4 可打印与本地整理工具：服药记录日表/周表、家庭照护交接表、复诊准备清单与用药安排时间轴。所有填写均在浏览器本地完成，不上传输入内容。",
} as const;

export const medicationGuide = {
  path: "/features/medication/",
  navLabel: "用药指南",
  toolLabel: "服药记录表（日表/周表）",
  footerLabel: "服药记录表与用药指南",
  title: "用药计划与服药记录",
  seoTitle: "服药记录表（A4 可打印）与用药记录指南",
  description:
    "按起始日期生成可打印的 A4 服药记录日表或周表，分开记下计划时间和实际服用时间。查看填写示例，了解如何帮家人留记录、在萱草日签回看旧记录。",
  toolSummary:
    "按起始日期生成可打印的 A4 服药记录日表或周表，把原定计划时间与实际服用时间分开留痕，附填写示例与指南。",
  sceneLabel: "日常服药登记",
};

export const careHandoverTool = {
  path: "/tools/care-handover/",
  navLabel: "家庭照护交接表",
  footerLabel: "家庭照护交接表",
  title: "家庭照护交接表",
  seoTitle: "家庭照护交接表（A4 可打印空表）与晚班接班示例",
  description:
    "免登录直接打印一页 A4 空白家庭照护交接表，离线手写交接时段、已发生的事实及时间、待确认事项与下一位跟进人。附晚班家属接班虚构示例与萱草日签小程序入口。",
  toolSummary:
    "免登录打印一页 A4 家庭照护交接空表，手写交接时段、已发生事实、待确认事项与接班人，适合家人轮流照护。",
  sceneLabel: "多人轮流照护",
};

export const visitChecklist = {
  path: "/tools/visit-checklist/",
  navLabel: "复诊准备清单",
  footerLabel: "复诊准备清单",
  title: "复诊准备清单",
  seoTitle: "复诊准备清单（可勾选、A4 可打印）",
  description:
    "复诊前逐项核对已有用药历史、已知调整日期、已备资料和想问医生的问题。无需登录，支持网页勾选、重置和 A4 打印，纸面留出手写位置。",
  toolSummary:
    "复诊前逐项核对已有用药历史、已知调整日期、已备资料和想问医生的问题，支持网页勾选、一键重置与 A4 打印。",
  sceneLabel: "复诊前资料整理",
};

export const medicationTimelineTool = {
  path: "/tools/medication-timeline/",
  navLabel: "用药安排时间轴",
  footerLabel: "用药安排时间轴",
  title: "用药安排时间轴",
  seoTitle: "用药安排时间轴（浏览器本地整理与 A4 打印）",
  description:
    "在浏览器本地把已有的不同阶段用药安排按起止日期排成可查看、可打印的时间轴。支持添加、编辑、删除与一键清空，重叠阶段按原输入并列保留，不上传、不留存输入内容。",
  toolSummary:
    "在浏览器本地把不同阶段的既有用药安排按起止日期排成时间轴并打印 A4，重叠阶段按原输入并列保留，刷新即清空。",
  sceneLabel: "阶段调整梳理",
};

export type PublicToolEntry = {
  path: string;
  navLabel: string;
  footerLabel: string;
  title: string;
  summary: string;
  sceneLabel: string;
};

/** 导航、页脚、/tools/ 枢纽页与工具互链共用同一份清单，避免漏挂入口。 */
export const publicTools: readonly PublicToolEntry[] = [
  {
    path: medicationGuide.path,
    navLabel: medicationGuide.toolLabel,
    footerLabel: medicationGuide.footerLabel,
    title: medicationGuide.title,
    summary: medicationGuide.toolSummary,
    sceneLabel: medicationGuide.sceneLabel,
  },
  {
    path: careHandoverTool.path,
    navLabel: careHandoverTool.navLabel,
    footerLabel: careHandoverTool.footerLabel,
    title: careHandoverTool.title,
    summary: careHandoverTool.toolSummary,
    sceneLabel: careHandoverTool.sceneLabel,
  },
  {
    path: visitChecklist.path,
    navLabel: visitChecklist.navLabel,
    footerLabel: visitChecklist.footerLabel,
    title: visitChecklist.title,
    summary: visitChecklist.toolSummary,
    sceneLabel: visitChecklist.sceneLabel,
  },
  {
    path: medicationTimelineTool.path,
    navLabel: medicationTimelineTool.navLabel,
    footerLabel: medicationTimelineTool.footerLabel,
    title: medicationTimelineTool.title,
    summary: medicationTimelineTool.toolSummary,
    sceneLabel: medicationTimelineTool.sceneLabel,
  },
];
