import type { MetadataRoute } from "next";
import {
  LEGAL_STATIC_PAGE_UIDS,
  privacyPageMeta,
  termsPageMeta,
} from "@/lib/legal";
import {
  careHandoverTool,
  medicationGuide,
  medicationTimelineTool,
  toolsIndex,
  visitChecklist,
} from "@/lib/product-pages";
import { mergeReleaseNotes } from "@/lib/releases";
import { site } from "@/lib/site";
import { createClient, isReleaseBuild } from "@/prismicio";

/**
 * sitemap.xml 在构建期生成为静态文件，静态导出下正常工作。
 *
 * 预发构建返回空 —— 预发站不该被收录。
 *
 * 注意：sitemap 协议要求绝对 URL，且 `metadataBase` 不作用于这里的 url 字段，
 * 必须自己拼站点根地址。
 */

const absolute = (path: string) => new URL(path, site.url).toString();
/** 静态导出下 metadata route 必须显式声明 force-static */
export const dynamic = "force-static";

/**
 * 将 Prismic 时间戳（如 `2026-09-16T03:40:55+0000`）规范化为 W3C Datetime（UTC `Z`）。
 *
 * Prismic 返回的时区偏移不含冒号（`+0000`），不符合 Sitemap 0.9 / W3C Datetime 规范，
 * Google Search Console 会报 `Invalid date`。补全冒号并转为标准 ISO UTC 字符串即可兼容所有引擎。
 */
function toSitemapLastMod(
  value: string | null | undefined,
): string | undefined {
  if (!value) return undefined;
  const normalized = value.trim().replace(/([+-]\d{2})(\d{2})$/, "$1:$2");
  const timestamp = Date.parse(normalized);
  if (Number.isNaN(timestamp)) return undefined;
  return new Date(timestamp).toISOString();
}

/**
 * 一批文档里最近的发布时间。
 *
 * 用在 /changelog 上：release_note 没有自己的 URL（全部渲染在那一页里），
 * 所以它们不进 sitemap，但它们的发布时间正是那一页的最后更新时间。
 * 规范化为 UTC ISO 时间戳后，按字典序排就是按时间排。
 */
function latestPublication(
  documents: readonly { last_publication_date: string }[],
): string | undefined {
  return documents
    .map((document) => toSitemapLastMod(document.last_publication_date))
    .filter((value): value is string => Boolean(value))
    .sort()
    .at(-1);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (isReleaseBuild) return [];

  const client = createClient();

  const [pages, posts, beliefs, releases] = await Promise.all([
    client.getAllByType("page"),
    client.getAllByType("news_post"),
    client.getAllByType("belief"),
    /* 与 /changelog 页面用的是同一条查询，force-cache 下不会多打一次请求。 */
    client.getAllByType("release_note"),
  ]);

  return [
    { url: absolute("/"), changeFrequency: "weekly", priority: 1 },
    { url: absolute(medicationGuide.path) },
    { url: absolute(toolsIndex.path) },
    { url: absolute(careHandoverTool.path) },
    { url: absolute(visitChecklist.path) },
    { url: absolute(medicationTimelineTool.path) },
    { url: absolute("/news/"), changeFrequency: "weekly", priority: 0.8 },
    { url: absolute("/beliefs/"), changeFrequency: "weekly", priority: 0.8 },
    {
      url: absolute("/changelog/"),
      lastModified: latestPublication(mergeReleaseNotes(releases)),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: absolute(privacyPageMeta.path),
      lastModified: privacyPageMeta.updatedAtIso,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: absolute(termsPageMeta.path),
      lastModified: termsPageMeta.updatedAtIso,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    ...pages
      .filter((page) => !LEGAL_STATIC_PAGE_UIDS.has(page.uid))
      .map((page) => ({
        url: absolute(`/${page.uid}/`),
        lastModified: toSitemapLastMod(page.last_publication_date),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
    ...posts.map((post) => ({
      url: absolute(`/news/${post.uid}/`),
      lastModified: toSitemapLastMod(post.last_publication_date),
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
    ...beliefs.map((belief) => ({
      url: absolute(`/beliefs/${belief.uid}/`),
      lastModified: toSitemapLastMod(belief.last_publication_date),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
