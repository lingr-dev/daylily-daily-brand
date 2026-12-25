/**
 * 法律与合规页面元信息。
 *
 * `/privacy/` 与 `/terms/` 改为代码仓内静态页并纳入 Git 版本管理，
 * 不再由 Prismic `page` 动态路由生成。
 *
 * 微信小程序端的隐私披露须与微信公众平台后台审核生效的
 * 《萱草日签丨用药助手用药记录 小程序隐私保护指引》保持一致。
 */

export const LEGAL_STATIC_PAGE_UIDS = new Set<string>(["privacy", "terms"]);

export const legalMeta = {
  brandName: "萱草日签",
  miniprogramName: "萱草日签丨用药助手用药记录",
  siteDomain: "www.lingerer.cn",
  contactEmail: "lingerer_dev@163.com",
  updatedAt: "2026-12-19",
  updatedAtIso: "2026-12-19T00:00:00.000Z",
} as const;

export const privacyPageMeta = {
  path: "/privacy/",
  title: "隐私政策",
  seoTitle: "隐私政策与个人信息保护说明（官网及微信小程序）",
  description:
    "萱草日签官方网站与「萱草日签丨用药助手用药记录」微信小程序的个人信息收集范围、使用规则、本地工具隐私边界、账户注销及联系方式说明。",
  updatedAt: legalMeta.updatedAt,
  updatedAtIso: legalMeta.updatedAtIso,
} as const;

export const termsPageMeta = {
  path: "/terms/",
  title: "用户协议",
  seoTitle: "用户协议与服务使用条款（非医疗边界与照护说明）",
  description:
    "使用萱草日签官方网站及「萱草日签丨用药助手用药记录」微信小程序的服务范围、非医疗免责边界、家庭照护代管责任与账户注销规则。",
  updatedAt: legalMeta.updatedAt,
  updatedAtIso: legalMeta.updatedAtIso,
} as const;
