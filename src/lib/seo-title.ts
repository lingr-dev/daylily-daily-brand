/**
 * 页面 <title> 规范化工具（纯函数，不依赖 React 或 Node 内置模块）。
 *
 * 解决两类真实 SEO 缺陷：
 *   1. Bing Webmaster Site Scan 的「Title too short」错误（字符数过短，缺少语境）；
 *   2. 标题已含品牌名时与 layout `%s | 品牌名` 模板叠加导致的品牌名重复
 *      （例如「关于萱草日签 | 萱草日签」）。
 */

/** Bing Webmaster 等搜索引擎的标题最短下限（低于此值通常触发 Title too short）。 */
export const SEO_TITLE_MIN_LENGTH = 15;

/** 触发自动补全说明语的目标渲染长度，确保中文标题保有清晰语境与安全余量。 */
export const SEO_TITLE_ENRICH_TARGET = 22;

/** 避免触及 Bing 70 字符「Title too long」上限，同时兼顾中文 SERP 显示宽度。 */
export const SEO_TITLE_MAX_LENGTH = 60;

export const DEFAULT_BRAND_NAME = "萱草日签";

export type ResolveSeoTitleInput = {
  /** CMS 或页面配置的标题 */
  metaTitle?: string | null;
  /** metaTitle 为空时的兜底标题 */
  fallbackTitle?: string | null;
  /**
   * 栏目后缀（如「萱草主张」「新闻动态」），用于详情页补充栏目语境。
   * 标题已包含该栏目名时不重复追加。
   */
  sectionSuffix?: string | null;
  /**
   * 标题偏短（预计渲染后仍短于 SEO_TITLE_ENRICH_TARGET）时追加的说明语。
   * 若编辑已在 CMS 填写了完整的长标题，则保留原文不追加。
   */
  shortTitleSuffix?: string | null;
  /** 站点品牌名（用于品牌去重与估算 `%s | 品牌名` 模板拼接后的总长度） */
  siteName?: string | null;
  /** 强制使用 absolute 标题（绕过 layout 的 `%s | 品牌名` 模板） */
  absolute?: boolean;
};

export type ResolvedSeoTitle = {
  /** 传给 Next.js Metadata 的 title 字段 */
  metadataTitle: string | { absolute: string };
  /** 预计最终输出到 <title> 与 og:title 的完整文本 */
  renderedTitle: string;
};

function clean(value: string | null | undefined): string {
  return value ? value.replace(/\s+/g, " ").trim() : "";
}

function renderWithTemplate(
  text: string,
  usesTemplate: boolean,
  brandName: string,
): string {
  return usesTemplate && brandName ? `${text} | ${brandName}` : text;
}

export function resolveSeoTitle(
  input: ResolveSeoTitleInput,
): ResolvedSeoTitle | undefined {
  const base = clean(input.metaTitle) || clean(input.fallbackTitle);
  if (!base) return undefined;

  const brandName = clean(input.siteName) || DEFAULT_BRAND_NAME;
  const hasBrand = Boolean(brandName && base.includes(brandName));
  const usesTemplate = !input.absolute && !hasBrand;

  const section = clean(input.sectionSuffix);
  const shortSuffix = clean(input.shortTitleSuffix);

  let chosen = base;

  if (section && !base.includes(section)) {
    const withSection = `${base} - ${section}`;
    if (
      renderWithTemplate(withSection, usesTemplate, brandName).length <=
      SEO_TITLE_MAX_LENGTH
    ) {
      chosen = withSection;
    }
  }

  if (
    shortSuffix &&
    renderWithTemplate(chosen, usesTemplate, brandName).length <
      SEO_TITLE_ENRICH_TARGET &&
    !base.includes(shortSuffix)
  ) {
    const enriched = `${base}：${shortSuffix}`;
    if (
      renderWithTemplate(enriched, usesTemplate, brandName).length <=
      SEO_TITLE_MAX_LENGTH
    ) {
      chosen = enriched;
    }
  }

  const renderedTitle = renderWithTemplate(chosen, usesTemplate, brandName);
  const metadataTitle = usesTemplate ? chosen : { absolute: chosen };

  return { metadataTitle, renderedTitle };
}
