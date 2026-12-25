/**
 * 离线静态 SEO 回归检查。
 *
 * 直接检查 Next.js 静态导出目录（默认 `out/`），无需联网、无需站长账号、无需 Prismic 凭据。
 * 沿用仓库现有约定：
 *   - 站点根 URL：`NEXT_PUBLIC_SITE_URL` 或默认 `https://www.lingerer.cn`（见 src/lib/site.ts）
 *   - 生产 / 预发模式：`--mode` 或根据 `PRISMIC_RELEASE_LABEL` / `PRISMIC_RELEASE_ID` 推断（见 src/prismicio.ts）
 *   - 静态路由映射：`trailingSlash: true`（见 next.config.ts）
 *   - robots / sitemap 约定：见 src/app/robots.ts、src/app/sitemap.ts、src/app/layout.tsx
 *
 * 运行示例：
 *   pnpm seo:check
 *   pnpm seo:check --dir tests/seo-fixtures/prod-valid
 *   pnpm seo:check --dir tests/seo-fixtures/staging-valid --mode staging
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export type SeoCheckMode = "production" | "staging";

export type InternalLinkExpectation = {
  from: string;
  to: string;
};

export type SeoCheckOptions = {
  dir: string;
  mode: SeoCheckMode;
  siteUrl: string;
  routes?: readonly string[];
  requiredInternalLinks?: readonly InternalLinkExpectation[];
  requiredJsonLdRoutes?: readonly string[];
  requiredSitewideRoutes?: readonly string[];
};

export type SeoCheckFailure = {
  rule: string;
  target: string;
  message: string;
  expected: string;
  actual: string;
};

export type PageCheckSummary = {
  route: string;
  filePath: string;
  title?: string;
  description?: string;
  h1?: string;
  canonical?: string;
  ogUrl?: string;
  metaRobots: string[];
  jsonLdCount: number;
  jsonLdTypes: string[];
  ok: boolean;
};

export type InternalLinkCheckSummary = {
  from: string;
  to: string;
  matchedHrefs: string[];
  targetFile: string;
  targetExists: boolean;
  ok: boolean;
};

export type SitewideNavCheckSummary = {
  checked: boolean;
  checkedRoutes: string[];
  missingRoutes: string[];
  summary: string;
  ok: boolean;
};

export type SeoCheckResult = {
  ok: boolean;
  mode: SeoCheckMode;
  dir: string;
  siteUrl: string;
  routes: string[];
  pages: PageCheckSummary[];
  internalLinks: InternalLinkCheckSummary[];
  sitewideNav: SitewideNavCheckSummary;
  robots: {
    filePath: string;
    summary: string;
    ok: boolean;
  };
  sitemap: {
    filePath: string;
    urlCount: number;
    summary: string;
    ok: boolean;
  };
  failures: SeoCheckFailure[];
};

export const DEFAULT_OUT_DIR = "out";
export const DEFAULT_SITE_URL = "https://www.lingerer.cn";
export const DEFAULT_ROUTES: readonly string[] = ["/", "/features/medication/"];
export const DEFAULT_REQUIRED_INTERNAL_LINKS: readonly InternalLinkExpectation[] = [
  { from: "/", to: "/features/medication/" },
];
export const DEFAULT_REQUIRED_JSONLD_ROUTES: readonly string[] = ["/"];
/** Bing Webmaster Site Scan 的 <title> 长度护栏（防止 Title too short / Title too long） */
export const MIN_TITLE_LENGTH = 15;
export const MAX_TITLE_LENGTH = 70;

/**
 * 生产 sitemap 禁止收录的路径段（按 `/` 分段后忽略大小写及 `.html` 后缀精确匹配）。
 * 覆盖登录认证入口、PC Web 私人工作区及内部工具页，同时不误伤公开路径（如 `/tools/care-handover/`）。
 */
export const FORBIDDEN_SITEMAP_SEGMENTS = new Map<string, string>([
  ["login", "登录页"],
  ["signin", "登录页"],
  ["sign-in", "登录页"],
  ["logout", "认证页"],
  ["auth", "认证页"],
  ["oauth", "认证页"],
  ["sso", "认证页"],
  ["callback", "认证回调"],
  ["register", "注册页"],
  ["signup", "注册页"],
  ["sign-up", "注册页"],
  ["app", "私人工作区 / Web 应用"],
  ["workspace", "私人工作区"],
  ["workspaces", "私人工作区"],
  ["dashboard", "私人工作区"],
  ["console", "私人工作区"],
  ["admin", "后台管理"],
  ["portal", "私人工作区"],
  ["private", "私人路径"],
  ["account", "账户页"],
  ["profile", "个人资料页"],
  ["me", "个人空间"],
  ["settings", "个人设置"],
  ["journals", "私人手帐数据"],
  ["ledgers", "私人手帐数据"],
  ["records", "私人记录数据"],
  ["api", "接口路径"],
  ["slice-simulator", "CMS 内部模拟器"],
  ["preview", "预览路径"],
  ["draft", "草稿路径"],
]);

const NAMED_HTML_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

export function decodeHtmlEntities(input: string): string {
  return input.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (match, entity: string) => {
    if (entity.startsWith("#x") || entity.startsWith("#X")) {
      const code = Number.parseInt(entity.slice(2), 16);
      return Number.isNaN(code) ? match : String.fromCodePoint(code);
    }
    if (entity.startsWith("#")) {
      const code = Number.parseInt(entity.slice(1), 10);
      return Number.isNaN(code) ? match : String.fromCodePoint(code);
    }
    return NAMED_HTML_ENTITIES[entity.toLowerCase()] ?? match;
  });
}

