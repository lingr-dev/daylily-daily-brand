import Link from "next/link";
import { buttonClass } from "@/components/Button";
import { Container } from "@/components/Container";
import { MiniProgramAccess } from "@/components/MiniProgramAccess";
import { RelatedTools } from "@/components/RelatedTools";
import {
  careHandoverTool,
  medicationGuide,
  medicationTimelineTool,
} from "@/lib/product-pages";
import { buildMetadata } from "@/lib/seo";
import { MedicationTimelineTool } from "./MedicationTimelineTool";
import {
  FICTIONAL_EXAMPLE_PHASES,
  buildMedicationTimeline,
  formatOverlapSpan,
  formatPhaseDateRange,
} from "./medication-timeline";
import styles from "./medication-timeline.module.css";

export const metadata = buildMetadata({
  data: {
    meta_title: medicationTimelineTool.seoTitle,
    meta_description: medicationTimelineTool.description,
  },
  path: medicationTimelineTool.path,
});

const staticExampleTimeline = buildMedicationTimeline(FICTIONAL_EXAMPLE_PHASES);

const usageNotes = [
  {
    title: "把散落的阶段起止日期排在一张纸上",
    text: "复诊或与家人沟通过去几个月的用药变化时，纸质单据、备忘录和聊天记录常常分散在各处。把已确认的阶段名称与起止日期依次录入，即可按时间先后排成清晰的时间轴，方便随时核对或打印带去复诊。",
  },
  {
    title: "排序清晰、重叠按原输入保留、异常日期即时提示",
    text: "无论录入先后顺序如何，时间轴都会按起始日期升序排列；起始日期相同或日期重叠的阶段会严格按原输入顺序并列保留，不擅自合并或改动；未填写结束日期的阶段标记为持续中；若结束日期早于起始日期，会立刻提示核对。",
  },
  {
    title: "全程仅在本地浏览器内存中整理，不留存不外传",
    text: "本页免登录，不把输入写入网址、不写入浏览器本地存储，也不会在本页加载第三方统计脚本。刷新或关闭页面后，已填内容会自动消失。如果需要长期保留计划变更历史、跨设备查看或与家人协作，可按需使用萱草日签微信小程序。",
  },
] as const;

