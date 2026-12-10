import Link from "next/link";
import { buttonClass } from "@/components/Button";
import { Container } from "@/components/Container";
import { MiniProgramAccess } from "@/components/MiniProgramAccess";
import { RelatedTools } from "@/components/RelatedTools";
import { medicationGuide, visitChecklist } from "@/lib/product-pages";
import { buildMetadata } from "@/lib/seo";
import { VisitChecklistSheet } from "./VisitChecklistSheet";

export const metadata = buildMetadata({
  data: {
    meta_title: visitChecklist.seoTitle,
    meta_description: visitChecklist.description,
  },
  path: visitChecklist.path,
});

const relatedGuides = [
  {
    title: "先备一份近期服药记录表",
    text: "如果平时还没留文字记录，可以先打印一页 A4 服药记录空表，把已确认的计划时间和实际服用时间分开记，复诊前直接带去核对。",
    href: `${medicationGuide.path}#medication-log`,
    linkLabel: "打开 A4 服药记录表",
  },
  {
    title: "计划调过多次，怎样翻出当时安排",
    text: "在萱草日签里调整计划后，旧记录仍保留当时的背景，并能用清晰中文对照改动经过，复诊前翻看调整日期更省心。",
    href: `${medicationGuide.path}#history`,
    linkLabel: "了解怎样回看旧记录",
  },
  {
    title: "多人陪诊或轮流照护怎么核对",
    text: "帮父母或家人准备复诊资料时，可以通过照护手帐区分服药人与记录人，提前看清近期交接情况，不必临时翻聊天记录。",
    href: `${medicationGuide.path}#family`,
    linkLabel: "查看家庭照护说明",
  },
] as const;

export default function VisitChecklistPage() {
  return (
    <>
      <section className="border-b border-hair bg-sand-wash py-12 md:py-section">
        <Container>
          <div className="max-w-3xl">
            <Link
              href="/"
              className="inline-block text-body-sm font-medium text-brand-deep underline underline-offset-4"
            >
              萱草日签健康手帐
            </Link>
            <h1 className="mt-4 text-display font-semibold">{visitChecklist.title}</h1>
            <p className="mt-5 max-w-2xl text-body-lg leading-relaxed text-content-secondary">
              复诊前逐项清点用药历史、已知调整日期、已备资料和想问医生的问题。无需登录，也不在网页填写健康正文；可直接勾选核对，或打印成一页 A4 清单带去诊室手写补充。
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#visit-checklist" className={buttonClass("primary")}>
                开始核对清单
              </a>
              <Link href={medicationGuide.path} className={buttonClass("secondary")}>
                查看用药记录指南
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <VisitChecklistSheet />

      <Container className="py-10 md:py-14">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-title-2 font-semibold">配合用药记录指南一起准备</h2>
          <p className="mt-3 leading-relaxed text-content-secondary">
            本清单只帮你清点已有资料、减少遗漏。如果需要补齐服药记录、回看计划变化或与家人同步照护信息，可以直接参考现有指南。
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {relatedGuides.map((guide) => (
              <div
                key={guide.href}
                className="flex flex-col justify-between rounded-card border border-hair bg-surface-container p-5"
              >
                <div>
                  <h3 className="text-h2 font-semibold text-content-primary">{guide.title}</h3>
                  <p className="mt-2 text-body-sm leading-relaxed text-content-secondary">
                    {guide.text}
                  </p>
                </div>
                <Link
                  href={guide.href}
                  className="mt-4 inline-block text-body-sm font-medium text-brand-deep underline underline-offset-4"
                >
                  {guide.linkLabel}
                </Link>
              </div>
            ))}
          </div>

          <p className="mt-8 text-body-sm text-content-secondary">
            萱草日签用于整理已有安排和实际记录，本页仅协助复诊前清点资料，不提供医学诊断或用药建议。涉及诊疗与调整，请遵循医生或药师的指导。
          </p>
        </div>
      </Container>

      <RelatedTools currentPath={visitChecklist.path} />

      <MiniProgramAccess
        qrSrc="/assets/qrcode-medication-guide.png"
        qrAlt="萱草日签用药指引小程序码"
        description="复诊后如果想持续保存规律计划、服药记录与计划变动经过，可用微信扫描小程序码打开萱草日签，或在微信「搜一搜」输入「萱草日签」。"
      />
    </>
  );
}
