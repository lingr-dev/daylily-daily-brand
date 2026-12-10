import Link from "next/link";
import { Container } from "@/components/Container";
import { publicTools, toolsIndex } from "@/lib/product-pages";

function normalizePath(path: string): string {
  const trimmed = path.trim();
  if (!trimmed || trimmed === "/") return "/";
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

/**
 * 免费打印工具之间的闭环互链区块。
 *
 * 打印时自动隐藏（print:hidden），不影响各工具页的 A4 打印样张。
 */
export function RelatedTools({ currentPath }: { currentPath: string }) {
  const current = normalizePath(currentPath);
  const others = publicTools.filter((tool) => normalizePath(tool.path) !== current);

  return (
    <section
      aria-labelledby="related-tools-heading"
      className="border-t border-hair bg-sand-wash py-10 md:py-14 print:hidden"
    >
      <Container>
        <div className="mx-auto max-w-3xl">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="related-tools-heading" className="text-title-2 font-semibold">
              其他免费打印工具
            </h2>
            <Link
              href={toolsIndex.path}
              className="text-body-sm font-medium text-brand-deep underline underline-offset-4"
            >
              查看全部免费工具
            </Link>
          </div>
          <p className="mt-2 text-body-sm leading-relaxed text-content-secondary">
            同系列免登录工具均在浏览器本地运行，不上传输入内容，可按场景搭配打印使用。
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {others.map((tool) => (
              <article
                key={tool.path}
                className="flex flex-col justify-between rounded-card border border-hair bg-surface-container p-5"
              >
                <div>
                  <p className="text-caption font-medium text-brand-deep">
                    {tool.sceneLabel}
                  </p>
                  <h3 className="mt-1.5 text-h2 font-semibold text-content-primary">
                    <Link
                      href={tool.path}
                      className="transition-colors hover:text-brand-deep"
                    >
                      {tool.footerLabel}
                    </Link>
                  </h3>
                  <p className="mt-2 text-body-sm leading-relaxed text-content-secondary">
                    {tool.summary}
                  </p>
                </div>
                <Link
                  href={tool.path}
                  className="mt-4 inline-block text-body-sm font-medium text-brand-deep underline underline-offset-4"
                >
                  打开工具
                </Link>
              </article>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
