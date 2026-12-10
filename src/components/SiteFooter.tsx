import Link from "next/link";
import { PrismicNextLink } from "@prismicio/next";
import { PrismicRichText } from "@prismicio/react";
import { asLink, isFilled, type Content } from "@prismicio/client";
import { Container } from "@/components/Container";
import { publicTools, toolsIndex } from "@/lib/product-pages";
import { filledLinks } from "@/lib/settings";
import { site } from "@/lib/site";

/**
 * 年份在构建期求值并烘进产物。内容发布会触发重新构建，正常不会过期；
 * 但整年没有任何内容更新时，年份会停在上次构建。可接受。
 */
const buildYear = new Date().getFullYear();

/** 工信部备案查询页。ICP 与小程序备案都查这里。 */
const MIIT_URL = "https://beian.miit.gov.cn/";

const socialLabels: Record<string, string> = {
  wechat: "微信",
  weibo: "微博",
  linkedin: "LinkedIn",
  github: "GitHub",
  youtube: "YouTube",
  x: "X",
};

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

const TOOL_PATHS = new Set<string>([
  toolsIndex.path,
  ...publicTools.map((tool) => tool.path),
]);

const ABOUT_AND_LEGAL_PATHS = new Set<string>(["/about/", "/privacy/", "/terms/"]);

const PRODUCT_FALLBACK_LINKS = [
  { path: "/beliefs/", label: "产品主张" },
  { path: "/changelog/", label: "更新日志" },
] as const;

const LEGAL_FALLBACK_LINKS = [
  { path: "/about/", label: "关于萱草日签" },
  { path: "/privacy/", label: "隐私政策" },
  { path: "/terms/", label: "用户协议" },
] as const;

