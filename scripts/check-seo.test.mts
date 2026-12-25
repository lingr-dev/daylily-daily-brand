import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  checkStaticSeo,
  DEFAULT_SITE_URL,
  findForbiddenSitemapMatches,
  isValidW3cDatetime,
  parseCliArgs,
} from "./check-seo.mts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPT = join(ROOT, "scripts/check-seo.mts");
const FIXTURES = join(ROOT, "tests/seo-fixtures");

function runCli(args: string[], envOverrides: Record<string, string | undefined> = {}) {
  const env: NodeJS.ProcessEnv = { ...process.env };
  delete env.PRISMIC_RELEASE_LABEL;
  delete env.PRISMIC_RELEASE_ID;
  delete env.NEXT_PUBLIC_SITE_URL;
  for (const [key, value] of Object.entries(envOverrides)) {
    if (value === undefined) delete env[key];
    else env[key] = value;
  }

  return spawnSync(process.execPath, [SCRIPT, ...args], {
    cwd: ROOT,
    env,
    encoding: "utf8",
  });
}

function withClonedFixture(fixtureName: string, fn: (dir: string) => void) {
  const tempDir = mkdtempSync(join(tmpdir(), "daylily-seo-test-"));
  try {
    cpSync(join(FIXTURES, fixtureName), tempDir, { recursive: true });
    fn(tempDir);
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
}

test("生产样本：正常通过（CLI 退出码 0，校验两页元数据、JSON-LD、内链、robots 与 sitemap）", () => {
  const run = runCli(["--dir", "tests/seo-fixtures/prod-valid"]);
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /静态 SEO 回归检查 \[mode=production\]/);
  assert.match(run.stdout, /✓ \/ \(index\.html\)/);
  assert.match(run.stdout, /✓ \/features\/medication\/ \(features\/medication\/index\.html\)/);
  assert.match(run.stdout, /json-ld: 1 个有效块 \(SoftwareApplication\)/);
  assert.match(run.stdout, /✓ 内链: \/ -> \/features\/medication\//);
  assert.match(run.stdout, /✓ robots\.txt:/);
  assert.match(run.stdout, /✓ sitemap\.xml:/);
  assert.match(run.stdout, /✓ 全部通过（0 项失败）/);
});

test("预发样本：支持 --mode staging 与 PRISMIC_RELEASE_LABEL 推断，按导出文件验证整站禁抓与空 sitemap", () => {
  const byFlag = runCli(["--dir", "tests/seo-fixtures/staging-valid", "--mode", "staging"]);
  assert.equal(byFlag.status, 0, byFlag.stderr);
  assert.match(byFlag.stdout, /静态 SEO 回归检查 \[mode=staging\]/);
  assert.match(byFlag.stdout, /✓ robots\.txt: User-Agent: \* 整站 Disallow: \//);
  assert.match(byFlag.stdout, /✓ sitemap\.xml: 空 urlset（0 条 URL，符合预发构建约定）/);

  const byEnv = runCli(["--dir", "tests/seo-fixtures/staging-valid"], {
    PRISMIC_RELEASE_LABEL: "preview-release",
  });
  assert.equal(byEnv.status, 0, byEnv.stderr);
  assert.match(byEnv.stdout, /静态 SEO 回归检查 \[mode=staging\]/);
});

test("失败诊断：canonical 指错时非零退出，明确指出出错页面、预期值与实际值", () => {
  const run = runCli(["--dir", "tests/seo-fixtures/prod-wrong-canonical"]);
  assert.equal(run.status, 1);
  assert.match(run.stderr, /\[canonical\] \/features\/medication\/ \(features\/medication\/index\.html\)/);
  assert.match(run.stderr, /预期: https:\/\/www\.lingerer\.cn\/features\/medication\//);
  assert.match(run.stderr, /实际: https:\/\/www\.lingerer\.cn\//);
});

test("失败诊断：私人 URL 或登录页被误列入 sitemap 时非零退出，明确指出出错 URL、预期与实际值", () => {
  const run = runCli(["--dir", "tests/seo-fixtures/prod-private-sitemap"]);
  assert.equal(run.status, 1);
  assert.match(run.stderr, /\[sitemap-private-url\] sitemap\.xml -> https:\/\/www\.lingerer\.cn\/login\//);
  assert.match(run.stderr, /\[sitemap-private-url\] sitemap\.xml -> https:\/\/www\.lingerer\.cn\/app\/workspace\//);
  assert.match(run.stderr, /预期: 仅包含公开可收录页面，排除登录页与私人工作区/);
  assert.match(run.stderr, /实际: https:\/\/www\.lingerer\.cn\/app\/workspace\//);
});

test("判断以导出文件为准：生产产物按 staging 检查失败，预发产物按 production 检查失败", () => {
  const prodAsStaging = checkStaticSeo({
    dir: join(FIXTURES, "prod-valid"),
    mode: "staging",
    siteUrl: DEFAULT_SITE_URL,
  });
  assert.equal(prodAsStaging.ok, false);
  const prodAsStagingRules = new Set(prodAsStaging.failures.map((f) => f.rule));
  assert.ok(prodAsStagingRules.has("robots-staging"));
  assert.ok(prodAsStagingRules.has("sitemap-staging-nonempty"));
  assert.ok(prodAsStagingRules.has("staging-meta-robots"));

  const stagingAsProd = checkStaticSeo({
    dir: join(FIXTURES, "staging-valid"),
    mode: "production",
    siteUrl: DEFAULT_SITE_URL,
  });
  assert.equal(stagingAsProd.ok, false);
  const stagingAsProdRules = new Set(stagingAsProd.failures.map((f) => f.rule));
  assert.ok(stagingAsProdRules.has("robots-prod"));
  assert.ok(stagingAsProdRules.has("sitemap-missing-url"));
  assert.ok(stagingAsProdRules.has("meta-robots"));
});

test("HTML 异常检测：无效 JSON-LD、缺失标题/H1、OG URL 不匹配与首页内链缺失均报错", () => {
  withClonedFixture("prod-valid", (dir) => {
    const homeFile = join(dir, "index.html");
    const brokenHome = readFileSync(homeFile, "utf8")
      .replace(/<title>[^<]*<\/title>/, "")
      .replace(
        '<meta property="og:url" content="https://www.lingerer.cn/" />',
        '<meta property="og:url" content="https://www.lingerer.cn/wrong/" />',
      )
      .replace(
        /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
        '<script type="application/ld+json">{not-valid-json</script>',
      )
      .replace('<a href="/features/medication/">了解用药计划与服药记录</a>', "");
    writeFileSync(homeFile, brokenHome, "utf8");

    const result = checkStaticSeo({ dir, mode: "production", siteUrl: DEFAULT_SITE_URL });
    assert.equal(result.ok, false);
    const rules = new Set(result.failures.map((f) => f.rule));
    assert.ok(rules.has("title"));
    assert.ok(rules.has("og-url"));
    assert.ok(rules.has("json-ld"));
    assert.ok(rules.has("internal-link"));
  });
});

test("内链指向不存在的导出文件时报错", () => {
  withClonedFixture("prod-valid", (dir) => {
    rmSync(join(dir, "features/medication/index.html"));
    const result = checkStaticSeo({ dir, mode: "production", siteUrl: DEFAULT_SITE_URL });
    assert.equal(result.ok, false);
    const rules = new Set(result.failures.map((f) => f.rule));
    assert.ok(rules.has("html-missing"));
    assert.ok(rules.has("internal-link-target"));
  });
});

test("私人路径规则不会误伤现有公开页面，且准确拦截登录与工作区路径", () => {
  const allowedPublicUrls = [
    "https://www.lingerer.cn/",
    "https://www.lingerer.cn/features/medication/",
    "https://www.lingerer.cn/tools/care-handover/",
    "https://www.lingerer.cn/tools/visit-checklist/",
    "https://www.lingerer.cn/tools/medication-timeline/",
    "https://www.lingerer.cn/beliefs/plans-and-records/",
    "https://www.lingerer.cn/privacy/",
    "https://www.lingerer.cn/terms/",
  ];
  for (const url of allowedPublicUrls) {
    assert.deepEqual(findForbiddenSitemapMatches(url), [], `不应误伤公开 URL: ${url}`);
  }

  const forbiddenUrls = [
    "https://www.lingerer.cn/login/",
    "https://www.lingerer.cn/auth/callback/",
    "https://www.lingerer.cn/app/",
    "https://www.lingerer.cn/app/journals/",
    "https://www.lingerer.cn/workspace/",
    "https://www.lingerer.cn/admin/",
    "https://www.lingerer.cn/slice-simulator/",
  ];
  for (const url of forbiddenUrls) {
    assert.ok(findForbiddenSitemapMatches(url).length > 0, `应拦截非公开 URL: ${url}`);
  }
});

test("CLI 参数解析沿用 NEXT_PUBLIC_SITE_URL 与 PRISMIC_RELEASE_* 环境变量约定", () => {
  const defaults = parseCliArgs([], {});
  assert.equal(defaults.dir, "out");
  assert.equal(defaults.mode, "production");
  assert.equal(defaults.siteUrl, DEFAULT_SITE_URL);
  assert.deepEqual(defaults.routes, ["/", "/features/medication/"]);

  const fromEnv = parseCliArgs([], {
    NEXT_PUBLIC_SITE_URL: "https://preview.lingerer.cn",
    PRISMIC_RELEASE_ID: "rel-123",
  });
  assert.equal(fromEnv.mode, "staging");
  assert.equal(fromEnv.siteUrl, "https://preview.lingerer.cn");

  assert.throws(() => parseCliArgs(["--mode", "invalid"], {}));
  assert.throws(() => parseCliArgs(["--unknown"], {}));
});

test("全站导航守卫：含 header/footer 时，核心工具页或 /about/ 漏挂入口会报错", () => {
  withClonedFixture("prod-valid", (dir) => {
    const homeFile = join(dir, "index.html");
    const withChrome = readFileSync(homeFile, "utf8").replace(
      "<main id=\"main\">",
      `<header><a href="/">萱草日签</a><a href="/features/medication/">用药指南</a><a href="/tools/">免费工具</a></header>
      <main id="main">`,
    ).replace(
      "</main>",
      `</main>
      <footer><a href="/features/medication/">服药记录表</a><a href="/tools/">全部工具</a><a href="/beliefs/">主张</a></footer>`,
    );
    writeFileSync(homeFile, withChrome, "utf8");

    const sitemapFile = join(dir, "sitemap.xml");
    const withExtraUrls = readFileSync(sitemapFile, "utf8").replace(
      "</urlset>",
      `<url><loc>https://www.lingerer.cn/tools/</loc></url>
<url><loc>https://www.lingerer.cn/tools/visit-checklist/</loc></url>
<url><loc>https://www.lingerer.cn/about/</loc></url>
</urlset>`,
    );
    writeFileSync(sitemapFile, withExtraUrls, "utf8");

    const failed = checkStaticSeo({ dir, mode: "production", siteUrl: DEFAULT_SITE_URL });
    assert.equal(failed.ok, false);
    assert.equal(failed.sitewideNav.checked, true);
    assert.deepEqual(failed.sitewideNav.missingRoutes, ["/about/", "/tools/visit-checklist/"]);
    assert.ok(failed.failures.some((f) => f.rule === "sitewide-nav-orphan" && f.target.includes("/tools/visit-checklist/")));
    assert.ok(failed.failures.some((f) => f.rule === "sitewide-nav-orphan" && f.target.includes("/about/")));

    // 补齐 footer 入口后通过
    const fixedHome = withChrome.replace(
      "</footer>",
      `<a href="/tools/visit-checklist/">复诊准备清单</a><a href="/about/">关于萱草日签</a></footer>`,
    );
    writeFileSync(homeFile, fixedHome, "utf8");
    const passed = checkStaticSeo({ dir, mode: "production", siteUrl: DEFAULT_SITE_URL });
    assert.equal(passed.ok, true, JSON.stringify(passed.failures));
    assert.equal(passed.sitewideNav.ok, true);
  });
});

test("sitemap <lastmod> 校验：拒绝 Prismic +0000 无冒号偏移与非法日期，接受 W3C Datetime", () => {
  assert.equal(isValidW3cDatetime("2026-12-04"), true);
  assert.equal(isValidW3cDatetime("2026-12-04T00:00:00Z"), true);
  assert.equal(isValidW3cDatetime("2026-12-04T00:00:00.000Z"), true);
  assert.equal(isValidW3cDatetime("2026-12-04T08:00:00+08:00"), true);
  assert.equal(isValidW3cDatetime("2026-12-04T00:00:00+0000"), false);
  assert.equal(isValidW3cDatetime("2026-02-30"), false);

  withClonedFixture("prod-valid", (dir) => {
    const sitemapFile = join(dir, "sitemap.xml");
    const broken = readFileSync(sitemapFile, "utf8").replace(
      "<loc>https://www.lingerer.cn/</loc>",
      "<loc>https://www.lingerer.cn/</loc>\n<lastmod>2026-12-04T00:00:00+0000</lastmod>",
    );
    writeFileSync(sitemapFile, broken, "utf8");

    const failed = checkStaticSeo({ dir, mode: "production", siteUrl: DEFAULT_SITE_URL });
    assert.equal(failed.ok, false);
    assert.ok(
      failed.failures.some(
        (f) =>
          f.rule === "sitemap-lastmod" &&
          f.target.includes("https://www.lingerer.cn/") &&
          f.actual === "2026-12-04T00:00:00+0000",
      ),
    );

    const fixed = broken.replace("2026-12-04T00:00:00+0000", "2026-12-04T00:00:00.000Z");
    writeFileSync(sitemapFile, fixed, "utf8");
    const passed = checkStaticSeo({ dir, mode: "production", siteUrl: DEFAULT_SITE_URL });
    assert.equal(passed.ok, true, JSON.stringify(passed.failures));
  });
});

test("标题长度守卫：拦截过短（<15 字符）与过长（>70 字符）标题，并覆盖 sitemap 中的其他公开页", () => {
  withClonedFixture("prod-valid", (dir) => {
    const homeFile = join(dir, "index.html");
    const originalHome = readFileSync(homeFile, "utf8");

    // 1. 首页标题过短
    writeFileSync(
      homeFile,
      originalHome.replace(/<title>[^<]*<\/title>/, "<title>你和家人的健康手帐</title>"),
      "utf8",
    );
    const tooShort = checkStaticSeo({ dir, mode: "production", siteUrl: DEFAULT_SITE_URL });
    assert.equal(tooShort.ok, false);
    assert.ok(tooShort.failures.some((f) => f.rule === "title-too-short" && f.target.includes("index.html")));

    // 2. 首页标题过长
    const overlyLongTitle = "萱草日签".repeat(20);
    writeFileSync(
      homeFile,
      originalHome.replace(/<title>[^<]*<\/title>/, `<title>${overlyLongTitle}</title>`),
      "utf8",
    );
    const tooLong = checkStaticSeo({ dir, mode: "production", siteUrl: DEFAULT_SITE_URL });
    assert.equal(tooLong.ok, false);
    assert.ok(tooLong.failures.some((f) => f.rule === "title-too-long" && f.target.includes("index.html")));

    // 3. 恢复首页后，sitemap 中其他公开页（如 /about/）标题过短也应被拦截
    writeFileSync(homeFile, originalHome, "utf8");
    mkdirSync(join(dir, "about"), { recursive: true });
    writeFileSync(
      join(dir, "about/index.html"),
      `<!DOCTYPE html><html lang="zh-CN"><head><title>关于萱草日签</title></head><body><h1>关于</h1></body></html>`,
      "utf8",
    );
    const sitemapFile = join(dir, "sitemap.xml");
    writeFileSync(
      sitemapFile,
      readFileSync(sitemapFile, "utf8").replace(
        "</urlset>",
        "<url><loc>https://www.lingerer.cn/about/</loc></url>\n</urlset>",
      ),
      "utf8",
    );

    const secondaryShort = checkStaticSeo({ dir, mode: "production", siteUrl: DEFAULT_SITE_URL });
    assert.equal(secondaryShort.ok, false);
    assert.ok(
      secondaryShort.failures.some(
        (f) => f.rule === "title-too-short" && f.target.includes("/about/"),
      ),
    );
  });
});