export function normalizeRoute(route: string): string {
  const trimmed = route.trim();
  if (!trimmed || trimmed === "/") return "/";
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`;
}

export function normalizeSiteUrl(siteUrl: string): string {
  const parsed = new URL(siteUrl.trim());
  return parsed.origin;
}

export function routeToHtmlFile(route: string): string {
  const normalized = normalizeRoute(route);
  if (normalized === "/") return "index.html";
  return join(normalized.replace(/^\/|\/$/g, ""), "index.html");
}

export function parseAttributes(tagSource: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrPattern =
    /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  for (const match of tagSource.matchAll(attrPattern)) {
    const name = match[1].toLowerCase();
    const rawValue = match[2] ?? match[3] ?? match[4] ?? "";
    attrs[name] = decodeHtmlEntities(rawValue);
  }
  return attrs;
}

function stripTagsAndCollapseWhitespace(htmlFragment: string): string {
  const withoutComments = htmlFragment.replace(/<!--[\s\S]*?-->/g, "");
  const withoutTags = withoutComments.replace(/<[^>]+>/g, "");
  return decodeHtmlEntities(withoutTags).replace(/\s+/g, " ").trim();
}

export type ExtractedHtmlSeo = {
  titles: string[];
  descriptions: string[];
  h1s: string[];
  canonicals: string[];
  ogUrls: string[];
  metaRobots: string[];
  jsonLdScripts: { index: number; raw: string }[];
  links: string[];
  hasSitewideChrome: boolean;
  sitewideLinks: string[];
};

export function extractHtmlSeo(html: string): ExtractedHtmlSeo {
  const titles: string[] = [];
  for (const match of html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)) {
    titles.push(decodeHtmlEntities(match[1]).replace(/\s+/g, " ").trim());
  }

  const descriptions: string[] = [];
  const ogUrls: string[] = [];
  const metaRobots: string[] = [];
  for (const match of html.matchAll(/<meta\b([^>]*?)\/?\s*>/gi)) {
    const attrs = parseAttributes(match[1]);
    const name = attrs.name?.trim().toLowerCase();
    const property = attrs.property?.trim().toLowerCase();
    const content = attrs.content?.trim();

    if (name === "description" && content !== undefined) {
      descriptions.push(content);
    }
    if (property === "og:url" && content !== undefined) {
      ogUrls.push(content);
    }
    if (name === "robots" && content !== undefined) {
      metaRobots.push(content);
    }
  }

  const canonicals: string[] = [];
  for (const match of html.matchAll(/<link\b([^>]*?)\/?\s*>/gi)) {
    const attrs = parseAttributes(match[1]);
    const relTokens = (attrs.rel ?? "")
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    if (relTokens.includes("canonical") && attrs.href !== undefined) {
      canonicals.push(attrs.href.trim());
    }
  }

  const h1s: string[] = [];
  for (const match of html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)) {
    h1s.push(stripTagsAndCollapseWhitespace(match[1]));
  }

  const jsonLdScripts: { index: number; raw: string }[] = [];
  let scriptIndex = 0;
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = parseAttributes(match[1]);
    const mimeType = attrs.type?.split(";")[0]?.trim().toLowerCase();
    if (mimeType === "application/ld+json") {
      scriptIndex += 1;
      jsonLdScripts.push({ index: scriptIndex, raw: match[2].trim() });
    }
  }

  const links: string[] = [];
  for (const match of html.matchAll(/<a\b([^>]*?)>/gi)) {
    const attrs = parseAttributes(match[1]);
    if (attrs.href !== undefined) {
      links.push(attrs.href.trim());
    }
  }

  const chromeBlocks: string[] = [];
  for (const match of html.matchAll(/<(header|footer)\b[^>]*>[\s\S]*?<\/\1>/gi)) {
    chromeBlocks.push(match[0]);
  }
  const sitewideLinks: string[] = [];
  for (const block of chromeBlocks) {
    for (const match of block.matchAll(/<a\b([^>]*?)>/gi)) {
      const attrs = parseAttributes(match[1]);
      if (attrs.href !== undefined) {
        sitewideLinks.push(attrs.href.trim());
      }
    }
  }

  return {
    titles,
    descriptions,
    h1s,
    canonicals,
    ogUrls,
    metaRobots,
    jsonLdScripts,
    links,
    hasSitewideChrome: chromeBlocks.length > 0,
    sitewideLinks,
  };
}

export type RobotsGroup = {
  userAgents: string[];
  allow: string[];
  disallow: string[];
};

export type ParsedRobotsTxt = {
  groups: RobotsGroup[];
  sitemaps: string[];
};

export function parseRobotsTxt(content: string): ParsedRobotsTxt {
  const groups: RobotsGroup[] = [];
  const sitemaps: string[] = [];
  let current: RobotsGroup | null = null;
  let seenNonAgentRule = false;

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;
    const colon = line.indexOf(":");
    if (colon < 0) continue;

    const directive = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();

    if (directive === "user-agent") {
      if (!current || seenNonAgentRule) {
        current = { userAgents: [], allow: [], disallow: [] };
        groups.push(current);
        seenNonAgentRule = false;
      }
      current.userAgents.push(value);
    } else if (directive === "allow") {
      if (current) {
        current.allow.push(value);
        seenNonAgentRule = true;
      }
    } else if (directive === "disallow") {
      if (current) {
        current.disallow.push(value);
        seenNonAgentRule = true;
      }
    } else if (directive === "sitemap") {
      if (value) sitemaps.push(value);
    }
  }

  return { groups, sitemaps };
}

export type ParsedSitemapEntry = {
  loc?: string;
  lastmod?: string;
};

export type ParsedSitemapXml = {
  hasUrlset: boolean;
  locs: string[];
  entries: ParsedSitemapEntry[];
};

const W3C_DATETIME_RE =
  /^\d{4}(?:-(?:0[1-9]|1[0-2])(?:-(?:0[1-9]|[12]\d|3[01])(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d))?)?)?$/;

export function isValidW3cDatetime(value: string): boolean {
  const trimmed = value.trim();
  if (!W3C_DATETIME_RE.test(trimmed)) return false;
  if (trimmed.length >= 10) {
    const [year, month, day] = trimmed.slice(0, 10).split("-").map(Number);
    const probe = new Date(Date.UTC(year, month - 1, day));
    if (
      probe.getUTCFullYear() !== year ||
      probe.getUTCMonth() !== month - 1 ||
      probe.getUTCDate() !== day
    ) {
      return false;
    }
  }
  return true;
}

export function parseSitemapXml(content: string): ParsedSitemapXml {
  const hasOpen = /<urlset\b[^>]*>/i.test(content);
  const hasClose = /<\/urlset>/i.test(content);
  const hasSelfClosing = /<urlset\b[^>]*\/>/i.test(content);
  const hasUrlset = (hasOpen && hasClose) || hasSelfClosing;

  const locs: string[] = [];
  for (const match of content.matchAll(/<loc\b[^>]*>([\s\S]*?)<\/loc>/gi)) {
    const value = decodeHtmlEntities(match[1]).trim();
    if (value) locs.push(value);
  }

  const entries: ParsedSitemapEntry[] = [];
  for (const urlMatch of content.matchAll(/<url\b[^>]*>([\s\S]*?)<\/url>/gi)) {
    const block = urlMatch[1];
    const locMatch = block.match(/<loc\b[^>]*>([\s\S]*?)<\/loc>/i);
    const lastmodMatch = block.match(/<lastmod\b[^>]*>([\s\S]*?)<\/lastmod>/i);
    entries.push({
      loc: locMatch ? decodeHtmlEntities(locMatch[1]).trim() : undefined,
      lastmod: lastmodMatch ? decodeHtmlEntities(lastmodMatch[1]).trim() : undefined,
    });
  }

  return { hasUrlset, locs, entries };
}

function collectJsonLdTypes(node: unknown): string[] {
  if (!node || typeof node !== "object") return [];
  if (Array.isArray(node)) {
    return node.flatMap((item) => collectJsonLdTypes(item));
  }
  const record = node as Record<string, unknown>;
  const types: string[] = [];
  if (typeof record["@type"] === "string" && record["@type"].trim()) {
    types.push(record["@type"].trim());
  } else if (Array.isArray(record["@type"])) {
    for (const item of record["@type"]) {
      if (typeof item === "string" && item.trim()) types.push(item.trim());
    }
  }
  if (Array.isArray(record["@graph"])) {
    types.push(...collectJsonLdTypes(record["@graph"]));
  }
  return types;
}

function hasJsonLdContext(node: unknown): boolean {
  if (!node || typeof node !== "object") return false;
  if (Array.isArray(node)) {
    return node.length > 0 && node.every((item) => hasJsonLdContext(item));
  }
  const record = node as Record<string, unknown>;
  return (
    (typeof record["@context"] === "string" && record["@context"].trim().length > 0) ||
    (typeof record["@context"] === "object" && record["@context"] !== null)
  );
}

export function findForbiddenSitemapMatches(urlString: string): { segment: string; reason: string }[] {
  let parsed: URL;
  try {
    parsed = new URL(urlString);
  } catch {
    return [];
  }

  const matches: { segment: string; reason: string }[] = [];
  const seen = new Set<string>();
  for (const rawSegment of parsed.pathname.split("/")) {
    if (!rawSegment) continue;
    const normalized = rawSegment.toLowerCase().replace(/\.html?$/, "");
    const reason = FORBIDDEN_SITEMAP_SEGMENTS.get(normalized);
    if (reason && !seen.has(normalized)) {
      seen.add(normalized);
      matches.push({ segment: `/${normalized}`, reason });
    }
  }
  return matches;
}

function resolveSameOriginLinkPathname(href: string, fromRoute: string, siteUrl: string): string | null {
  if (!href || href.startsWith("#")) return null;
  if (/^(mailto|tel|javascript|data):/i.test(href)) return null;

  try {
    const base = new URL(fromRoute, siteUrl);
    const resolved = new URL(href, base);
    if (resolved.origin !== base.origin) return null;
    return resolved.pathname;
  } catch {
    return null;
  }
}

function requiresSitewideNavEntry(pathname: string): boolean {
  const normalized = normalizeRoute(pathname);
  if (
    normalized === "/features/medication/" ||
    normalized === "/tools/" ||
    normalized.startsWith("/tools/") ||
    normalized === "/about/" ||
    normalized === "/beliefs/" ||
    normalized === "/changelog/" ||
    normalized === "/privacy/" ||
    normalized === "/terms/"
  ) {
    return true;
  }
  return false;
}

export function checkStaticSeo(options: SeoCheckOptions): SeoCheckResult {
  const dir = resolve(options.dir);
  const siteUrl = normalizeSiteUrl(options.siteUrl);
  const routes = (options.routes ?? DEFAULT_ROUTES).map(normalizeRoute);
  const requiredInternalLinks = (
    options.requiredInternalLinks ?? DEFAULT_REQUIRED_INTERNAL_LINKS
  ).map(({ from, to }) => ({
    from: normalizeRoute(from),
    to: normalizeRoute(to),
  }));
  const requiredJsonLdSet = new Set(
    (options.requiredJsonLdRoutes ?? DEFAULT_REQUIRED_JSONLD_ROUTES).map(normalizeRoute),
  );

  const failures: SeoCheckFailure[] = [];
  const pages: PageCheckSummary[] = [];
  const internalLinks: InternalLinkCheckSummary[] = [];
  const extractedByRoute = new Map<string, ExtractedHtmlSeo>();

  if (!existsSync(dir) || !statSync(dir).isDirectory()) {
    failures.push({
      rule: "export-dir",
      target: options.dir,
      message: "静态导出目录不存在或不是目录",
      expected: `存在可读目录 ${dir}`,
      actual: "目录不存在",
    });
    return {
      ok: false,
      mode: options.mode,
      dir,
      siteUrl,
      routes,
      pages,
      internalLinks,
      sitewideNav: {
        checked: false,
        checkedRoutes: [],
        missingRoutes: [],
        summary: "未检查（导出目录不存在）",
        ok: false,
      },
      robots: { filePath: "robots.txt", summary: "未检查（导出目录不存在）", ok: false },
      sitemap: { filePath: "sitemap.xml", urlCount: 0, summary: "未检查（导出目录不存在）", ok: false },
      failures,
    };
  }

  // 1. 逐页检查静态 HTML 的 title、description、H1、自指 canonical、OG URL、meta robots 与 JSON-LD
  for (const route of routes) {
    const relFile = routeToHtmlFile(route);
    const absFile = join(dir, relFile);
    const targetLabel = `${route} (${relFile})`;
    const expectedUrl = new URL(route, siteUrl).toString();
    const beforeCount = failures.length;

    if (!existsSync(absFile)) {
      failures.push({
        rule: "html-missing",
        target: targetLabel,
        message: "导出 HTML 文件缺失",
        expected: `存在导出文件 ${relFile}`,
        actual: "文件不存在",
      });
      pages.push({
        route,
        filePath: relFile,
        metaRobots: [],
        jsonLdCount: 0,
        jsonLdTypes: [],
        ok: false,
      });
      continue;
    }

    const html = readFileSync(absFile, "utf8");
    const extracted = extractHtmlSeo(html);
    extractedByRoute.set(route, extracted);

    const title = extracted.titles[0];
    if (extracted.titles.length !== 1 || !title) {
      failures.push({
        rule: "title",
        target: targetLabel,
        message: "页面必须包含唯一且非空的 <title>",
        expected: "1 个非空 <title>",
        actual:
          extracted.titles.length === 0
            ? "(缺失)"
            : `${extracted.titles.length} 个 (${extracted.titles.join(" | ") || "空字符串"})`,
      });
    } else if (title.length < MIN_TITLE_LENGTH) {
      failures.push({
        rule: "title-too-short",
        target: targetLabel,
        message: `<title> 过短（${title.length} 字符），容易触发 Bing Webmaster「Title too short」错误`,
        expected: `至少 ${MIN_TITLE_LENGTH} 个字符的描述性标题`,
        actual: `"${title}"（${title.length} 字符）`,
      });
    } else if (title.length > MAX_TITLE_LENGTH) {
      failures.push({
        rule: "title-too-long",
        target: targetLabel,
        message: `<title> 过长（${title.length} 字符），容易触发搜索引擎标题截断或「Title too long」错误`,
        expected: `不超过 ${MAX_TITLE_LENGTH} 个字符`,
        actual: `"${title}"（${title.length} 字符）`,
      });
    }

    const description = extracted.descriptions[0];
    if (extracted.descriptions.length !== 1 || !description) {
      failures.push({
        rule: "description",
        target: targetLabel,
        message: '页面必须包含唯一且非空的 <meta name="description">',
        expected: '1 个非空 <meta name="description">',
        actual:
          extracted.descriptions.length === 0
            ? "(缺失)"
            : `${extracted.descriptions.length} 个 (${extracted.descriptions.join(" | ") || "空字符串"})`,
      });
    }

    const h1 = extracted.h1s[0];
    if (extracted.h1s.length !== 1 || !h1) {
      failures.push({
        rule: "h1",
        target: targetLabel,
        message: "页面必须包含唯一且非空的 <h1>",
        expected: "1 个非空 <h1>",
        actual:
          extracted.h1s.length === 0
            ? "(缺失)"
            : `${extracted.h1s.length} 个 (${extracted.h1s.join(" | ") || "空字符串"})`,
      });
    }

    const canonical = extracted.canonicals[0];
    if (extracted.canonicals.length !== 1 || canonical !== expectedUrl) {
      failures.push({
        rule: "canonical",
        target: targetLabel,
        message: "canonical 必须唯一且自指页面规范 URL",
        expected: expectedUrl,
        actual:
          extracted.canonicals.length === 0
            ? "(缺失)"
            : extracted.canonicals.length === 1
              ? canonical
              : `${extracted.canonicals.length} 个 (${extracted.canonicals.join(", ")})`,
      });
    }

    const ogUrl = extracted.ogUrls[0];
    if (extracted.ogUrls.length !== 1 || ogUrl !== expectedUrl) {
      failures.push({
        rule: "og-url",
        target: targetLabel,
        message: 'og:url 必须唯一且与页面规范 URL 一致',
        expected: expectedUrl,
        actual:
          extracted.ogUrls.length === 0
            ? "(缺失)"
            : extracted.ogUrls.length === 1
              ? ogUrl
              : `${extracted.ogUrls.length} 个 (${extracted.ogUrls.join(", ")})`,
      });
    }

    const robotTokens = extracted.metaRobots.flatMap((value) =>
      value
        .toLowerCase()
        .split(/[\s,]+/)
        .filter(Boolean),
    );
    if (options.mode === "production" && robotTokens.includes("noindex")) {
      failures.push({
        rule: "meta-robots",
        target: targetLabel,
        message: "生产页面不允许输出 noindex",
        expected: '不含 noindex 的 <meta name="robots">',
        actual: extracted.metaRobots.join("; "),
      });
    }
    if (options.mode === "staging" && !robotTokens.includes("noindex")) {
      failures.push({
        rule: "staging-meta-robots",
        target: targetLabel,
        message: "预发页面应输出 noindex 以防搜索引擎收录",
        expected: '包含 noindex 的 <meta name="robots">（见 src/app/layout.tsx）',
        actual: extracted.metaRobots.length > 0 ? extracted.metaRobots.join("; ") : "(缺失)",
      });
    }

    const jsonLdTypes: string[] = [];
    for (const block of extracted.jsonLdScripts) {
      try {
        const parsed: unknown = JSON.parse(block.raw);
        const types = collectJsonLdTypes(parsed);
        if (!hasJsonLdContext(parsed) || types.length === 0) {
          failures.push({
            rule: "json-ld",
            target: `${targetLabel} [JSON-LD #${block.index}]`,
            message: "JSON-LD 必须包含有效的 @context 与 @type",
            expected: "包含 @context 和 @type 的结构化数据对象",
            actual: block.raw.slice(0, 120),
          });
        } else {
          jsonLdTypes.push(...types);
        }
      } catch (error) {
        failures.push({
          rule: "json-ld",
          target: `${targetLabel} [JSON-LD #${block.index}]`,
          message: "JSON-LD 解析失败",
          expected: "可被 JSON.parse 正常解析的 JSON-LD 脚本",
          actual: error instanceof Error ? error.message : String(error),
        });
      }
    }

    if (requiredJsonLdSet.has(route) && extracted.jsonLdScripts.length === 0) {
      failures.push({
        rule: "json-ld",
        target: targetLabel,
        message: "该页面缺少必需的 JSON-LD 结构化数据脚本",
        expected: '至少 1 个有效的 <script type="application/ld+json">',
        actual: "0 个",
      });
    }

    pages.push({
      route,
      filePath: relFile,
      title,
      description,
      h1,
      canonical,
      ogUrl,
      metaRobots: extracted.metaRobots,
      jsonLdCount: extracted.jsonLdScripts.length,
      jsonLdTypes,
      ok: failures.length === beforeCount,
    });
  }

  // 2. 检查站内关键内链（默认：首页 / -> 用药指南 /features/medication/）
  for (const { from, to } of requiredInternalLinks) {
    if (!routes.includes(from)) continue;
    const extracted = extractedByRoute.get(from);
    const targetFile = routeToHtmlFile(to);
    const targetAbsFile = join(dir, targetFile);
    const targetExists = existsSync(targetAbsFile);

    if (!extracted) {
      internalLinks.push({
        from,
        to,
        matchedHrefs: [],
        targetFile,
        targetExists,
        ok: false,
      });
      continue;
    }

    const matchedHrefs: string[] = [];
    const nearMissHrefs: string[] = [];
    const toWithoutTrailing = to.length > 1 ? to.slice(0, -1) : to;

    for (const href of extracted.links) {
      const pathname = resolveSameOriginLinkPathname(href, from, siteUrl);
      if (pathname === to) {
        matchedHrefs.push(href);
      } else if (to.length > 1 && pathname === toWithoutTrailing) {
        nearMissHrefs.push(href);
      }
    }

    const beforeCount = failures.length;
    if (matchedHrefs.length === 0) {
      failures.push({
        rule: "internal-link",
        target: `${from} (${routeToHtmlFile(from)}) -> ${to}`,
        message: `页面 ${from} 缺少指向 ${to} 的规范内链`,
        expected: `至少 1 条指向 ${to} 的同源 <a href> 链接`,
        actual:
          nearMissHrefs.length > 0
            ? `仅找到缺少尾部斜杠的链接: ${nearMissHrefs.join(", ")}`
            : "未找到匹配链接",
      });
    }
    if (!targetExists) {
      failures.push({
        rule: "internal-link-target",
        target: `${from} -> ${to} (${targetFile})`,
        message: "内链目标对应的静态导出 HTML 文件不存在",
        expected: `存在导出文件 ${targetFile}`,
        actual: "文件不存在",
      });
    }

    internalLinks.push({
      from,
      to,
      matchedHrefs,
      targetFile,
      targetExists,
      ok: failures.length === beforeCount,
    });
  }

  // 3. 检查 robots.txt
  const robotsRel = "robots.txt";
  const robotsAbs = join(dir, robotsRel);
  const robotsBefore = failures.length;
  let robotsSummary = "";

  if (!existsSync(robotsAbs)) {
    failures.push({
      rule: "robots-missing",
      target: robotsRel,
      message: "缺少 robots.txt 导出文件",
      expected: `存在 ${robotsRel}`,
      actual: "文件不存在",
    });
    robotsSummary = "文件不存在";
  } else {
    const robotsText = readFileSync(robotsAbs, "utf8");
    const parsedRobots = parseRobotsTxt(robotsText);
    const wildcardGroups = parsedRobots.groups.filter((group) =>
      group.userAgents.some((ua) => ua.trim() === "*"),
    );
    const wildcardAllow = wildcardGroups.flatMap((group) => group.allow);
    const wildcardDisallow = wildcardGroups.flatMap((group) => group.disallow);

    if (options.mode === "production") {
      const expectedSitemapUrl = new URL("/sitemap.xml", siteUrl).toString();
      if (wildcardGroups.length === 0) {
        failures.push({
          rule: "robots-prod",
          target: robotsRel,
          message: "生产 robots.txt 缺少 User-Agent: * 规则",
          expected: "User-Agent: * 允许公开抓取",
          actual: "(无 User-Agent: * 规则)",
        });
      }
      if (wildcardDisallow.includes("/")) {
        failures.push({
          rule: "robots-prod",
          target: robotsRel,
          message: "生产 robots.txt 禁止了整站抓取",
          expected: "User-Agent: * 不得包含 Disallow: /",
          actual: `Disallow: ${wildcardDisallow.join(", ")}`,
        });
      }
      if (!wildcardAllow.includes("/")) {
        failures.push({
          rule: "robots-prod",
          target: robotsRel,
          message: "生产 robots.txt 未显式允许抓取根目录",
          expected: "User-Agent: * 包含 Allow: /",
          actual: wildcardAllow.length > 0 ? `Allow: ${wildcardAllow.join(", ")}` : "(缺失 Allow: /)",
        });
      }
      if (!wildcardDisallow.includes("/slice-simulator/")) {
        failures.push({
          rule: "robots-prod",
          target: robotsRel,
          message: "生产 robots.txt 未屏蔽内部 /slice-simulator/",
          expected: "User-Agent: * 包含 Disallow: /slice-simulator/",
          actual:
            wildcardDisallow.length > 0
              ? `Disallow: ${wildcardDisallow.join(", ")}`
              : "(缺失 Disallow)",
        });
      }
      if (!parsedRobots.sitemaps.includes(expectedSitemapUrl)) {
        failures.push({
          rule: "robots-sitemap",
          target: robotsRel,
          message: "生产 robots.txt 的 Sitemap 地址缺失或不匹配",
          expected: `Sitemap: ${expectedSitemapUrl}`,
          actual:
            parsedRobots.sitemaps.length > 0
              ? `Sitemap: ${parsedRobots.sitemaps.join(", ")}`
              : "(缺失 Sitemap)",
        });
      }
      robotsSummary =
        failures.length === robotsBefore
          ? `允许公开抓取，排除 /slice-simulator/，Sitemap 指向 ${expectedSitemapUrl}`
          : `未通过（${failures.length - robotsBefore} 项不符，见下方失败详情）`;
    } else {
      // staging 预发模式：整站禁止抓取，不得允许根目录，不得声明 Sitemap
      if (wildcardGroups.length === 0 || !wildcardDisallow.includes("/")) {
        failures.push({
          rule: "robots-staging",
          target: robotsRel,
          message: "预发 robots.txt 必须禁止整站抓取",
          expected: "User-Agent: * 包含 Disallow: /",
          actual:
            wildcardGroups.length === 0
              ? "(无 User-Agent: * 规则)"
              : `Disallow: ${wildcardDisallow.join(", ") || "(无)"}`,
        });
      }
      if (wildcardAllow.includes("/")) {
        failures.push({
          rule: "robots-staging",
          target: robotsRel,
          message: "预发 robots.txt 不得包含 Allow: /",
          expected: "User-Agent: * 仅 Disallow: /，无 Allow: /",
          actual: `Allow: ${wildcardAllow.join(", ")}`,
        });
      }
      if (parsedRobots.sitemaps.length > 0) {
        failures.push({
          rule: "robots-staging",
          target: robotsRel,
          message: "预发 robots.txt 不应暴露 Sitemap 地址",
          expected: "无 Sitemap 指令（见 src/app/robots.ts 预发分支）",
          actual: `Sitemap: ${parsedRobots.sitemaps.join(", ")}`,
        });
      }
      robotsSummary =
        failures.length === robotsBefore
          ? "User-Agent: * 整站 Disallow: /，无 Allow: / 且无 Sitemap"
          : `未通过（${failures.length - robotsBefore} 项不符，见下方失败详情）`;
    }
  }
  const robotsOk = failures.length === robotsBefore;

  // 4. 检查 sitemap.xml
  const sitemapRel = "sitemap.xml";
  const sitemapAbs = join(dir, sitemapRel);
  const sitemapBefore = failures.length;
  let sitemapUrlCount = 0;
  let sitemapSummary = "";
  const sitemapSameOriginPaths: string[] = [];

  if (!existsSync(sitemapAbs)) {
    failures.push({
      rule: "sitemap-missing",
      target: sitemapRel,
      message: "缺少 sitemap.xml 导出文件",
      expected: `存在 ${sitemapRel}`,
      actual: "文件不存在",
    });
    sitemapSummary = "文件不存在";
  } else {
    const sitemapText = readFileSync(sitemapAbs, "utf8");
    const parsedSitemap = parseSitemapXml(sitemapText);
    sitemapUrlCount = parsedSitemap.locs.length;

    if (!parsedSitemap.hasUrlset) {
      failures.push({
        rule: "sitemap-xml",
        target: sitemapRel,
        message: "sitemap.xml 缺少有效的 <urlset> 结构",
        expected: "包含完整的 <urlset>...</urlset> XML 根节点",
        actual: sitemapText.slice(0, 120).replace(/\s+/g, " ") || "(空文件)",
      });
    } else if (options.mode === "production") {
      const seen = new Set<string>();
      for (const loc of parsedSitemap.locs) {
        if (seen.has(loc)) {
          failures.push({
            rule: "sitemap-duplicate",
            target: `${sitemapRel} -> ${loc}`,
            message: "生产 sitemap 包含重复 URL",
            expected: `每个 URL 仅出现一次`,
            actual: `重复出现 ${loc}`,
          });
        }
        seen.add(loc);

        let parsedLoc: URL | null = null;
        try {
          parsedLoc = new URL(loc);
        } catch {
          failures.push({
            rule: "sitemap-url",
            target: `${sitemapRel} -> ${loc}`,
            message: "生产 sitemap 包含非法 URL",
            expected: `以 ${siteUrl} 开头的绝对 URL`,
            actual: loc,
          });
          continue;
        }

        if (parsedLoc.origin !== siteUrl) {
          failures.push({
            rule: "sitemap-origin",
            target: `${sitemapRel} -> ${loc}`,
            message: "生产 sitemap 包含非本站规范域名的 URL",
            expected: `域名为 ${siteUrl}`,
            actual: `${loc} (域名 ${parsedLoc.origin})`,
          });
        } else {
          sitemapSameOriginPaths.push(normalizeRoute(parsedLoc.pathname));
        }

        const forbiddenMatches = findForbiddenSitemapMatches(loc);
        if (forbiddenMatches.length > 0) {
          const detail = forbiddenMatches.map((m) => `${m.segment}（${m.reason}）`).join("、");
          failures.push({
            rule: "sitemap-private-url",
            target: `${sitemapRel} -> ${loc}`,
            message: `生产 sitemap 误列入登录页、私人工作区或非公开路径（命中 ${detail}）`,
            expected: "仅包含公开可收录页面，排除登录页与私人工作区",
            actual: loc,
          });
        }
      }

      for (const entry of parsedSitemap.entries) {
        if (entry.lastmod !== undefined && !isValidW3cDatetime(entry.lastmod)) {
          failures.push({
            rule: "sitemap-lastmod",
            target: entry.loc ? `${sitemapRel} -> ${entry.loc}` : sitemapRel,
            message: "生产 sitemap 的 <lastmod> 日期不符合 W3C Datetime 规范（如 +0000 缺少时区冒号会被 GSC 报 Invalid date）",
            expected: "合法 W3C Datetime（如 YYYY-MM-DD 或 YYYY-MM-DDTHH:mm:ssZ / ±hh:mm）",
            actual: entry.lastmod || "(空字符串)",
          });
        }
      }

      for (const route of routes) {
        const expectedLoc = new URL(route, siteUrl).toString();
        if (!seen.has(expectedLoc)) {
          failures.push({
            rule: "sitemap-missing-url",
            target: `${sitemapRel} (${route})`,
            message: `生产 sitemap 缺少必需的规范 URL`,
            expected: expectedLoc,
            actual:
              parsedSitemap.locs.length > 0
                ? `未收录（当前共 ${parsedSitemap.locs.length} 条 URL）`
                : "(空 sitemap)",
          });
        }
      }

      // 全站公开页 <title> 长度回归守卫：覆盖 sitemap 中所有已导出 HTML，避免非默认抽检页漏出过短/过长标题
      const checkedRouteSet = new Set(routes);
      let checkedSitemapTitles = 0;
      for (const sitemapRoute of new Set(sitemapSameOriginPaths)) {
        if (checkedRouteSet.has(sitemapRoute)) continue;
        const relFile = routeToHtmlFile(sitemapRoute);
        const absFile = join(dir, relFile);
        if (!existsSync(absFile)) continue;

        checkedSitemapTitles += 1;
        const html = readFileSync(absFile, "utf8");
        const extracted = extractHtmlSeo(html);
        const targetLabel = `${sitemapRoute} (${relFile})`;
        const pageTitle = extracted.titles[0];

        if (extracted.titles.length !== 1 || !pageTitle) {
          failures.push({
            rule: "title",
            target: targetLabel,
            message: "公开页面必须包含唯一且非空的 <title>",
            expected: "1 个非空 <title>",
            actual:
              extracted.titles.length === 0
                ? "(缺失)"
                : `${extracted.titles.length} 个 (${extracted.titles.join(" | ") || "空字符串"})`,
          });
        } else if (pageTitle.length < MIN_TITLE_LENGTH) {
          failures.push({
            rule: "title-too-short",
            target: targetLabel,
            message: `<title> 过短（${pageTitle.length} 字符），容易触发 Bing Webmaster「Title too short」错误`,
            expected: `至少 ${MIN_TITLE_LENGTH} 个字符的描述性标题`,
            actual: `"${pageTitle}"（${pageTitle.length} 字符）`,
          });
        } else if (pageTitle.length > MAX_TITLE_LENGTH) {
          failures.push({
            rule: "title-too-long",
            target: targetLabel,
            message: `<title> 过长（${pageTitle.length} 字符），容易触发搜索引擎标题截断或「Title too long」错误`,
            expected: `不超过 ${MAX_TITLE_LENGTH} 个字符`,
            actual: `"${pageTitle}"（${pageTitle.length} 字符）`,
          });
        }
      }

      const titleAuditNote =
        checkedSitemapTitles > 0
          ? `，额外抽验 ${checkedSitemapTitles} 个公开页 <title> 长度`
          : "";
      sitemapSummary =
        failures.length === sitemapBefore
          ? `共 ${sitemapUrlCount} 条 URL，包含 ${routes.length}/${routes.length} 条必需规范 URL，未发现登录页或私人工作区${titleAuditNote}`
          : `共 ${sitemapUrlCount} 条 URL，未通过（${failures.length - sitemapBefore} 项不符，见下方失败详情）`;
    } else {
      // staging 预发模式：src/app/sitemap.ts 返回空数组 -> 空 <urlset>
      if (parsedSitemap.locs.length > 0) {
        const preview = parsedSitemap.locs.slice(0, 3).join(", ");
        const suffix = parsedSitemap.locs.length > 3 ? " ..." : "";
        failures.push({
          rule: "sitemap-staging-nonempty",
          target: sitemapRel,
          message: "预发 sitemap.xml 必须为空（见 src/app/sitemap.ts 预发分支）",
          expected: "0 条 <loc> URL（空 <urlset>）",
          actual: `${parsedSitemap.locs.length} 条 URL (${preview}${suffix})`,
        });
      }
      sitemapSummary =
        failures.length === sitemapBefore
          ? "空 urlset（0 条 URL，符合预发构建约定）"
          : `共 ${sitemapUrlCount} 条 URL，未通过（${failures.length - sitemapBefore} 项不符，见下方失败详情）`;
    }
  }
  const sitemapOk = failures.length === sitemapBefore;

  // 5. 全站导航覆盖守卫（防止核心工具页或 /about/ 再次沦为孤岛页）
  const homeExtracted = extractedByRoute.get("/");
  let sitewideNav: SitewideNavCheckSummary = {
    checked: false,
    checkedRoutes: [],
    missingRoutes: [],
    summary: "跳过（当前样本不含 <header>/<footer> 或为预发模式）",
    ok: true,
  };

  if (options.mode === "production" && homeExtracted?.hasSitewideChrome) {
    const navPaths = new Set<string>();
    for (const href of homeExtracted.sitewideLinks) {
      const resolved = resolveSameOriginLinkPathname(href, "/", siteUrl);
      if (resolved) navPaths.add(normalizeRoute(resolved));
    }

    const expectedNavRoutes = new Set<string>(
      (options.requiredSitewideRoutes ?? []).map(normalizeRoute),
    );
    for (const path of sitemapSameOriginPaths) {
      if (requiresSitewideNavEntry(path)) {
        expectedNavRoutes.add(path);
      }
    }

    const checkedRoutes = [...expectedNavRoutes].sort();
    const missingRoutes: string[] = [];
    for (const route of checkedRoutes) {
      if (!navPaths.has(route)) {
        missingRoutes.push(route);
        failures.push({
          rule: "sitewide-nav-orphan",
          target: `index.html (<header>/<footer>) -> ${route}`,
          message: "公开核心页面未在全站主导航或页脚提供入口（存在孤岛页风险）",
          expected: `在 <header> 或 <footer> 中包含指向 ${route} 的规范链接`,
          actual: `未在 <header> 或 <footer> 中找到 ${route}`,
        });
      }
    }

    const navOk = missingRoutes.length === 0;
    sitewideNav = {
      checked: true,
      checkedRoutes,
      missingRoutes,
      summary: navOk
        ? `覆盖 ${checkedRoutes.length}/${checkedRoutes.length} 个公开核心与工具页，无孤岛遗漏`
        : `缺少 ${missingRoutes.length}/${checkedRoutes.length} 个全站入口 (${missingRoutes.join(", ")})`,
      ok: navOk,
    };
  }

  return {
    ok: failures.length === 0,
    mode: options.mode,
    dir,
    siteUrl,
    routes,
    pages,
    internalLinks,
    sitewideNav,
    robots: { filePath: robotsRel, summary: robotsSummary, ok: robotsOk },
    sitemap: {
      filePath: sitemapRel,
      urlCount: sitemapUrlCount,
      summary: sitemapSummary,
      ok: sitemapOk,
    },
    failures,
  };
}

