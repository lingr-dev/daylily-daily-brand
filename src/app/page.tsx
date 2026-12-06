import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/Button";
import { Container } from "@/components/Container";
import { Icon } from "@/components/Icon";
import { MiniProgramAccess } from "@/components/MiniProgramAccess";
import { jsonLdScript, softwareApplicationJsonLd } from "@/lib/jsonld";
import { homeCopy, medicationGuide } from "@/lib/product-pages";
import { buildMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { createClient } from "@/prismicio";

export async function generateMetadata(): Promise<Metadata> {
  const page = await createClient().getSingle("homepage");

  return buildMetadata({
    data: {
      meta_title: homeCopy.title,
      meta_description: homeCopy.description,
      meta_image: page.data.meta_image,
    },
    path: "/",
  });
}

const screenshots = {
  journal: {
    file: "journal-content.webp",
    height: 1334,
    alt: "手帐内容页原型，同一本手帐里，上方是钙片安排，下方是已保存的维生素 D 记录。",
  },
  history: {
    file: "plan-history.webp",
    height: 1094,
    alt: "安排改动经过原型，从最近一次时点改动回看到最初准备这份安排的日期。",
  },
  record: {
    file: "record-detail.webp",
    height: 1096,
    alt: "服药记录详情原型，实际发生时间 08:20 和原定时点 08:00 并列呈现。",
  },
} as const;

function ProductScreenshot({
  name,
  priority = false,
}: {
  name: keyof typeof screenshots;
  priority?: boolean;
}) {
  const { file, height, alt } = screenshots[name];

  return (
    // 本地原型实拍，静态导出直接分发预压缩 WebP。
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/assets/product-v100/${file}`}
      width={750}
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
                把接下来要做的，和实际发生的，分开记。整理已有用药计划、记下服药情况，需要时再回看安排的变化。
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#cta" className={buttonClass()}>查看小程序码</a>
                <Link href={medicationGuide.path} className={buttonClass("secondary")}>
                  了解用药计划与服药记录
                </Link>
              </div>
            </div>

            <figure className="overflow-hidden rounded-xl border border-sand bg-linear-to-br from-brand-wash/70 via-sand-wash to-tile-plans-from/80 px-6 py-7 sm:px-10 sm:py-9">
              <div className="mx-auto max-w-[21rem]">
                <ProductScreenshot name="journal" priority />
              </div>
              <figcaption className="mt-4 text-center text-body-sm text-content-body">
                v100 原型演示，正式版界面以小程序为准。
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
              <h3 className="text-title-2 font-semibold">安排接下来要做的事</h3>
              <p className="mt-3 max-w-md leading-relaxed text-content-body">
                把已有的用药安排写进手帐，查看接下来的时间和事项。有改动时，再更新这份安排。
              </p>
            </div>
            <div id="records" className="scroll-mt-20 rounded-xl border border-hair bg-tile-plans-from/70 p-6 sm:p-8">
              <Icon name="booklet-line" className="mb-5 h-7 w-7 text-tile-plans-ink" />
              <h3 className="text-title-2 font-semibold">留下实际发生的事</h3>
              <p className="mt-3 max-w-md leading-relaxed text-content-body">
                按安排做过之后，可以确认这一次。v100 原型也演示了没有安排时怎样单独记一条，正式版的可用范围仍待核验。
              </p>
            </div>
          </div>
          <Link href={medicationGuide.path} className="mt-7 inline-block font-medium text-brand-deep underline underline-offset-4">
            看看怎么整理用药计划和服药记录
          </Link>
        </Container>
      </section>

      <section id="changes" aria-labelledby="changes-heading" className="scroll-mt-20 py-12 md:py-section">
        <Container>
          <div className="grid gap-7 rounded-xl border border-sand bg-sand-wash p-5 sm:p-8 lg:grid-cols-[1fr_2fr] lg:items-center lg:gap-10 xl:p-12">
            <div className="max-w-md">
              <h2 id="changes-heading" className="text-title-1 font-semibold">安排改了，旧记录还能照当时的情况看</h2>
              <p className="mt-4 text-body-lg leading-relaxed text-content-body">
                更新以后的安排，已保存的关联记录仍保留当时的背景。有据可查时，可以分开看原定时间和实际发生的时间。
              </p>
              <Link href={`${medicationGuide.path}#history`} className="mt-5 inline-block font-medium text-brand-deep underline underline-offset-4">
                了解怎么回看旧记录
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <figure className="mx-auto w-full max-w-[21rem]">
                <ProductScreenshot name="history" />
                <figcaption className="mt-3 text-body-sm font-medium text-content-body">
                  v100 原型 · 回看安排改动经过
                </figcaption>
              </figure>
              <figure className="mx-auto w-full max-w-[21rem]">
                <ProductScreenshot name="record" />
                <figcaption className="mt-3 text-body-sm font-medium text-content-body">
                  v100 原型 · 看清原定与实际时间
                </figcaption>
              </figure>
            </div>
          </div>
        </Container>
      </section>

      <section id="details" aria-labelledby="family-heading" className="scroll-mt-20 pb-12 md:pb-section">
        <Container>
          <div className="grid gap-8 border-y border-sand py-9 md:grid-cols-[1fr_2fr] md:gap-10 md:py-12">
            <div>
              <Icon name="group-line" className="mb-4 h-7 w-7 text-brand-deep" />
              <h2 id="family-heading" className="text-title-1 font-semibold">自己用，也能帮家人</h2>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="text-title-3 font-semibold">先照顾自己的日常</h3>
                <p className="mt-2 leading-relaxed text-content-secondary">
                  从自己的安排和记录开始，需要时再邀请家人一起整理。
                </p>
              </div>
              <div>
                <h3 className="text-title-3 font-semibold">帮忙之前，先确认授权</h3>
                <p className="mt-2 leading-relaxed text-content-secondary">
                  在允许的范围内查看或代记。记的是谁的，谁帮忙记的，手帐分别留存。
                </p>
              </div>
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

      <MiniProgramAccess />
    </>
  );
}
