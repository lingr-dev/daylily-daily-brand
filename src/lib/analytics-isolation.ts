/**
 * 第三方统计脚本隔离路由列表。
 *
 * 凡接受用户输入个人用药安排或健康信息的浏览器端工具，均应在此隔离，
 * 不加载百度统计（hm.js），防止第三方脚本访问同源 DOM 或监听交互事件。
 */
export const ANALYTICS_EXCLUDED_PREFIXES = [
  "/tools/medication-timeline",
] as const;

export function isAnalyticsExcludedPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const normalized = pathname.replace(/\/+$/, "") || "/";
  return ANALYTICS_EXCLUDED_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`),
  );
}