export function formatReport(result: SeoCheckResult, displayDir?: string): string {
  const lines: string[] = [];
  lines.push(`静态 SEO 回归检查 [mode=${result.mode}]`);
  lines.push(`目录: ${displayDir ?? result.dir}`);
  lines.push(`站点: ${result.siteUrl}`);
  lines.push(`页面: ${result.routes.join(", ")}`);
  lines.push("");

  for (const page of result.pages) {
    lines.push(`${page.ok ? "✓" : "✗"} ${page.route} (${page.filePath})`);
    if (page.title) lines.push(`  title: ${page.title}`);
    if (page.description) lines.push(`  description: ${page.description}`);
    if (page.h1) lines.push(`  h1: ${page.h1}`);
    if (page.canonical) lines.push(`  canonical: ${page.canonical}`);
    if (page.ogUrl) lines.push(`  og:url: ${page.ogUrl}`);
    if (result.mode === "staging" || page.metaRobots.length > 0) {
      lines.push(`  meta robots: ${page.metaRobots.join("; ") || "(无)"}`);
    }
    const jsonLdDetail =
      page.jsonLdCount > 0
        ? `${page.jsonLdCount} 个有效块 (${page.jsonLdTypes.join(", ") || "无 @type"})`
        : "0 个";
    lines.push(`  json-ld: ${jsonLdDetail}`);
  }

  for (const link of result.internalLinks) {
    lines.push(
      `${link.ok ? "✓" : "✗"} 内链: ${link.from} -> ${link.to} (命中 ${link.matchedHrefs.length} 处，导出文件 ${link.targetFile} ${link.targetExists ? "存在" : "不存在"})`,
    );
  }

  if (result.sitewideNav.checked) {
    lines.push(`${result.sitewideNav.ok ? "✓" : "✗"} 全站导航: ${result.sitewideNav.summary}`);
  }

  lines.push(`${result.robots.ok ? "✓" : "✗"} ${result.robots.filePath}: ${result.robots.summary}`);
  lines.push(`${result.sitemap.ok ? "✓" : "✗"} ${result.sitemap.filePath}: ${result.sitemap.summary}`);

  if (result.ok) {
    lines.push("");
    lines.push("✓ 全部通过（0 项失败）");
  } else {
    lines.push("");
    lines.push(`✗ 发现 ${result.failures.length} 项失败：`);
    for (const failure of result.failures) {
      lines.push(`  ✗ [${failure.rule}] ${failure.target}`);
      lines.push(`    说明: ${failure.message}`);
      lines.push(`    预期: ${failure.expected}`);
      lines.push(`    实际: ${failure.actual}`);
    }
  }

  return lines.join("\n");
}

