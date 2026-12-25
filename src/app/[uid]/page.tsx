import type { Metadata } from "next";
import { asText, type Content } from "@prismicio/client";
import { SliceZone } from "@prismicio/react";
import { LEGAL_STATIC_PAGE_UIDS } from "@/lib/legal";
import { buildMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { createClient } from "@/prismicio";
import { components } from "@/slices";

/**
 * 通用页面：关于我们、解决方案、联系我们 … 都是这一个类型，
 * 内容完全由 slice 拼装，加页面不需要开发介入。
 *
 * 隐私政策（/privacy/）与用户协议（/terms/）已迁出为仓内静态页纳入 Git 管理，
 * generateStaticParams 中显式排除，避免与 Prismic 旧占位文档冲突。
 */
export default async function Page({ params }: PageProps<"/[uid]">) {
  const { uid } = await params;
  const [page, settings] = await Promise.all([
    createClient().getByUID("page", uid),
    getSettings(),
  ]);

  return (
    <SliceZone
      slices={page.data.slices}
      components={components}
      context={{ settings }}
    />
  );
}

function extractHeroHeading(
  slices: Content.PageDocumentData["slices"],
): string {
  for (const slice of slices) {
    if (slice.slice_type === "hero") {
      return asText(slice.primary.heading);
    }
  }
  return "";
}

export async function generateMetadata({
  params,
}: PageProps<"/[uid]">): Promise<Metadata> {
  const { uid } = await params;
  const [page, settings] = await Promise.all([
    createClient().getByUID("page", uid),
    getSettings(),
  ]);
  const heroHeading = extractHeroHeading(page.data.slices);

  return buildMetadata({
    data: page.data,
    shortTitleSuffix: heroHeading || "面向个人与家庭的健康手帐介绍",
    siteName: settings.data.site_name,
    path: `/${uid}/`,
  });
}

/**
 * 静态导出要求动态路由必须有 generateStaticParams —— 构建期就要知道全部路径。
 * 这也是「编译时生成内容」的落点。
 */
export async function generateStaticParams() {
  const pages = await createClient().getAllByType("page");

  return pages
    .filter((page) => !LEGAL_STATIC_PAGE_UIDS.has(page.uid))
    .map((page) => ({ uid: page.uid }));
}
