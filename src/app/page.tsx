import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/Button";
import { Container } from "@/components/Container";
import { Icon } from "@/components/Icon";
import { MiniProgramAccess } from "@/components/MiniProgramAccess";
import { jsonLdScript, softwareApplicationJsonLd } from "@/lib/jsonld";
import { homeCopy, medicationGuide, toolsIndex, visitChecklist } from "@/lib/product-pages";
import { buildMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { createClient } from "@/prismicio";

export async function generateMetadata(): Promise<Metadata> {
  const [page, settings] = await Promise.all([
    createClient().getSingle("homepage"),
    getSettings(),
  ]);

  return buildMetadata({
    data: {
      meta_title: homeCopy.seoTitle,
      meta_description: homeCopy.description,
      meta_image: page.data.meta_image,
    },
    siteName: settings.data.site_name,
    absoluteTitle: true,
    path: "/",
  });
}

const screenshots = {
  homeDaily: {
    file: "home-daily.webp",
    width: 780,
    height: 1710,
    alt: "手帐首页原型，展示个人手帐的今日计划、规律计划与事实存证入口，以及今日行动清单中的钙片确认操作。",
  },
  history: {
    file: "plan-history.webp",
    width: 750,
    height: 1094,
    alt: "计划改动经过原型，从最近一次时点改动回看到最初准备这份计划的日期。",
  },
  record: {
    file: "record-detail.webp",
    width: 750,
    height: 1096,
    alt: "事实存证详情原型，实际发生时间 08:20 和原定时点 08:00 并列呈现。",
  },
  journalTypes: {
    file: "journal-types.webp",
    width: 780,
    height: 1710,
    alt: "选择手帐类型原型，并列展示个人手帐、照护手帐与交换手帐三种分类说明。",
  },
  mineJournals: {
    file: "mine-journals.webp",
    width: 780,
    height: 1710,
    alt: "我的手帐原型，支持搜索并按全部、个人、照护、交换分类筛选与切换多本健康手帐。",
  },
  careHome: {
    file: "care-home.webp",
    width: 780,
    height: 1710,
    alt: "照护手帐首页原型，顶部呈现妈妈的手帐照护交接进度，下方支持帮家人确认或记未执行。",
  },
  exchangeHome: {
    file: "exchange-home.webp",
    width: 780,
    height: 1710,
    alt: "交换手帐首页原型，展示最近七天互见日历、发微信鼓励入口与今天两人的只读对页。",
  },
} as const;

function ProductScreenshot({
  name,
  priority = false,
}: {
  name: keyof typeof screenshots;
  priority?: boolean;
}) {
  const { file, width, height, alt } = screenshots[name];

  return (
    // 本地原型实拍，静态导出直接分发预压缩 WebP。
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/assets/product-v100/${file}`}
      width={width}
      height={height}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className="h-auto w-full rounded-lg border border-sand shadow-lg"
    />
  );
}

export default async function HomePage() {
  const settings = await getSettings();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(
            softwareApplicationJsonLd({ settings, description: homeCopy.description }),
          ),
        }}
      />
      <section className="py-10 sm:py-16 lg:py-20">
        <Container>
          <div className="grid items-center gap-9 lg:grid-cols-2 lg:gap-16">
            <div className="max-w-xl">
              <h1 className="text-display font-semibold">
                你和家人的<span className="block text-brand-deep">健康手帐</span>
              </h1>
              <p className="mt-6 max-w-lg text-body-lg leading-relaxed text-content-body">
                把接下来要做的规律计划，和实际发生的事实存证，分开记。整理已有用药计划、随手记下计划外用药，需要时随时回看安排的变化。
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#cta" className={buttonClass()}>查看小程序码</a>
                <Link href={medicationGuide.path} className={buttonClass("secondary")}>
                  了解用药计划与服药记录
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-hair pt-5 text-body-sm text-content-secondary">
                <a href="#cta" className="inline-flex items-center gap-2 transition-colors hover:text-brand-deep">
                  <span className="h-2 w-2 rounded-pill bg-tile-plans-ink" aria-hidden="true" />
                  微信小程序 · 已上线
                </a>
                <a href="#pc-web" className="inline-flex items-center gap-2 transition-colors hover:text-brand-deep">
                  <span className="h-2 w-2 rounded-pill bg-marketing-peach" aria-hidden="true" />
                  PC 网页端 · 即将上线
                </a>
                <a href="#mcp" className="inline-flex items-center gap-2 transition-colors hover:text-brand-deep">
                  <span className="h-2 w-2 rounded-pill bg-sand" aria-hidden="true" />
                  远程 MCP 接入 · 新能力
                </a>
              </div>
            </div>

            <figure className="overflow-hidden rounded-xl border border-sand bg-linear-to-br from-brand-wash/70 via-sand-wash to-tile-plans-from/80 px-6 py-7 sm:px-10 sm:py-9">
              <div className="mx-auto max-w-[21rem]">
                <ProductScreenshot name="homeDaily" priority />
              </div>
              <figcaption className="mt-4 text-center text-body-sm text-content-body">
                手帐首页示意 · 合成演示数据，实际界面以小程序为准。
              </figcaption>
            </figure>
          </div>
        </Container>
      </section>

      <section id="today" aria-labelledby="ledger-heading" className="scroll-mt-20 border-y border-hair bg-surface-container py-12 md:py-section">
        <Container>
          <h2 id="ledger-heading" className="text-title-1 font-semibold">安排与记录，各有自己的位置</h2>
          <div className="mt-7 grid gap-4 md:grid-cols-2 md:gap-6">
            <div id="arrangements" className="scroll-mt-20 rounded-xl border border-sand bg-brand-wash/70 p-6 sm:p-8">
              <Icon name="calendar-2-line" className="mb-5 h-7 w-7 text-brand-deep" />
              <h3 className="text-title-2 font-semibold">安排接下来要做的规律计划</h3>
              <p className="mt-3 max-w-md leading-relaxed text-content-body">
                把已有的用药计划写进手帐，在每日全景与计划档案里查看时间和事项。有改动时随时调整，并保留改动经过。
              </p>
            </div>
            <div id="records" className="scroll-mt-20 rounded-xl border border-hair bg-tile-plans-from/70 p-6 sm:p-8">
              <Icon name="booklet-line" className="mb-5 h-7 w-7 text-tile-plans-ink" />
              <h3 className="text-title-2 font-semibold">留下实际发生的事实存证</h3>
              <p className="mt-3 max-w-md leading-relaxed text-content-body">
                按计划做过之后就地确认，也可以记明跳过原因；没有计划时，同样能直接「随手记」一笔计划外用药，即时入账并出示保存回执。
              </p>
            </div>
          </div>
          <div className="mt-7 flex flex-wrap gap-6">
            <Link href={medicationGuide.path} className="inline-block font-medium text-brand-deep underline underline-offset-4">
              看看怎么整理用药计划和服药记录
            </Link>
            <Link href={visitChecklist.path} className="inline-block font-medium text-brand-deep underline underline-offset-4">
              复诊准备清单（可勾选、可打印）
            </Link>
            <Link href={toolsIndex.path} className="inline-block font-medium text-brand-deep underline underline-offset-4">
              浏览全部免费打印工具
            </Link>
            <Link href="/changelog/" className="inline-block font-medium text-brand-deep underline underline-offset-4">
              查看近期更新日志
            </Link>
          </div>
        </Container>
      </section>

      <section id="changes" aria-labelledby="changes-heading" className="scroll-mt-20 py-12 md:py-section">
        <Container>
          <div className="grid gap-7 rounded-xl border border-sand bg-sand-wash p-5 sm:p-8 lg:grid-cols-[1fr_2fr] lg:items-center lg:gap-10 xl:p-12">
            <div className="max-w-md">
              <h2 id="changes-heading" className="text-title-1 font-semibold">计划改了，旧记录还能照当时的情况看</h2>
              <p className="mt-4 text-body-lg leading-relaxed text-content-body">
                更新以后的计划，已保存的关联记录仍保留当时的背景，改动详情以清晰中文呈现前后时间差异。在历史存证里，还可以搜索、筛选并按需翻看更早记录。
              </p>
              <Link href={`${medicationGuide.path}#history`} className="mt-5 inline-block font-medium text-brand-deep underline underline-offset-4">
                了解怎么回看旧记录
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <figure className="mx-auto w-full max-w-[21rem]">
                <ProductScreenshot name="history" />
                <figcaption className="mt-3 text-body-sm font-medium text-content-body">
                  界面示意 · 回看计划改动经过
                </figcaption>
              </figure>
              <figure className="mx-auto w-full max-w-[21rem]">
                <ProductScreenshot name="record" />
                <figcaption className="mt-3 text-body-sm font-medium text-content-body">
                  界面示意 · 看清原定与实际时间
                </figcaption>
              </figure>
            </div>
          </div>
        </Container>
      </section>

      <section id="details" aria-labelledby="family-heading" className="scroll-mt-20 pb-12 md:pb-section">
        <Container>
          <div className="border-t border-sand pt-9 md:pt-12">
            <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-10">
              <div>
                <Icon name="group-line" className="mb-4 h-7 w-7 text-brand-deep" />
                <h2 id="family-heading" className="text-title-1 font-semibold">
                  <span className="inline-block">三类健康手帐，</span>
                  <span className="inline-block">自己用，也能陪家人</span>
                </h2>
                <p className="mt-3 text-body-sm leading-relaxed text-content-secondary">
                  在「总览」「手帐」「我的」之间清爽切换，按需要随时新建、分类筛选并管理个人、照护或交换手帐。
                </p>
              </div>
              <div className="grid gap-6 sm:grid-cols-3">
                <div>
                  <h3 className="text-title-3 font-semibold">个人手帐</h3>
                  <p className="mt-2 leading-relaxed text-content-secondary">
                    先照顾自己的日常。随时维护规律计划、随手记、每日全景与历史存证。
                  </p>
                </div>
                <div>
                  <h3 className="text-title-3 font-semibold">照护手帐</h3>
                  <p className="mt-2 leading-relaxed text-content-secondary">
                    先确认授权范围再帮家人整理，也可为还没用微信的家人代管；记的是谁的、谁帮忙记的，各自留存。
                  </p>
                </div>
                <div>
                  <h3 className="text-title-3 font-semibold">交换手帐</h3>
                  <p className="mt-2 leading-relaxed text-content-secondary">
                    与亲友各自记账、默认私密、只读互见并可互发鼓励卡片；一方退出后各自保留本人历史。
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-10 grid gap-6 rounded-xl border border-hair bg-surface-container p-5 sm:grid-cols-2 sm:p-8 lg:grid-cols-4">
              <figure className="mx-auto w-full max-w-[18rem]">
                <ProductScreenshot name="journalTypes" />
                <figcaption className="mt-3 text-body-sm font-medium text-content-body">
                  选择手帐类型 · 个人、照护与交换
                </figcaption>
              </figure>
              <figure className="mx-auto w-full max-w-[18rem]">
                <ProductScreenshot name="mineJournals" />
                <figcaption className="mt-3 text-body-sm font-medium text-content-body">
                  我的手帐 · 按分类筛选与切换
                </figcaption>
              </figure>
              <figure className="mx-auto w-full max-w-[18rem]">
                <ProductScreenshot name="careHome" />
                <figcaption className="mt-3 text-body-sm font-medium text-content-body">
                  照护手帐 · 家人交接与授权代记
                </figcaption>
              </figure>
              <figure className="mx-auto w-full max-w-[18rem]">
                <ProductScreenshot name="exchangeHome" />
                <figcaption className="mt-3 text-body-sm font-medium text-content-body">
                  交换手帐 · 互见对页与微信鼓励
                </figcaption>
              </figure>
            </div>
          </div>
        </Container>
      </section>

      <section id="upcoming" aria-labelledby="upcoming-heading" className="scroll-mt-20 border-y border-hair bg-surface-container py-12 md:py-section">
        <Container>
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-pill bg-sand-wash px-3 py-1 text-caption font-medium text-brand-deep">
              多端延伸与新能力
            </span>
            <h2 id="upcoming-heading" className="mt-4 text-title-1 font-semibold">
              不止微信里记，也在电脑端与 AI 助手里延续
            </h2>
            <p className="mt-3 text-body-lg leading-relaxed text-content-secondary">
              同一本健康手帐，正延伸到大屏桌面工作区，并支持通过标准 MCP 协议安全接入你的常用 AI 助手。
            </p>
          </div>

          <div id="pc-web" className="mt-9 scroll-mt-24 rounded-xl border border-sand bg-sand-wash p-5 sm:p-8 xl:p-10">
            <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:items-end">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-pill bg-marketing-peach px-3 py-1 text-caption font-medium text-content-primary">
                    即将上线
                  </span>
                  <span className="inline-flex items-center rounded-pill border border-sand bg-surface-container px-3 py-1 text-caption font-medium text-content-secondary">
                    PC 网页端
                  </span>
                </div>
                <h3 className="mt-4 text-title-2 font-semibold text-content-primary">
                  桌面端大屏工作区，多本手帐同屏理清
                </h3>
                <p className="mt-3 max-w-xl leading-relaxed text-content-body">
                  微信扫码登录，与小程序共用同一套健康手帐。左轨置顶常用手帐一键切换，侧栏清晰分区承接今日计划、计划档案与历史存证，主区专注核对与随手记。
                </p>
              </div>
              <ul className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                <li className="rounded-lg border border-hair bg-surface-container px-4 py-3 text-body-sm leading-relaxed text-content-body">
                  <strong className="font-semibold text-content-primary">左轨快切多手帐：</strong>
                  置顶常用手帐一键直达，个人日常与家庭照护互不串页。
                </li>
                <li className="rounded-lg border border-hair bg-surface-container px-4 py-3 text-body-sm leading-relaxed text-content-body">
                  <strong className="font-semibold text-content-primary">侧栏分区对照看：</strong>
                  今日计划与已存事实垂直展开，长周期整理不必反复翻页。
                </li>
                <li className="rounded-lg border border-hair bg-surface-container px-4 py-3 text-body-sm leading-relaxed text-content-body">
                  <strong className="font-semibold text-content-primary">大屏核对与随手记：</strong>
                  主区直接确认当日计划、记明跳过原因并补录日常记录。
                </li>
              </ul>
            </div>

            <figure className="mt-7">
              {/* 本地 PC 端定稿实拍，静态导出直接分发预压缩 WebP。 */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/product-pc/pc-desktop-preview.webp"
                width={1920}
                height={1203}
                alt="萱草日签 PC 网页端桌面定稿示意，左侧窄轨置顶多本健康手帐，次级侧栏分区展示今日规律计划与今日已存事实，右侧主区呈现计划核对与快速随手记。"
                loading="lazy"
                decoding="async"
                className="h-auto w-full rounded-lg border border-sand shadow-lg"
              />
              <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-2 text-body-sm text-content-secondary">
                <span>PC 网页端定稿示意 · 合成演示数据，功能与开放节奏以正式上线为准。</span>
                <span className="font-medium text-brand-deep">微信扫码登录 · 与小程序同步</span>
              </figcaption>
            </figure>
          </div>

          <div id="mcp" className="mt-8 scroll-mt-24 grid gap-8 rounded-xl border border-sand bg-surface-base p-5 sm:p-8 lg:grid-cols-[1fr_1.15fr] lg:items-start xl:p-10">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-pill bg-sand-wash px-3 py-1 text-caption font-medium text-brand-deep">
                  新能力 · 即将开放
                </span>
                <span className="inline-flex items-center rounded-pill border border-hair bg-surface-container px-3 py-1 text-caption font-medium text-content-secondary">
                  远程 MCP · OAuth 2.1
                </span>
              </div>
              <h3 className="mt-4 text-title-2 font-semibold text-content-primary">
                把选定的健康手帐，安全接入你的 AI 助手
              </h3>
              <p className="mt-3 leading-relaxed text-content-body">
                基于标准 MCP 协议，可在你常用的 AI 对话工具里按授权范围查询手帐、核对今日计划与历史存证；单独开启写入权限后，也能在对话中顺手完成记录。
              </p>

              <ul className="mt-6 grid gap-4">
                <li className="flex items-start gap-3">
                  <Icon name="lock-2-line" className="mt-0.5 h-5 w-5 shrink-0 text-brand-deep" />
                  <p className="text-body-sm leading-relaxed text-content-secondary">
                    <strong className="font-semibold text-content-primary">默认只读，按项勾选授权：</strong>
                    经独立 OAuth 2.1 授权页确认手帐与权限；写入权限默认关闭，须本人单独勾选，随时可一键撤销。
                  </p>
                </li>
                <li className="flex items-start gap-3">
                  <Icon name="eye-line" className="mt-0.5 h-5 w-5 shrink-0 text-brand-deep" />
                  <p className="text-body-sm leading-relaxed text-content-secondary">
                    <strong className="font-semibold text-content-primary">仅限已授权手帐：</strong>
                    只开放你勾选的手帐与操作范围，未授权内容连存在与计数都不会透露。
                  </p>
                </li>
                <li className="flex items-start gap-3">
                  <Icon name="question-answer-line" className="mt-0.5 h-5 w-5 shrink-0 text-brand-deep" />
                  <p className="text-body-sm leading-relaxed text-content-secondary">
                    <strong className="font-semibold text-content-primary">守住客观事实边界：</strong>
                    辅助整理已有计划与真实记录，不替代医生或药师做专业判断或用药调整。
                  </p>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-hair bg-surface-container p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hair pb-4">
                <p className="text-title-3 font-semibold text-content-primary">远程 MCP 能力一览</p>
                <span className="rounded-pill bg-sand-wash px-2.5 py-0.5 text-caption font-medium text-brand-deep">
                  逐项授权 · 可随时撤权
                </span>
              </div>

              <div className="mt-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-pill bg-tile-plans-from px-2.5 py-0.5 text-caption font-medium text-tile-plans-ink">
                    只读查询
                  </span>
                  <span className="text-caption text-content-secondary">默认授权范围</span>
                </div>
                <ul className="mt-3 grid gap-2.5">
                  <li className="flex items-start gap-2.5 text-body-sm leading-relaxed text-content-body">
                    <Icon name="check-line" className="mt-0.5 h-4 w-4 shrink-0 text-tile-plans-ink" />
                    <span>查看已授权的健康手帐目录与对应记录对象，先确认归属再查询。</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-body-sm leading-relaxed text-content-body">
                    <Icon name="check-line" className="mt-0.5 h-4 w-4 shrink-0 text-tile-plans-ink" />
                    <span>查询今日待确认计划与已建好的规律计划详情，快速看清当前状态。</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-body-sm leading-relaxed text-content-body">
                    <Icon name="check-line" className="mt-0.5 h-4 w-4 shrink-0 text-tile-plans-ink" />
                    <span>按日期范围与对象检索手帐内的历史存证，便于对话中回看梳理。</span>
                  </li>
                </ul>
              </div>

              <div className="mt-6 border-t border-hair pt-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-pill bg-marketing-peach px-2.5 py-0.5 text-caption font-medium text-content-primary">
                    显式写入
                  </span>
                  <span className="text-caption text-content-secondary">须本人单独勾选开启</span>
                </div>
                <ul className="mt-3 grid gap-2.5">
                  <li className="flex items-start gap-2.5 text-body-sm leading-relaxed text-content-body">
                    <Icon name="check-line" className="mt-0.5 h-4 w-4 shrink-0 text-brand-deep" />
                    <span>在对话中顺手确认已完成当日计划内安排，或记明未执行原因。</span>
                  </li>
                  <li className="flex items-start gap-2.5 text-body-sm leading-relaxed text-content-body">
                    <Icon name="check-line" className="mt-0.5 h-4 w-4 shrink-0 text-brand-deep" />
                    <span>随手记一笔计划外用药，写入自带防重保护，避免重复记账。</span>
                  </li>
                </ul>
              </div>

              <p className="mt-6 rounded-lg bg-sand-wash px-4 py-3 text-body-sm leading-relaxed text-content-secondary">
                接入流程：在支持 MCP 的 AI 客户端配置萱草日签 → 微信扫码登录 → 在独立授权页勾选手帐与权限 → 开始使用，撤权后立即失效。
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section id="philosophy" aria-labelledby="belief-heading" className="scroll-mt-20 bg-sand-wash py-12 text-center md:py-16">
        <Container>
          <h2 id="belief-heading" className="text-title-1 font-semibold">给日常留一份可以回看的记录</h2>
          <p className="mx-auto mt-4 max-w-xl text-body-lg text-content-secondary">
            用平常的叫法，记下自己愿意记的。以后想知道那天发生了什么，还能翻回来看看。
          </p>
          <Link href="/beliefs/" className="mt-5 inline-block font-medium text-brand-deep underline underline-offset-4">
            了解萱草主张
          </Link>
        </Container>
      </section>

      <MiniProgramAccess
        qrSrc="/assets/qrcode-public-intro.png"
        qrAlt="萱草日签产品介绍小程序码"
        description="用微信扫描小程序码，直接进入萱草日签产品介绍页；也可以在微信「搜一搜」输入「萱草日签」打开同名小程序。"
      />
    </>
  );
}
