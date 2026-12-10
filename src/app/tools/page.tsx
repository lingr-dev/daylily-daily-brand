import Link from "next/link";
import { Container } from "@/components/Container";
import { MiniProgramAccess } from "@/components/MiniProgramAccess";
import { publicTools, toolsIndex } from "@/lib/product-pages";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  data: {
    meta_title: toolsIndex.seoTitle,
    meta_description: toolsIndex.description,
  },
  path: toolsIndex.path,
});

const usagePrinciples = [
  {
    title: "免登录，打开即用、即打即走",
    text: "四款工具都不需要注册账号或绑定微信。按当天的需要选一张表，在浏览器里生成或勾选后即可直接打印 A4 纸面使用。",
  },
  {
    title: "仅在浏览器本地处理，不上传输入内容",
    text: "无论是起始日期、清单勾选状态还是阶段时间轴条目，都只在当前页面内存里处理，不写入云端，也不向第三方分析服务发送健康内容。",
  },
  {
    title: "只整理已有事实，不替代医疗判断",
    text: "每款工具都用于记录已经确认的安排与事实，不提供医学诊断、用药建议或剂量调整判断。涉及诊疗与方案调整，请遵循医生或药师的指导。",
  },
] as const;

export default function ToolsIndexPage() {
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
            <h1 className="mt-4 text-display font-semibold">{toolsIndex.title}</h1>
            <p className="mt-5 max-w-2xl text-body-lg leading-relaxed text-content-secondary">
              不用先注册账号，也不用急着建电子手帐。把日常服药登记、家人轮班交接、复诊前清点资料和阶段安排梳理，拆成四张可直接打印 A4 的轻量工具页。
            </p>
          </div>
        </Container>
      </section>

      <section aria-labelledby="tools-catalog-heading" className="py-12 md:py-section">
        <Container>
          <div className="max-w-3xl">
            <h2 id="tools-catalog-heading" className="text-title-2 font-semibold">
              按场景选择要用的工具
            </h2>
            <p className="mt-3 leading-relaxed text-content-secondary">
              四款工具覆盖个人日常服药、家庭多人照护、复诊资料准备与长期方案回顾，可单独使用，也可以配合萱草日签小程序持续留档。
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {publicTools.map((tool) => (
              <article
                key={tool.path}
                className="flex flex-col justify-between rounded-card border border-hair bg-surface-container p-6 transition-colors hover:border-sand"
              >
                <div>
                  <p className="text-caption font-medium text-brand-deep">
                    {tool.sceneLabel}
                  </p>
                  <h3 className="mt-2 text-title-3 font-semibold text-content-primary">
                    <Link
                      href={tool.path}
                      className="transition-colors hover:text-brand-deep"
                    >
                      {tool.footerLabel}
                    </Link>
                  </h3>
                  <p className="mt-3 text-body-sm leading-relaxed text-content-secondary">
                    {tool.summary}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-hair">
                  <Link
                    href={tool.path}
                    className="inline-block text-body-sm font-medium text-brand-deep underline underline-offset-4"
                  >
                    打开{tool.navLabel}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="tools-principles-heading"
        className="border-t border-hair bg-surface-container py-12 md:py-section"
      >
        <Container>
          <div className="max-w-3xl">
            <h2 id="tools-principles-heading" className="text-title-2 font-semibold">
              使用说明与边界
            </h2>
            <div className="mt-6 grid gap-6">
              {usagePrinciples.map((item) => (
                <div
                  key={item.title}
                  className="border-b border-hair pb-6 last:border-b-0 last:pb-0"
                >
                  <h3 className="text-h2 font-semibold text-content-primary">
                    {item.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-content-secondary">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <MiniProgramAccess
        qrSrc="/assets/qrcode-public-intro.png"
        qrAlt="萱草日签微信小程序码"
        description="纸面工具适合临时记录与打印留档；如果需要长期保存规律计划、回看历次改动经过或与家人共用照护手帐，可用微信扫码或搜索「萱草日签」打开同名小程序。"
      />
    </>
  );
}
