import type { Metadata } from "next";
import { isFilled, type ImageField, type KeyTextField } from "@prismicio/client";
import { imageKey, ogImagePath } from "@/lib/prismic-image";
import { resolveSeoTitle } from "@/lib/seo-title";
import { site } from "@/lib/site";

/** CMS 页面和代码页面共用以下元信息字段。 */
type SeoFields = {
  meta_title: KeyTextField;
  meta_description: KeyTextField;
  meta_image?: ImageField<never>;
};

type BuildMetadataInput = {
  data: SeoFields;
  /** meta_title 为空时的兜底标题 */
  fallbackTitle?: string | null;
  /** 详情页栏目后缀（如「萱草主张」「新闻动态」），已包含时不重复追加 */
  sectionSuffix?: string | null;
  /** 短标题自动补全的说明语，防止触发 Bing Webmaster「Title too short」 */
  shortTitleSuffix?: string | null;
  /** 品牌名，用于检测是否已含品牌名避免重复并估算完整 <title> 长度 */
  siteName?: string | null;
  /** 强制绕过 layout 的 `%s | 品牌名` 模板（用于首页等自带品牌名的标题） */
  absoluteTitle?: boolean;
  /** 该页的 canonical 路径，如 "/about/" */
  path: string;
};

/**
 * 由 Prismic 的 SEO 字段拼出 Next 的 Metadata。
 *
 * OG 图刻意指向本站的 jpeg 副本而非 Prismic 源：抓取器在国内访问海外域名
 * 常常超时，那结果就是分享出去没有卡片图。详见 src/lib/prismic-image.ts。
 */
export function buildMetadata({
  data,
  fallbackTitle,
  sectionSuffix,
  shortTitleSuffix,
  siteName,
  absoluteTitle,
  path,
}: BuildMetadataInput): Metadata {
  const resolvedTitle = resolveSeoTitle({
    metaTitle: data.meta_title,
    fallbackTitle,
    sectionSuffix,
    shortTitleSuffix,
    siteName,
    absolute: absoluteTitle ?? path === "/",
  });
  const description = data.meta_description || site.description;

  const images = data.meta_image && isFilled.image(data.meta_image)
    ? [
        {
          url: ogImagePath(imageKey(data.meta_image.url)),
          width: data.meta_image.dimensions.width,
          height: data.meta_image.dimensions.height,
          alt:
            data.meta_image.alt ??
            resolvedTitle?.renderedTitle ??
            siteName ??
            site.name,
        },
      ]
    : undefined;

  return {
    title: resolvedTitle?.metadataTitle,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: resolvedTitle?.renderedTitle ?? siteName ?? site.name,
      description,
      url: path,
      images,
    },
  };
}
