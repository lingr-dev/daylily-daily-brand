import Link from "next/link";
import { buttonClass } from "@/components/Button";
import { Container } from "@/components/Container";
import { MiniProgramAccess } from "@/components/MiniProgramAccess";
import { medicationGuide } from "@/lib/product-pages";
import { buildMetadata } from "@/lib/seo";
import styles from "./medication-log.module.css";

export const metadata = buildMetadata({
  data: {
    meta_title: medicationGuide.seoTitle,
    meta_description: medicationGuide.description,
  },
  path: medicationGuide.path,
});

const topics = [
  {
    id: "plan",
    title: "整理已有的规律计划",
    text: "把已经确认的用药计划写进手帐，记清药品名称和服用时间。在「计划档案」里按状态查看或筛选，收到新的用药安排后随时调整，并保留每次变动的经过。",
  },
  {
    id: "record",
    title: "留下实际的服药记录",
    text: "按已有计划完成一次服药后，可以在今日手帐就地确认，或记明未执行原因；回看时分开核对原定时间与实际记录。",
    detail: "没有规律计划时，也能用「随手记」直接记一笔计划外用药，写明药品名称与实际服用时间，即时入账并获得保存回执。",
  },
  {
    id: "history",
    title: "计划变了，怎样回看旧记录",
    text: "假如一份计划从早饭后调整到晚饭后，回看调整前的关联记录时，仍可看到当时对应的安排，并在改动详情里用清晰中文核对前后差异。在「历史存证」中还可按关键词搜索、筛选并加载更早记录。",
  },
  {
    id: "family",
    title: "在授权范围内帮家人记录，或与亲友互伴",
    text: "新建「照护手帐」时，先明确在帮哪位家人以及可查看、代记的范围，支持为还没用微信的家人代管；代记时，实际服药的人与帮忙记录的人各自有据可查。如果希望与亲友各自记账并互相鼓励，也可以新建「交换手帐」，只读互见、互不越界。",
  },
] as const;

const logColumns = ["日期", "药品与用量", "计划时间", "实际服用时间", "状态", "备注"];
const blankRows = Array.from({ length: 12 }, (_, index) => index);

export default function MedicationPage() {
  return (
    <>
      <section className="border-b border-hair bg-sand-wash py-12 md:py-section">
        <Container>
          <div className="max-w-3xl">
            <Link href="/" className="inline-block text-body-sm font-medium text-brand-deep underline underline-offset-4">
              萱草日签健康手帐
            </Link>
            <h1 className="mt-4 text-display font-semibold">{medicationGuide.title}</h1>
            <p className="mt-5 max-w-2xl text-body-lg leading-relaxed text-content-secondary">
              把已经确认的用药安排和实际服药情况分开记。以后时间或用量有变化，还可以回头核对当时的安排与记录。
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#medication-log" className={buttonClass("primary")}>查看可打印记录表</a>
              <a href="#cta" className={buttonClass("secondary")}>查看小程序码</a>
            </div>
          </div>
        </Container>
      </section>

      <section
        id="medication-log"
        aria-labelledby="medication-log-title"
        className={`${styles.sheet} scroll-mt-24 border-b border-hair bg-surface-container`}
      >
        <Container className="py-10 md:py-14 print:p-0">
          <div className="mx-auto max-w-3xl print:max-w-none">
            <h2 id="medication-log-title" className="text-title-2 font-semibold">
              服药记录表<span className="print:hidden">（可打印）</span>
            </h2>
            <p className="mt-3 leading-relaxed text-content-secondary print:hidden">
              每次服药留一行。把已确认的计划时间和实际服用时间分开记。没有预先安排时，计划时间可以留空。
              帮家人记录时，可在备注里写下记录人和需要交接的情况。
            </p>
            <p className="mt-3 text-body-sm text-content-secondary print:hidden">
              打开浏览器菜单选择「打印」。电脑上也可按 Ctrl+P 或 ⌘P，预览一页 A4 空表。
            </p>

            <div className="mt-6">
              <p className={styles.paperFields}>
                <span>服药人 <span aria-hidden="true">____________</span></span>
                <span>
                  记录日期 <span aria-hidden="true">____________ 至 ____________</span>
                </span>
              </p>
              <table aria-label="服药记录空表" className={styles.logTable}>
                <thead>
                  <tr>
                    {logColumns.map((column) => <th key={column} scope="col">{column}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {blankRows.map((row) => (
                    <tr key={row}>
                      {logColumns.map((column) => <td key={column} />)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-body-sm text-content-secondary">
              状态可记「已服」或「未服」。如未服，实际服用时间留空，原因可写在备注里。
            </p>
            <div className="mt-5 border-l-2 border-hair pl-4 text-body-sm leading-relaxed text-content-secondary print:hidden">
              <h3 className="font-semibold text-content-primary">填写示例（合成数据）</h3>
              <p className="mt-1">
                12 月 8 日，示例药品 A，共 1 片。计划 08:00，实际 08:10，状态已服。备注可写「家人代记」。
              </p>
            </div>
            <p className="mt-5 text-body-sm text-content-secondary print:hidden">
              模板更新于 <time dateTime="2026-12-08">2026 年 12 月 8 日</time>
            </p>
            <p className="mt-4 hidden text-body-sm print:block">
              萱草日签 · www.lingerer.cn/features/medication/
            </p>
          </div>
        </Container>
      </section>

      <Container className="py-10 md:py-14">
        <div className="grid gap-8 lg:grid-cols-[15rem_1fr] lg:gap-14">
          <nav aria-label="用药指南目录" className="lg:sticky lg:top-24 lg:self-start">
            <ul className="grid gap-2 rounded-card border border-hair bg-surface-container p-4">
              <li>
                <a href="#medication-log" className="block rounded-md px-2 py-2 text-body-sm text-content-secondary hover:bg-sand-wash hover:text-content-primary">
                  服药记录表（可打印）
                </a>
              </li>
              {topics.map(({ id, title }) => (
                <li key={id}>
                  <a href={`#${id}`} className="block rounded-md px-2 py-2 text-body-sm text-content-secondary hover:bg-sand-wash hover:text-content-primary">
                    {title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="max-w-3xl">
            {topics.map((topic) => (
              <section key={topic.id} id={topic.id} className="scroll-mt-24 border-b border-hair py-6 first:pt-0">
                <h2 className="text-title-2 font-semibold">{topic.title}</h2>
                <p className="mt-3 leading-relaxed text-content-secondary">{topic.text}</p>
                {"detail" in topic && (
                  <p className="mt-3 leading-relaxed text-content-secondary">{topic.detail}</p>
                )}
              </section>
            ))}
            <p className="mt-6 text-body-sm text-content-secondary">
              萱草日签用于整理已有安排和实际记录。涉及用药或调整，请遵循医生或药师的指导。
            </p>
          </div>
        </div>
      </Container>

      <MiniProgramAccess
        qrSrc="/assets/qrcode-medication-guide.png"
        qrAlt="萱草日签用药指引小程序码"
        description="用微信扫描小程序码，直接打开萱草日签用药指引页；也可以在微信「搜一搜」输入「萱草日签」进入同名小程序。"
      />
    </>
  );
}
