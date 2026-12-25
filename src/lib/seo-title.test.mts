import assert from "node:assert/strict";
import test from "node:test";
import {
  SEO_TITLE_MIN_LENGTH,
  resolveSeoTitle,
} from "./seo-title.ts";

test("首页显式 absolute 标题不重复拼接品牌后缀且长度合规", () => {
  const result = resolveSeoTitle({
    metaTitle: "萱草日签 | 你和家人的健康手帐（用药计划与服药记录）",
    absolute: true,
    siteName: "萱草日签",
  });

  assert.deepEqual(result, {
    metadataTitle: {
      absolute: "萱草日签 | 你和家人的健康手帐（用药计划与服药记录）",
    },
    renderedTitle: "萱草日签 | 你和家人的健康手帐（用药计划与服药记录）",
  });
  assert.ok(result.renderedTitle.length >= SEO_TITLE_MIN_LENGTH);
});

test("短栏目页标题自动追加说明语，长标题保留编辑原文", () => {
  const shortResult = resolveSeoTitle({
    metaTitle: "更新日志",
    fallbackTitle: "更新日志",
    shortTitleSuffix: "产品版本迭代记录与功能更新说明",
    siteName: "萱草日签",
  });
  assert.deepEqual(shortResult, {
    metadataTitle: "更新日志：产品版本迭代记录与功能更新说明",
    renderedTitle: "更新日志：产品版本迭代记录与功能更新说明 | 萱草日签",
  });

  const customLongResult = resolveSeoTitle({
    metaTitle: "萱草日签 2026 年版本更新记录与重要改动汇总",
    fallbackTitle: "更新日志",
    shortTitleSuffix: "产品版本迭代记录与功能更新说明",
    siteName: "萱草日签",
  });
  assert.deepEqual(customLongResult, {
    metadataTitle: {
      absolute: "萱草日签 2026 年版本更新记录与重要改动汇总",
    },
    renderedTitle: "萱草日签 2026 年版本更新记录与重要改动汇总",
  });
});

test("标题已含品牌名时自动去重并按需补全说明语（关于页与新闻页）", () => {
  const aboutResult = resolveSeoTitle({
    metaTitle: "关于萱草日签",
    shortTitleSuffix: "一本安静的健康手帐，为自己，也为了在乎的家人",
    siteName: "萱草日签",
  });
  assert.deepEqual(aboutResult, {
    metadataTitle: {
      absolute: "关于萱草日签：一本安静的健康手帐，为自己，也为了在乎的家人",
    },
    renderedTitle: "关于萱草日签：一本安静的健康手帐，为自己，也为了在乎的家人",
  });

  const shortNewsResult = resolveSeoTitle({
    metaTitle: "萱草日签上线了",
    sectionSuffix: "新闻动态",
    shortTitleSuffix: "个人与家庭健康手帐官网新闻动态",
    siteName: "萱草日签",
  });
  assert.deepEqual(shortNewsResult, {
    metadataTitle: {
      absolute: "萱草日签上线了：个人与家庭健康手帐官网新闻动态",
    },
    renderedTitle: "萱草日签上线了：个人与家庭健康手帐官网新闻动态",
  });
});

test("主张文章详情页自动补充栏目后缀，所有文章保持合适长度", () => {
  const beliefResult = resolveSeoTitle({
    metaTitle: "我们不是到点催你的工具",
    sectionSuffix: "萱草主张",
    shortTitleSuffix: "萱草主张与健康手帐设计理念",
    siteName: "萱草日签",
  });
  assert.deepEqual(beliefResult, {
    metadataTitle: "我们不是到点催你的工具 - 萱草主张",
    renderedTitle: "我们不是到点催你的工具 - 萱草主张 | 萱草日签",
  });

  const veryShortBelief = resolveSeoTitle({
    metaTitle: "关于边界",
    sectionSuffix: "萱草主张",
    shortTitleSuffix: "萱草主张与健康手帐设计理念",
    siteName: "萱草日签",
  });
  assert.deepEqual(veryShortBelief, {
    metadataTitle: "关于边界：萱草主张与健康手帐设计理念",
    renderedTitle: "关于边界：萱草主张与健康手帐设计理念 | 萱草日签",
  });
});

test("空标题返回 undefined，交由 layout 默认标题兜底", () => {
  assert.equal(resolveSeoTitle({ metaTitle: "", fallbackTitle: null }), undefined);
});
