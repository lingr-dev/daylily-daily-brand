import Link from "next/link";
import { buttonClass } from "@/components/Button";
import { Container } from "@/components/Container";
import { MiniProgramAccess } from "@/components/MiniProgramAccess";
import { RelatedTools } from "@/components/RelatedTools";
import { careHandoverTool, medicationGuide } from "@/lib/product-pages";
import { buildMetadata } from "@/lib/seo";
import styles from "./care-handover.module.css";

export const metadata = buildMetadata({
  data: {
    meta_title: careHandoverTool.seoTitle,
    meta_description: careHandoverTool.description,
  },
  path: careHandoverTool.path,
});

const factColumns = ["时间", "已发生的事实", "记录人", "备注"] as const;
const pendingColumns = ["待确认事项", "核对时间", "下一位跟进人", "确认"] as const;

const blankFactRows = Array.from({ length: 8 }, (_, index) => index);
const blankPendingRows = Array.from({ length: 5 }, (_, index) => index);

/**
 * 明确标为虚构的「晚班家属接班」示例，仅用于网页展示填写方式，不进入打印件。
 */
const fictionalExample = {
  person: "陈阿姨（虚构）",
  date: "2026 年 12 月 10 日",
  shift: "白班交晚班（08:00 — 19:00）",
  outgoing: "大女儿（白班）",
  incoming: "儿子（晚班）",
  facts: [
    {
      time: "08:15",
      fact: "按计划服用早间示例药品 A（1 片），温水送服，无明显不适",
      recorder: "大女儿",
      note: "原定 08:00，早饭后延后 15 分钟",
    },
    {
      time: "12:30",
      fact: "午间饮水约 200ml，午餐进食约半碗，未出现呛咳",
      recorder: "大女儿",
      note: "饭菜偏清淡，午休约 40 分钟",
    },
    {
      time: "15:10",
      fact: "在家坐姿静息 5 分钟后测得血压 132/82 mmHg",
      recorder: "大女儿",
      note: "随手记下数值，已拍照留存",
    },
    {
      time: "18:00",
      fact: "傍晚示例补剂未服，因老人表示晚饭前略感胃胀而暂缓",
      recorder: "大女儿",
      note: "留给晚班视饭后状态核对",
    },
  ],
  pendingItems: [
    {
      item: "核对晚饭后胃胀是否缓解；如恢复正常，确认是否补记或继续跳过傍晚补剂",
      checkTime: "19:45",
      owner: "儿子（晚班）",
      status: "待确认",
    },
    {
      item: "确认晚间示例药品 B（1 粒）是否已完成服用，并在纸表补记实际服用时间",
      checkTime: "20:30 前",
      owner: "儿子（晚班）",
      status: "待确认",
    },
    {
      item: "核对客厅药盒里示例药品 A 余量是否够用到下周三，不够需提前安排开药",
      checkTime: "21:00 前",
      owner: "儿子（晚班）",
      status: "待确认",
    },
    {
      item: "汇总本周纸质交接表与血压记录，周六上午复诊时一并带上",
      checkTime: "12 月 11 日早班前",
      owner: "大女儿（次日早班）",
      status: "次日跟进",
    },
  ],
} as const;

const usagePoints = [
  {
    title: "已发生事实与待确认事项分开写",
    text: "上半区只记「几点发生了什么、谁记的」，下半区只留「下一位还要核对什么、由谁跟进」。接班家属拿过纸页，不用翻聊天记录，也不用猜哪些事已经做完。",
  },
  {
    title: "未执行或暂缓也要写下原因",
    text: "如果某次用药、补剂或测量因为进食时间、胃口或外出而跳过，写明时间和原因。留空不写时，下一位家人无法判断是「忘了记」还是「没有做」。",
  },
  {
    title: "临时交接用纸表，长期轮班可用照护手帐",
    text: "本页全程免登录、不读取私人手帐，打印后离线填好就能交接。若家人需要长期多人共同维护、回看历史存证和计划变更经过，可按需打开萱草日签微信小程序。",
  },
] as const;

