import Link from "next/link";
import { PrismicNextLink } from "@prismicio/next";
import { asLink, type Content } from "@prismicio/client";
import { buttonClass } from "@/components/Button";
import { Container } from "@/components/Container";
import { medicationGuide, publicTools, toolsIndex } from "@/lib/product-pages";
import { filledLinks } from "@/lib/settings";
import { site } from "@/lib/site";

function normalizeInternalPath(href: string | null | undefined): string | null {
  if (!href) return null;
  const cleaned = href.split(/[?#]/)[0].trim();
  if (!cleaned) return null;
  if (cleaned.startsWith("/")) {
    return cleaned === "/" ? "/" : `${cleaned.replace(/\/+$/, "")}/`;
  }
  try {
    const parsed = new URL(cleaned);
    if (parsed.origin !== new URL(site.url).origin) return null;
    return parsed.pathname === "/" ? "/" : `${parsed.pathname.replace(/\/+$/, "")}/`;
  } catch {
    return null;
  }
}

const RESERVED_HEADER_PATHS = new Set<string>([
  "/",
  medicationGuide.path,
  toolsIndex.path,
  ...publicTools.map((tool) => tool.path),
]);

/**
 * 顶部主导航与移动端菜单均用原生 <details> 实现，不引入客户端 JS。
 *
 * 信息架构约定：
 * - 左侧 Logo 固定链向首页 `/`（主导航不再重复放「首页」）；
 * - 顶栏保持克制的 4 个一级入口：用药指南、免费工具（原生下拉收口全部工具）、
 *   以及 CMS 维护的内容栏目（如主张、更新日志）；
 * - 所有工具路径统一由 `src/lib/product-pages.ts` 驱动，避免各页分散硬编码。
 */
export function SiteHeader({
  settings,
}: {
  settings: Content.SettingsDocument;
}) {
  const editorialNav = filledLinks(settings.data.primary_nav).filter((item) => {
    const path = normalizeInternalPath(asLink(item));
    return !path || !RESERVED_HEADER_PATHS.has(path);
  });
  const siteName = settings.data.site_name || site.name;
  const ctaLabel = settings.data.miniprogram_cta_label;

  return (
    <header className="sticky top-0 z-50 border-b border-hair bg-surface-base/85 backdrop-blur-md">
      <Container className="max-sm:px-3">
        <div className="flex h-16 items-center justify-between gap-2 sm:gap-6">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 whitespace-nowrap text-content-primary transition-colors hover:text-brand-deep sm:gap-3"
          >
            {/*
              Logo 与小程序码一样用 public/ 里的本地副本，不走 Prismic 媒体库
              （迁移方案 §6：样机截图、logo、二维码都进外部存储/本地，不进媒体库）。
              源文件 https://www.lingerer.cn/assets/logo.jpg，
              settings 里的 logo 图片字段因此不再使用。

              alt 留空、链接也不挂 aria-label：站名就写在旁边，读屏从可见文字取
              可访问名即可。图上再写一遍只会让它念两遍。
            */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/logo.jpg"
              alt=""
              className="h-8 w-8 rounded-md object-cover shadow-brand-sm md:h-10 md:w-10"
            />
            {/* 站名照原型页走衬线体 —— 它是品牌字面，不是界面文字 */}
            <span className="font-serif text-title-3 font-bold tracking-wider">
              {siteName}
            </span>
          </Link>

          <div className="flex items-center gap-1 sm:gap-4 md:gap-8">
            <nav aria-label="主导航" className="hidden md:block">
              <ul className="flex items-center gap-7">
                <li>
                  <Link
                    href={medicationGuide.path}
                    className="text-body-sm text-content-secondary transition-colors hover:text-content-primary"
                  >
                    {medicationGuide.navLabel}
                  </Link>
                </li>
                <li>
                  <details className="relative">
                    <summary className="flex cursor-pointer list-none items-center gap-1 text-body-sm text-content-secondary transition-colors hover:text-content-primary [&::-webkit-details-marker]:hidden">
                      {toolsIndex.navLabel}
                      <span aria-hidden="true" className="text-caption">
                        ▾
                      </span>
                    </summary>
                    <div className="absolute left-0 top-full mt-2 min-w-56 rounded-card border border-hair bg-surface-base p-2 shadow-lg">
                      <ul className="grid gap-0.5">
                        <li className="mb-1 border-b border-hair pb-1">
                          <Link
                            href={toolsIndex.path}
                            className="block rounded-md px-3 py-2 text-sm font-medium text-content-primary transition-colors hover:bg-surface-container hover:text-brand-deep"
                          >
                            全部免费工具
                          </Link>
                        </li>
                        {publicTools.map((tool) => (
                          <li key={tool.path}>
                            <Link
                              href={tool.path}
                              className="block rounded-md px-3 py-2 text-sm text-content-secondary transition-colors hover:bg-surface-container hover:text-content-primary"
                            >
                              {tool.navLabel}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </details>
                </li>
                {editorialNav.map((item, index) => (
                  <li key={asLink(item) ?? index}>
                    <PrismicNextLink
                      field={item}
                      className="text-body-sm text-content-secondary transition-colors hover:text-content-primary"
                    />
                  </li>
                ))}
              </ul>
            </nav>

            {/*
              「打开小程序」。二维码不做弹窗（迁移方案 §0 决策 2），
              这个按钮滚到首页底部的 CTA 区块，落点由 site.ctaAnchor 定。
            */}
            {ctaLabel && (
              <Link
                href={site.ctaAnchor}
                className={buttonClass("primary", "whitespace-nowrap max-sm:px-3")}
              >
                {ctaLabel}
              </Link>
            )}

            <details className="relative md:hidden">
              <summary
                className="flex cursor-pointer list-none items-center gap-2 whitespace-nowrap rounded-md px-2 py-1.5 text-sm text-content-secondary transition-colors hover:text-content-primary [&::-webkit-details-marker]:hidden"
                aria-label="打开菜单"
              >
                <span className="grid gap-1" aria-hidden="true">
                  <span className="block h-px w-5 bg-current" />
                  <span className="block h-px w-5 bg-current" />
                  <span className="block h-px w-5 bg-current" />
                </span>
                菜单
              </summary>
              <nav
                aria-label="移动端主导航"
                className="absolute right-0 top-full mt-2 min-w-52 rounded-card border border-hair bg-surface-base p-2 shadow-lg"
              >
                <ul className="grid gap-0.5">
                  <li>
                    <Link
                      href={medicationGuide.path}
                      className="block rounded-md px-3 py-2 text-sm text-content-secondary transition-colors hover:bg-surface-container hover:text-content-primary"
                    >
                      {medicationGuide.navLabel}
                    </Link>
                  </li>
                  {editorialNav.map((item, index) => (
                    <li key={asLink(item) ?? index}>
                      <PrismicNextLink
                        field={item}
                        className="block rounded-md px-3 py-2 text-sm text-content-secondary transition-colors hover:bg-surface-container hover:text-content-primary"
                      />
                    </li>
                  ))}
                </ul>
                <div className="mt-2 border-t border-hair pt-2">
                  <p className="px-3 py-1 text-caption font-medium text-content-secondary">
                    {toolsIndex.navLabel}
                  </p>
                  <ul className="grid gap-0.5">
                    <li>
                      <Link
                        href={toolsIndex.path}
                        className="block rounded-md px-3 py-2 text-sm font-medium text-content-primary transition-colors hover:bg-surface-container hover:text-brand-deep"
                      >
                        全部免费工具
                      </Link>
                    </li>
                    {publicTools.map((tool) => (
                      <li key={tool.path}>
                        <Link
                          href={tool.path}
                          className="block rounded-md px-3 py-2 text-sm text-content-secondary transition-colors hover:bg-surface-container hover:text-content-primary"
                        >
                          {tool.navLabel}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </nav>
            </details>
          </div>
        </div>
      </Container>
    </header>
  );
}