export type ParsedCliArgs = {
  dir: string;
  mode: SeoCheckMode;
  siteUrl: string;
  routes: string[];
  help: boolean;
};

export function inferDefaultMode(env: Record<string, string | undefined> = process.env): SeoCheckMode {
  return env.PRISMIC_RELEASE_LABEL || env.PRISMIC_RELEASE_ID ? "staging" : "production";
}

function parseModeValue(value: string): SeoCheckMode {
  const normalized = value.trim().toLowerCase();
  if (normalized === "production" || normalized === "prod") return "production";
  if (normalized === "staging" || normalized === "release") return "staging";
  throw new Error(`不支持的 --mode 值: ${value}（仅支持 production 或 staging）`);
}

export function parseCliArgs(
  argv: readonly string[],
  env: Record<string, string | undefined> = process.env,
): ParsedCliArgs {
  let dir = DEFAULT_OUT_DIR;
  let mode: SeoCheckMode = inferDefaultMode(env);
  let siteUrl = env.NEXT_PUBLIC_SITE_URL?.trim() || DEFAULT_SITE_URL;
  const routes: string[] = [];
  let help = false;

  const readValue = (flag: string, inline: string | undefined, nextIndex: number): [string, number] => {
    if (inline !== undefined) return [inline, nextIndex - 1];
    const value = argv[nextIndex];
    if (!value || value.startsWith("-")) {
      throw new Error(`参数 ${flag} 缺少值`);
    }
    return [value, nextIndex];
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--help" || token === "-h") {
      help = true;
      continue;
    }

    const eqIndex = token.indexOf("=");
    const flag = eqIndex >= 0 ? token.slice(0, eqIndex) : token;
    const inline = eqIndex >= 0 ? token.slice(eqIndex + 1) : undefined;

    if (flag === "--dir") {
      const [val, next] = readValue(flag, inline, i + 1);
      dir = val;
      i = next;
    } else if (flag === "--mode") {
      const [val, next] = readValue(flag, inline, i + 1);
      mode = parseModeValue(val);
      i = next;
    } else if (flag === "--site-url") {
      const [val, next] = readValue(flag, inline, i + 1);
      siteUrl = val;
      i = next;
    } else if (flag === "--route") {
      const [val, next] = readValue(flag, inline, i + 1);
      routes.push(val);
      i = next;
    } else if (flag === "--routes") {
      const [val, next] = readValue(flag, inline, i + 1);
      routes.push(
        ...val
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      );
      i = next;
    } else {
      throw new Error(`未知参数: ${token}（运行 --help 查看用法）`);
    }
  }

  return {
    dir,
    mode,
    siteUrl,
    routes: routes.length > 0 ? routes : [...DEFAULT_ROUTES],
    help,
  };
}