export default function CareHandoverPage() {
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
            <h1 className="mt-4 text-display font-semibold">{careHandoverTool.title}</h1>
            <p className="mt-5 max-w-2xl text-body-lg leading-relaxed text-content-secondary">
              打开就能直接打印一页 A4 空白交接表，离线手写交接时段、已发生的事实及时间、待确认事项和下一位跟进人，填好后直接交给下一位家属。
            </p>
            <p className="mt-3 text-body-sm text-content-secondary">
              全程免登录，不收集填写内容，也不读取任何私人手帐记录。
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#handover-sheet" className={buttonClass("primary")}>
                查看可打印空表
              </a>
              <a href="#handover-example" className={buttonClass("secondary")}>
                看晚班接班示例
              </a>
            </div>
          </div>
        </Container>
      </section>

      <section
        id="handover-sheet"
        aria-labelledby="handover-sheet-title"
        className={`${styles.sheet} scroll-mt-24 border-b border-hair bg-surface-container`}
      >
        <Container className="py-10 md:py-14 print:p-0">
          <div className="mx-auto max-w-3xl print:max-w-none">
            <h2
              id="handover-sheet-title"
              className="text-title-2 font-semibold print:text-xl"
            >
              家庭照护交接表<span className="print:hidden">（可打印空表）</span>
            </h2>
            <p className="mt-3 leading-relaxed text-content-secondary print:hidden">
              把本班交接时段、已发生的事实与时间、尚待确认事项和下一位跟进人写在同一页纸上，方便下一位家属接班时逐项核对。
            </p>
            <p className="mt-2 text-body-sm text-content-secondary print:hidden">
              打开浏览器菜单选择「打印」（电脑上可按 Ctrl+P 或 ⌘P），直接打印为一页 A4 空白表。页面导航与下方虚构示例不会混入打印件。
            </p>

            <div className="mt-6 print:mt-3">
              <div className={styles.metaGrid}>
                <div className={styles.metaRow}>
                  <span className={styles.metaField}>
                    被照护人 <span aria-hidden="true">______________</span>
                  </span>
                  <span className={styles.metaField}>
                    交接日期 <span aria-hidden="true">____ 年 __ 月 __ 日</span>
                  </span>
                </div>
                <div className={styles.metaRow}>
                  <span className={styles.metaField}>
                    交接时段 <span aria-hidden="true">____:____ 至 ____:____</span>
                  </span>
                  <span className={styles.metaField} aria-hidden="true">
                    □ 白班　□ 晚班　□ 其他 ________
                  </span>
                </div>
                <div className={styles.metaRow}>
                  <span className={styles.metaField}>
                    本班交班人 <span aria-hidden="true">____________</span>
                  </span>
                  <span className={styles.metaField}>
                    下一位接班人 <span aria-hidden="true">____________</span>
                  </span>
                </div>
              </div>

              <div className={styles.sectionHeading}>
                <h3 className={styles.sectionHeadingTitle}>一、已发生的事实及时间</h3>
                <span className={styles.sectionHeadingHint}>
                  写明用药、饮水进食、体征或照护情况；未执行请注明原因
                </span>
              </div>
              <table
                aria-label="已发生的事实及时间空表"
                className={`${styles.sheetTable} ${styles.factsTable}`}
              >
                <thead>
                  <tr>
                    {factColumns.map((column) => (
                      <th key={column} scope="col">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {blankFactRows.map((row) => (
                    <tr key={row}>
                      {factColumns.map((column) => (
                        <td key={column} />
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className={styles.sectionHeading}>
                <h3 className={styles.sectionHeadingTitle}>二、待确认事项与下一位跟进人</h3>
                <span className={styles.sectionHeadingHint}>
                  写清下一班还要核对什么、预计时间及负责跟进的人
                </span>
              </div>
              <table
                aria-label="待确认事项与下一位跟进人空表"
                className={`${styles.sheetTable} ${styles.pendingTable}`}
              >
                <thead>
                  <tr>
                    {pendingColumns.map((column) => (
                      <th key={column} scope="col">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {blankPendingRows.map((row) => (
                    <tr key={row}>
                      <td />
                      <td />
                      <td />
                      <td className={styles.checkCell} aria-hidden="true">
                        □
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className={styles.noteBox}>
                交接补充备注：
              </div>

              <p className={styles.signOff}>
                <span>
                  交班签字 <span aria-hidden="true">____________</span>
                </span>
                <span>
                  交接时间 <span aria-hidden="true">____:____</span>
                </span>
                <span>
                  接班确认 <span aria-hidden="true">____________</span>
                </span>
              </p>
            </div>

            <p className="mt-4 text-body-sm text-content-secondary print:mt-3 print:text-xs">
              本表用于整理已确认的照护事实与待核对事项，未填写不代表未发生；用药或护理调整请遵循医生或药师指导。
            </p>
            <p className="mt-4 text-body-sm text-content-secondary print:hidden">
              模板更新于 <time dateTime="2026-12-10">2026 年 12 月 10 日</time>
            </p>
            <p className="mt-2 hidden text-xs print:block">
              萱草日签 · www.lingerer.cn/tools/care-handover/
            </p>
          </div>
        </Container>
      </section>

      <section
        id="handover-example"
        aria-labelledby="handover-example-title"
        className="scroll-mt-24 border-b border-hair py-10 md:py-14 print:hidden"
      >
        <Container>
          <div className="mx-auto max-w-3xl">
            <span className="inline-flex items-center rounded-pill bg-sand-wash px-3 py-1 text-caption font-medium text-brand-deep">
              虚构填写示例 · 非真实记录 · 不进入打印件
            </span>
            <h2 id="handover-example-title" className="mt-3 text-title-2 font-semibold">
              填写示例：晚班家属接班（虚构数据）
            </h2>
            <p className="mt-3 leading-relaxed text-content-secondary">
              以下为完全虚构的示范数据，模拟白班大女儿在 19:00 把纸表交给晚班儿子时的写法。接班家属可以按模块快速核对上一班已发生的事实、当前待确认事项与对应跟进人。
            </p>

            <div className="mt-6 rounded-card border border-sand bg-surface-container p-5 sm:p-6">
              <dl className="grid gap-3 border-b border-hair pb-5 text-body-sm sm:grid-cols-2">
                <div>
                  <dt className="text-content-secondary">被照护人</dt>
                  <dd className="mt-0.5 font-medium text-content-primary">{fictionalExample.person}</dd>
                </div>
                <div>
                  <dt className="text-content-secondary">交接日期</dt>
                  <dd className="mt-0.5 font-medium text-content-primary">{fictionalExample.date}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-content-secondary">交接时段</dt>
                  <dd className="mt-0.5 font-medium text-content-primary">{fictionalExample.shift}</dd>
                </div>
                <div>
                  <dt className="text-content-secondary">本班交班人</dt>
                  <dd className="mt-0.5 font-medium text-content-primary">{fictionalExample.outgoing}</dd>
                </div>
                <div>
                  <dt className="text-content-secondary">下一位接班人</dt>
                  <dd className="mt-0.5 font-medium text-content-primary">{fictionalExample.incoming}</dd>
                </div>
              </dl>

              <div className="mt-6">
                <h3 className="text-h2 font-semibold text-content-primary">
                  一、上一位已记录的事实及时间
                </h3>

                <ul className="mt-3 grid gap-3 md:hidden">
                  {fictionalExample.facts.map((entry) => (
                    <li
                      key={`${entry.time}-${entry.fact}`}
                      className="rounded-md border border-hair bg-surface-base p-3.5 text-body-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-brand-deep">{entry.time}</span>
                        <span className="text-caption text-content-secondary">
                          记录人：{entry.recorder}
                        </span>
                      </div>
                      <p className="mt-1.5 leading-relaxed text-content-primary">{entry.fact}</p>
                      <p className="mt-1 text-caption text-content-secondary">备注：{entry.note}</p>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 hidden overflow-x-auto md:block">
                  <table className="w-full border-collapse text-left text-body-sm">
                    <thead>
                      <tr className="border-b border-hair bg-surface-base text-content-secondary">
                        <th scope="col" className="w-20 px-3 py-2 font-medium">时间</th>
                        <th scope="col" className="px-3 py-2 font-medium">已发生的事实</th>
                        <th scope="col" className="w-24 px-3 py-2 font-medium">记录人</th>
                        <th scope="col" className="w-44 px-3 py-2 font-medium">备注</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fictionalExample.facts.map((entry) => (
                        <tr key={`${entry.time}-${entry.fact}`} className="border-b border-hair align-top">
                          <td className="px-3 py-2.5 font-medium text-brand-deep">{entry.time}</td>
                          <td className="px-3 py-2.5 leading-relaxed text-content-primary">{entry.fact}</td>
                          <td className="px-3 py-2.5 text-content-body">{entry.recorder}</td>
                          <td className="px-3 py-2.5 text-content-secondary">{entry.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-7">
                <h3 className="text-h2 font-semibold text-content-primary">
                  二、尚待确认事项与负责跟进的人
                </h3>

                <ul className="mt-3 grid gap-3 md:hidden">
                  {fictionalExample.pendingItems.map((task) => (
                    <li
                      key={`${task.checkTime}-${task.item}`}
                      className="rounded-md border border-hair bg-surface-base p-3.5 text-body-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-content-primary">
                          跟进人：{task.owner}
                        </span>
                        <span className="rounded-pill bg-sand-wash px-2.5 py-0.5 text-caption font-medium text-brand-deep">
                          {task.status}
                        </span>
                      </div>
                      <p className="mt-1.5 leading-relaxed text-content-primary">{task.item}</p>
                      <p className="mt-1 text-caption text-content-secondary">
                        预计核对时间：{task.checkTime}
                      </p>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 hidden overflow-x-auto md:block">
                  <table className="w-full border-collapse text-left text-body-sm">
                    <thead>
                      <tr className="border-b border-hair bg-surface-base text-content-secondary">
                        <th scope="col" className="px-3 py-2 font-medium">待确认事项</th>
                        <th scope="col" className="w-32 px-3 py-2 font-medium">核对时间</th>
                        <th scope="col" className="w-32 px-3 py-2 font-medium">下一位跟进人</th>
                        <th scope="col" className="w-24 px-3 py-2 font-medium">状态</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fictionalExample.pendingItems.map((task) => (
                        <tr key={`${task.checkTime}-${task.item}`} className="border-b border-hair align-top">
                          <td className="px-3 py-2.5 leading-relaxed text-content-primary">{task.item}</td>
                          <td className="px-3 py-2.5 text-content-body">{task.checkTime}</td>
                          <td className="px-3 py-2.5 font-medium text-content-primary">{task.owner}</td>
                          <td className="px-3 py-2.5 text-brand-deep">{task.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-6 rounded-md border-l-2 border-sand bg-sand-wash px-4 py-3.5 text-body-sm leading-relaxed text-content-body">
                <p className="font-semibold text-content-primary">晚班接班快速核对</p>
                <p className="mt-1">
                  接班人（儿子）拿到纸表后，可直接确认白班大女儿记录的 4 项事实与时间（含 18:00 傍晚补剂因胃胀暂缓），并按顺序跟进当晚 19:45、20:30 前、21:00 前 3 件待确认事项；第 4 项复诊汇总则已明确交由次日早班（大女儿）跟进。
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="usage-guide-title" className="border-b border-hair py-10 md:py-14 print:hidden">
        <Container>
          <div className="mx-auto max-w-3xl">
            <h2 id="usage-guide-title" className="text-title-2 font-semibold">
              使用这张交接表的三个习惯
            </h2>
            <div className="mt-6 grid gap-6">
              {usagePoints.map((point) => (
                <div key={point.title} className="border-b border-hair pb-6 last:border-b-0 last:pb-0">
                  <h3 className="text-h2 font-semibold text-content-primary">{point.title}</h3>
                  <p className="mt-2 leading-relaxed text-content-secondary">{point.text}</p>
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
                href="/#details"
                className="font-medium text-brand-deep underline underline-offset-4"
              >
                了解萱草日签「照护手帐」
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <RelatedTools currentPath={careHandoverTool.path} />

      <MiniProgramAccess
        qrSrc="/assets/qrcode-public-intro.png"
        qrAlt="萱草日签微信小程序码"
        description="纸质交接表无需登录，可随时直接打印使用。如果家人需要长期多人共同记录、按授权范围帮家人代记并回看历史存证，可用微信扫码或搜索「萱草日签」打开同名小程序。"
      />
    </>
  );
}