export function SiteFooter({
  settings,
}: {
  settings: Content.SettingsDocument;
}) {
  const cmsFooterNav = filledLinks(settings.data.footer_nav);
  const cmsProductLinks = cmsFooterNav.filter((item) => {
    const path = normalizeInternalPath(asLink(item));
    return (
      path !== "/" &&
      (!path || (!TOOL_PATHS.has(path) && !ABOUT_AND_LEGAL_PATHS.has(path)))
    );
  });
  const cmsLegalLinks = cmsFooterNav.filter((item) => {
    const path = normalizeInternalPath(asLink(item));
    return Boolean(path && ABOUT_AND_LEGAL_PATHS.has(path));
  });
  const cmsProductPaths = new Set(
    cmsProductLinks
      .map((item) => normalizeInternalPath(asLink(item)))
      .filter((path): path is string => Boolean(path)),
  );
  const cmsLegalPaths = new Set(
    cmsLegalLinks
      .map((item) => normalizeInternalPath(asLink(item)))
      .filter((path): path is string => Boolean(path)),
  );

  const siteName = settings.data.site_name || site.name;
  const tagline = settings.data.site_tagline;
  const social = settings.data.social_links.filter((item) =>
    isFilled.link(item.link),
  );
  const linkClass =
    "text-sm text-content-secondary transition-colors hover:text-content-primary";

  return (
    <footer className="mt-auto border-t border-hair bg-surface-container">
      <Container className="py-12">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,22rem)_1fr] lg:items-start lg:gap-12">
          <div className="max-w-sm">
            <p className="text-base font-semibold text-content-primary">{siteName}</p>
            {tagline && (
              <p className="mt-2 text-sm leading-relaxed text-content-secondary">
                {tagline}
              </p>
            )}
            {isFilled.richText(settings.data.footer_note) && (
              <div className="mt-4 text-sm leading-relaxed text-content-secondary [&_a]:underline [&_a]:decoration-sand [&_a]:underline-offset-2">
                <PrismicRichText field={settings.data.footer_note} />
              </div>
            )}
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            <nav aria-labelledby="footer-nav-tools">
              <p
                id="footer-nav-tools"
                className="text-caption font-semibold text-content-primary"
              >
                免费打印工具
              </p>
              <ul className="mt-3 grid gap-2">
                <li>
                  <Link href={toolsIndex.path} className={linkClass}>
                    全部免费工具
                  </Link>
                </li>
                {publicTools.map((tool) => (
                  <li key={tool.path}>
                    <Link href={tool.path} className={linkClass}>
                      {tool.footerLabel}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-labelledby="footer-nav-product">
              <p
                id="footer-nav-product"
                className="text-caption font-semibold text-content-primary"
              >
                产品与内容
              </p>
              <ul className="mt-3 grid gap-2">
                <li>
                  <Link href="/" className={linkClass}>
                    首页
                  </Link>
                </li>
                {cmsProductLinks.map((item, index) => (
                  <li key={asLink(item) ?? index}>
                    <PrismicNextLink field={item} className={linkClass} />
                  </li>
                ))}
                {PRODUCT_FALLBACK_LINKS.filter(
                  (item) => !cmsProductPaths.has(item.path),
                ).map((item) => (
                  <li key={item.path}>
                    <Link href={item.path} className={linkClass}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <nav aria-labelledby="footer-nav-about">
                <p
                  id="footer-nav-about"
                  className="text-caption font-semibold text-content-primary"
                >
                  关于与合规
                </p>
                <ul className="mt-3 grid gap-2">
                  {!cmsLegalPaths.has("/about/") && (
                    <li>
                      <Link href="/about/" className={linkClass}>
                        关于萱草日签
                      </Link>
                    </li>
                  )}
                  {cmsLegalLinks.map((item, index) => (
                    <li key={asLink(item) ?? index}>
                      <PrismicNextLink field={item} className={linkClass} />
                    </li>
                  ))}
                  {LEGAL_FALLBACK_LINKS.filter(
                    (item) =>
                      item.path !== "/about/" && !cmsLegalPaths.has(item.path),
                  ).map((item) => (
                    <li key={item.path}>
                      <Link href={item.path} className={linkClass}>
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <ContactBlock settings={settings} />
            </div>
          </div>
        </div>

        {social.length > 0 && (
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2">
            {social.map((item, index) => (
              <li key={index}>
                <PrismicNextLink
                  field={item.link}
                  className="text-sm text-content-secondary transition-colors hover:text-content-primary"
                >
                  {item.platform ? socialLabels[item.platform] : null}
                </PrismicNextLink>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-10 flex flex-col gap-2 border-t border-hair pt-6 text-xs text-content-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {buildYear} {siteName}
          </p>
          <Filings settings={settings} />
        </div>
      </Container>
    </footer>
  );
}

/**
 * 备案信息。
 *
 * 国内主体三件套：ICP 备案（网站）、小程序备案、公安联网备案。
 * 前两个链工信部查询页，公安备案链各地公安网备系统 —— 查询链接每个备案号不同，
 * 所以存成 Link 字段由编辑填，代码里不拼。
 *
 * 全部放在 Prismic 而不是环境变量里：备案号变更时不需要动代码、不需要重设 CI。
 */
function Filings({ settings }: { settings: Content.SettingsDocument }) {
  const { icp_license, miniprogram_icp_license, police_license, police_license_link } =
    settings.data;

  if (!icp_license && !miniprogram_icp_license && !police_license) return null;

  const linkClass = "transition-colors hover:text-content-secondary";

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {icp_license && (
        <a
          href={MIIT_URL}
          target="_blank"
          rel="noreferrer noopener"
          className={linkClass}
        >
          {icp_license}
        </a>
      )}
      {miniprogram_icp_license && (
        <a
          href={MIIT_URL}
          target="_blank"
          rel="noreferrer noopener"
          className={linkClass}
        >
          小程序备案：{miniprogram_icp_license}
        </a>
      )}
      {police_license &&
        (isFilled.link(police_license_link) ? (
          <PrismicNextLink
            field={police_license_link}
            className={`inline-flex items-center gap-1 ${linkClass}`}
          >
            {/*
              公安备案徽章用 public/ 里的本地副本，不留 img-xs.lingerer.cn
              外链（landing-migration §5）。
            */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/beian-mps.png"
              alt=""
              width={14}
              height={15}
              className="inline-block"
            />
            {police_license}
          </PrismicNextLink>
        ) : (
          <span className="inline-flex items-center gap-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/beian-mps.png"
              alt=""
              width={14}
              height={15}
              className="inline-block"
            />
            {police_license}
          </span>
        ))}
    </div>
  );
}

function ContactBlock({ settings }: { settings: Content.SettingsDocument }) {
  const { contact_email, contact_phone, contact_address } = settings.data;

  if (!contact_email && !contact_phone && !contact_address) return null;

  return (
    <div className="mt-4 grid gap-2 border-t border-hair pt-4 text-sm text-content-secondary">
      {contact_email && (
        <a
          href={`mailto:${contact_email}`}
          className="transition-colors hover:text-content-primary"
        >
          {contact_email}
        </a>
      )}
      {contact_phone && (
        <a
          href={`tel:${contact_phone}`}
          className="transition-colors hover:text-content-primary"
        >
          {contact_phone}
        </a>
      )}
      {contact_address && <p>{contact_address}</p>}
    </div>
  );
}