const USAGE = [
  "用法: node scripts/check-seo.mts [选项]",
  "      pnpm seo:check [-- 选项]",
  "",
  "选项:",
  "  --dir <path>             静态导出目录（默认: out）",
  "  --mode <production|staging>",
  "                           检查模式（默认按 PRISMIC_RELEASE_LABEL/ID 推断，否则 production）",
  "  --site-url <url>         预期站点根 URL（默认取 NEXT_PUBLIC_SITE_URL 或 https://www.lingerer.cn）",
  "  --route <path>           指定检查页面，可重复传入（默认: / 与 /features/medication/）",
  "  --routes <a,b>           逗号分隔的检查页面列表",
  "  -h, --help               显示帮助",
].join("\n");

function runCli(argv: readonly string[]): number {
  let parsed: ParsedCliArgs;
  try {
    parsed = parseCliArgs(argv);
  } catch (error) {
    console.error(`✗ 参数错误: ${error instanceof Error ? error.message : String(error)}`);
    return 2;
  }

  if (parsed.help) {
    console.log(USAGE);
    return 0;
  }

  let result: SeoCheckResult;
  try {
    result = checkStaticSeo({
      dir: parsed.dir,
      mode: parsed.mode,
      siteUrl: parsed.siteUrl,
      routes: parsed.routes,
    });
  } catch (error) {
    console.error(`✗ 检查执行失败: ${error instanceof Error ? error.message : String(error)}`);
    return 2;
  }

  const report = formatReport(result, parsed.dir);
  if (result.ok) {
    console.log(report);
    return 0;
  }

  console.error(report);
  return 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(runCli(process.argv.slice(2)));
}
