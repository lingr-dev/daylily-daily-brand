import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "@/components/Container";

export type LegalTocItem = {
  id: string;
  label: string;
};

type LegalDocumentProps = {
  title: string;
  subtitle: string;
  updatedAt: string;
  scope: string;
  toc: readonly LegalTocItem[];
  companion: {
    href: string;
    label: string;
    description: string;
  };
  children: ReactNode;
};

/**
 * 法律与合规文档通用骨架（纯服务端组件，无客户端 JS 增量）。
 *
 * 复用站内既有宣纸纸面与暖砂标题带，正文使用 content-body（8.96:1）
 * 保证长文阅读清晰度。
 */
export function LegalDocument({
  title,
  subtitle,
  updatedAt,
  scope,
  toc,
  companion,
  children,
}: LegalDocumentProps) {
  return (
    <>
      <section className="border-b border-hair bg-sand-wash py-12 md:py-section">
        <Container>
          <div className="max-w-3xl">
            <Link
              href="/"
              className="inline-block text-body-sm font-medium text-brand-deep underline underline-offset-4"
            >
              返回萱草日签首页
            </Link>
            <h1 className="mt-4 text-display font-semibold text-content-primary">
              {title}
            </h1>
            <p className="mt-5 max-w-2xl text-body-lg leading-relaxed text-content-secondary">
              {subtitle}
            </p>
            <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 border-t border-sand pt-5 text-body-sm text-content-secondary">
              <div className="flex gap-2">
                <dt className="font-medium text-content-primary">更新与生效日期：</dt>
                <dd>{updatedAt}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="font-medium text-content-primary">适用范围：</dt>
                <dd>{scope}</dd>
              </div>
            </dl>
          </div>
        </Container>
      </section>

      <section className="py-12 md:py-section">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[15rem_minmax(0,48rem)] lg:items-start lg:gap-14">
            <nav
              aria-label="页面目录"
              className="rounded-card border border-hair bg-surface-container p-5 lg:sticky lg:top-24"
            >
              <p className="text-caption font-semibold text-content-primary">
                目录
              </p>
              <ol className="mt-3 grid gap-2 text-body-sm">
                {toc.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="text-content-secondary transition-colors hover:text-brand-deep"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <article className="min-w-0">
              <div className="grid gap-10">{children}</div>

              <div className="mt-12 rounded-card border border-hair bg-surface-container p-6">
                <p className="text-caption font-semibold text-content-secondary">
                  相关文档
                </p>
                <p className="mt-2 text-body-base leading-relaxed text-content-body">
                  {companion.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-6 text-body-sm">
                  <Link
                    href={companion.href}
                    className="font-medium text-brand-deep underline underline-offset-4"
                  >
                    阅读《{companion.label}》
                  </Link>
                  <Link
                    href="/about/"
                    className="font-medium text-content-secondary underline underline-offset-4 transition-colors hover:text-content-primary"
                  >
                    关于萱草日签
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </Container>
      </section>
    </>
  );
}

export function LegalSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-24 border-b border-hair pb-10 last:border-b-0 last:pb-0"
    >
      <h2
        id={`${id}-heading`}
        className="text-title-2 font-semibold text-content-primary"
      >
        {title}
      </h2>
      <div className="mt-4 grid gap-4 text-body-base leading-relaxed text-content-body">
        {children}
      </div>
    </section>
  );
}

export function LegalCallout({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <aside className="rounded-card border border-sand bg-surface-container p-5">
      <p className="text-body-sm font-semibold text-brand-deep">{title}</p>
      <div className="mt-2 grid gap-2 text-body-sm leading-relaxed text-content-body">
        {children}
      </div>
    </aside>
  );
}