export default function MedicationTimelinePage() {
  return (
    <>
      <section className="border-b border-hair bg-sand-wash py-12 md:py-section print:hidden">
        <Container>
          <div className="max-w-3xl">
            <Link
              href="/"
              className="inline-block text-body-sm font-medium text-brand-deep underline underline-offset-4"
            >
              萱草日签健康手帐
            </Link>
            <h1 className="mt-4 text-display font-semibold">
              {medicationTimelineTool.title}
            </h1>
            <p className="mt-5 max-w-2xl text-body-lg leading-relaxed text-content-secondary">
              把已有的不同阶段用药安排按起止日期排成一张可查看、可打印的时间轴。支持随时添加、修改、删除与一键清空，重叠阶段按原输入并列保留。
            </p>
            <p className="mt-3 text-body-sm text-content-secondary">
              纯浏览器内存运行：不写网址、不存本地缓存、不上传服务器，本页不加载第三方统计脚本，刷新页面即清空。
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#timeline-workspace" className={buttonClass("primary")}>
                开始整理时间轴
              </a>
              <a href="#timeline-example" className={buttonClass("secondary")}>
                查看虚构排期示例
              </a>
            </div>
          </div>
        </Container>
      </section>

      <section
        id="timeline-workspace"
        aria-labelledby="timeline-workspace-title"
        className={`${styles.sheet} scroll-mt-24 border-b border-hair bg-surface-container`}
      >
        <Container className="py-10 md:py-14 print:p-0">
          <div className="mx-auto max-w-3xl print:max-w-none">
            <MedicationTimelineTool />

            <noscript>
              <p className="mt-4 rounded-md border border-hair bg-surface-base p-3.5 text-body-sm text-content-secondary print:hidden">
                当前浏览器未启用 JavaScript，暂无法交互添加阶段。你仍可查看下方的静态说明与虚构示例，或启用 JavaScript 后在本地整理并打印自己的时间轴。
              </p>
            </noscript>

            <p className="mt-4 text-body-sm text-content-secondary print:hidden">
              工具更新于 <time dateTime="2026-12-10">2026 年 12 月 10 日</time>
            </p>
            <p className="mt-2 hidden text-xs print:block">
              萱草日签 · www.lingerer.cn/tools/medication-timeline/
            </p>
          </div>
        </Container>
      </section>

      <section
        id="timeline-example"
        aria-labelledby="timeline-example-title"
        className="scroll-mt-24 border-b border-hair py-10 md:py-14 print:hidden"
      >
        <Container>
          <div className="mx-auto max-w-3xl">
            <span className="inline-flex items-center rounded-pill bg-sand-wash px-3 py-1 text-caption font-medium text-brand-deep">
              虚构排期示例 · 非真实记录 · 不进入打印件
            </span>
            <h2
              id="timeline-example-title"
              className="mt-3 text-title-2 font-semibold"
            >
              排期效果示例（虚构阶段名称）
            </h2>
            <p className="mt-3 leading-relaxed text-content-secondary">
              以下为完全虚构的示范数据，用来演示「重叠阶段并列保留」「同日起始保持原输入顺序」与「未设结束日期（持续中）」在时间轴中的呈现方式。你可以直接在上方点击「填入虚构示例」试用编辑与打印。
            </p>

            <div className="mt-6 rounded-card border border-sand bg-surface-container p-5 sm:p-6">
              {staticExampleTimeline.axis && (
                <div className={styles.axisHeader}>
                  <span>{staticExampleTimeline.axis.minIso}</span>
                  {staticExampleTimeline.axis.midIso && (
                    <span className={styles.axisTickMid}>
                      {staticExampleTimeline.axis.midIso}
                    </span>
                  )}
                  <span className={styles.axisTickEnd}>
                    {staticExampleTimeline.axis.maxKnownIso} → 持续中
                  </span>
                </div>
              )}

              <ol className={styles.trackList}>
                {staticExampleTimeline.items.map((item) => {
                  const barClass = [
                    styles.trackBar,
                    item.displayIndex % 2 === 0 ? styles.trackBarAlt : "",
                    item.isOngoing ? styles.trackBarOngoing : "",
                  ]
                    .filter(Boolean)
                    .join(" ");

                  return (
                    <li key={item.id} className={styles.trackRow}>
                      <div className={styles.trackMeta}>
                        <span className={styles.trackTitle}>
                          {item.displayIndex}. {item.name}
                        </span>
                        <span className={styles.trackDates}>
                          {formatPhaseDateRange(item)}
                          {item.durationDays !== null
                            ? ` · 共 ${item.durationDays} 天`
                            : ""}
                        </span>
                      </div>
                      <div className={styles.trackRail} aria-hidden="true">
                        <div
                          className={barClass}
                          style={{
                            left: `${item.barLeftPct}%`,
                            width: `${item.barWidthPct}%`,
                          }}
                        >
                          {item.isOngoing && (
                            <span className={styles.ongoingArrow}>持续中 →</span>
                          )}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>

              {staticExampleTimeline.overlaps.length > 0 && (
                <div className="mt-5 rounded-md border-l-2 border-sand bg-sand-wash px-4 py-3 text-body-sm leading-relaxed text-content-body">
                  <p className="font-semibold text-content-primary">
                    示例说明：重叠与同日起始如何呈现
                  </p>
                  <p className="mt-1">
                    示例中包含 {staticExampleTimeline.overlaps.length} 组重叠区间（例如「
                    {staticExampleTimeline.overlaps[0].firstName}」与「
                    {staticExampleTimeline.overlaps[0].secondName}」在{" "}
                    {formatOverlapSpan(staticExampleTimeline.overlaps[0])} 并行），以及 2026-02-01 同日起始的两个阶段。工具按原输入顺序并列保留，不做任何临床推断或调整建议。
                  </p>
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="timeline-guide-title"
        className="border-b border-hair py-10 md:py-14 print:hidden"
      >
        <Container>
          <div className="mx-auto max-w-3xl">
            <h2 id="timeline-guide-title" className="text-title-2 font-semibold">
              使用说明与隐私边界
            </h2>
            <div className="mt-6 grid gap-6">
              {usageNotes.map((note) => (
                <div
                  key={note.title}
                  className="border-b border-hair pb-6 last:border-b-0 last:pb-0"
                >
                  <h3 className="text-h2 font-semibold text-content-primary">
                    {note.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-content-secondary">
                    {note.text}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-6 text-body-sm">
              <Link
                href={medicationGuide.path}
                className="font-medium text-brand-deep underline underline-offset-4"
              >
                查看用药计划与服药记录指南
              </Link>
              <Link
                href={careHandoverTool.path}
                className="font-medium text-brand-deep underline underline-offset-4"
              >
                打印家庭照护交接表
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <RelatedTools currentPath={medicationTimelineTool.path} />

      <MiniProgramAccess
        qrSrc="/assets/qrcode-medication-guide.png"
        qrAlt="萱草日签用药指引小程序码"
        description="临时整理时间轴无需登录，刷新页面即自动清空。如果需要长期保留用药计划改动经过、回看历史存证或与家人共用照护手帐，可用微信扫码或搜索「萱草日签」打开同名小程序。"
      />
    </>
  );
}
