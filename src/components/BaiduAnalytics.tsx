"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { isAnalyticsExcludedPath } from "@/lib/analytics-isolation";

/**
 * 标记当前浏览器页面生命周期内是否曾激活过第三方统计脚本。
 * 仅存在内存中，不写入任何持久化存储。
 */
let analyticsActivatedInSession = false;

/**
 * 百度统计路由隔离包装。
 *
 * - 普通公开页面保持原有 afterInteractive 注入行为不变；
 * - 用户输入个人用药安排的页面（如 /tools/medication-timeline/）跳过注入，
 *   避免第三方脚本在同文档上下文中读取 DOM 或挂载点击监听；
 * - 若用户先访问了站内其他页面（已加载 hm.js），再经客户端路由跳转到隔离路由，
 *   立即触发一次完整文档导航，在干净的页面上下文中打开隔离页。
 */
export function BaiduAnalytics({ siteId }: { siteId: string }) {
  const pathname = usePathname();
  const excluded = isAnalyticsExcludedPath(pathname);

  useEffect(() => {
    if (excluded) {
      const hasInjectedScript =
        Boolean(document.getElementById("baidu-analytics")) ||
        Boolean(document.querySelector('script[src*="hm.baidu.com"]'));

      if (analyticsActivatedInSession || hasInjectedScript) {
        window.location.replace(window.location.href);
      }
      return;
    }

    analyticsActivatedInSession = true;
  }, [excluded]);

  if (excluded) return null;

  return (
    <Script
      id="baidu-analytics"
      strategy="afterInteractive"
      src={`https://hm.baidu.com/hm.js?${siteId}`}
    />
  );
}
