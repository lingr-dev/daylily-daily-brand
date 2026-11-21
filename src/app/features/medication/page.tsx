import Link from "next/link";
import { buttonClass } from "@/components/Button";
import { Container } from "@/components/Container";
import { MiniProgramAccess } from "@/components/MiniProgramAccess";
import { medicationGuide } from "@/lib/product-pages";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  data: {
    meta_title: medicationGuide.title,
    meta_description: medicationGuide.description,
  },
  path: medicationGuide.path,
});

const topics = [
  {
    id: "plan",
    title: "整理已有的用药计划",
    text: "把已经确认的用药安排写进手帐，记清药品名称和服用时间。下次打开时，可以先看当前安排；收到新的用药安排后，再把变化记进去。",
  },
  {
    id: "record",
    title: "留下实际的服药记录",
    text: "按已有安排完成一次服药后，可以确认这一次，留下实际记录。回看时，分开核对原来怎么安排、那次实际记了什么。",
    detail: "没有用药计划时，也可以先在手边记下药品名称和实际服用时间。萱草日签的独立记录入口仍待正式版核验。",
  },
  {
    id: "history",
    title: "安排变了，怎样回看旧记录",
    text: "假如一份安排从早饭后调整到晚饭后，回看调整前的关联记录时，仍可看到当时对应的安排。找不到当时的安排时，以手头能核实的记录为准。",
  },
  {
    id: "family",
    title: "在授权范围内帮家人记录",
    text: "先确认在帮哪位家人、自己可以查看或记录哪些内容。代记时，记在家人名下，实际服药的人和帮忙记录的人各自有据可查。",
  },
] as const;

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
            <a href="#cta" className={buttonClass("primary", "mt-7")}>查看小程序码</a>
          </div>
        </Container>
      </section>

      <Container className="py-10 md:py-14">
        <div className="grid gap-8 lg:grid-cols-[15rem_1fr] lg:gap-14">
          <nav aria-label="用药指南目录" className="lg:sticky lg:top-24 lg:self-start">
            <ul className="grid gap-2 rounded-card border border-hair bg-surface-container p-4">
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

      <MiniProgramAccess />
    </>
  );
}
