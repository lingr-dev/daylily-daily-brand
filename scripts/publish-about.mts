/**
 * 把定稿的「关于萱草日签」（page/about）通过 Prismic Migration API 发布到远端。
 *
 * 仅更新 `page/about` 一篇文档，不触碰其他页面、文章或设置。
 *
 * 运行：
 *   node scripts/publish-about.mts --dry-run
 *   PRISMIC_WRITE_TOKEN=... node scripts/publish-about.mts
 *   node --env-file=.env.local scripts/publish-about.mts
 */
import * as prismic from "@prismicio/client";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const LANG = "zh-cn";
const SITE_ORIGIN = "https://www.lingerer.cn";

const h1 = (text: string): prismic.RichTextField =>
  [{ type: "heading1", text, spans: [] }] as prismic.RichTextField;
const h2 = (text: string): prismic.RichTextField =>
  [{ type: "heading2", text, spans: [] }] as prismic.RichTextField;
const p = (...texts: string[]): prismic.RichTextField =>
  texts.map((text) => ({
    type: "paragraph" as const,
    text,
    spans: [],
  })) as prismic.RichTextField;

type LinkSpan = {
  label: string;
  url: string;
};

/** 构造带站内或邮箱超链接的富文本节点，自动计算中文字符偏移。 */
function linkedNode(
  type: "paragraph" | "list-item",
  text: string,
  links: readonly LinkSpan[],
) {
  const spans = links.map(({ label, url }) => {
    const start = text.indexOf(label);
    if (start < 0) {
      throw new Error(`链接文案「${label}」未出现在段落中：${text}`);
    }
    return {
      type: "hyperlink" as const,
      start,
      end: start + label.length,
      data: {
        link_type: "Web" as const,
        url,
      },
    };
  });
  return { type, text, spans };
}

const navLink = (url: string, text: string) => ({
  link_type: "Web" as const,
  url,
  text,
});

const aboutData = {
  meta_title: "关于萱草日签：一本安静的健康手帐，为自己，也为了在乎的家人",
  meta_description:
    "了解萱草日签的出发点、设计坚持、当前可用形态与独立维护者联系方式。面向个人与家庭的安静健康手帐。",
  meta_image: undefined,
  slices: [
    {
      slice_type: "hero",
      variation: "default",
      primary: {
        anchor_id: "",
        eyebrow: "关于萱草日签",
        heading: h1("一本安静的健康手帐，为自己，也为了在乎的家人"),
        body: p(
          "萱草日签是一款面向个人与家庭的健康手帐，用来整理已有的用药与日常安排、留存实际记录，并保留方案变化时的真实来路。目前由独立开发者持续设计、开发与维护。",
        ),
        primary_link: navLink(`${SITE_ORIGIN}/beliefs/`, "阅读萱草主张"),
        secondary_link: navLink(`${SITE_ORIGIN}/tools/`, "免费打印工具"),
      },
      items: [],
    },
    {
      slice_type: "rich_text",
      variation: "default",
      primary: {
        content: [
          { type: "heading2" as const, text: "为什么做萱草日签", spans: [] },
          {
            type: "paragraph" as const,
            text: "做萱草日签的出发点很朴素：当自己或家人开始面对长期的用药与补剂安排，尤其是方案隔一段时间就会调整、或者需要几位家人轮流照看时，日常工具很快就会力不从心。",
            spans: [],
          },
          {
            type: "paragraph" as const,
            text: "闹钟只负责到点响，响完以后到底吃没吃、几点吃的并没有留痕；备忘录和纸条写过一阵就会变乱；家人建群在微信里一遍遍问「早上那片吃了吗」，问的人心里悬着，被问的人也觉得像在应付检查。更麻烦的是，一旦医生调整了方案，旧记录和现在的新安排混在一起，复诊前想回头核对「上个月那几天到底是怎么吃的」，常常谁也说不清。",
            spans: [],
          },
          {
            type: "paragraph" as const,
            text: "我们希望有一本真正顺手的小工具，能把「准备怎么做」和「实际发生了什么」清清楚楚地分开记，并在方案变化后依然留得住过去的背景。",
            spans: [],
          },
          {
            type: "paragraph" as const,
            text: "「萱草」在中国传统里寓意忘忧，也常寄托对家人的牵挂；「日签」意味着每天安静落笔的一页记录。它不想成为催促人打卡的闹钟或考评表，只希望在你和家人需要核对时，翻开就能看到清楚的事实。",
            spans: [],
          },
        ] as prismic.RichTextField,
      },
      items: [],
    },
    {
      slice_type: "feature_grid",
      variation: "card",
      primary: {
        anchor_id: "principles",
        heading: h2("我们坚持的三件事"),
        body: p("把复杂留给背后的数据结构，把安静和清楚留给每天打开它的人。"),
        columns: "3",
        items: [
          {
            icon: "time-line",
            title: "安排和事实分开记",
            description: p(
              "计划表达「准备怎样做」，记录表达「实际发生了什么」。哪怕后来调整了用药方案，回看旧记录时仍保留当时对应的安排与来路。",
            ),
          },
          {
            icon: "parent-line",
            title: "个人可用，协作有边界",
            description: p(
              "一个人就能完整使用；需要家人一起照护时，按明确授权分清谁能看、谁能记，不把家庭关系默认等同于互相看见一切。",
            ),
          },
          {
            icon: "eye-line",
            title: "只整理事实，不替人下判断",
            description: p(
              "不做医学诊断，不给用药或剂量建议，也不把漏记判成失败。我们把记录整理清楚，把判断留给医生、药师和真正做决定的人。",
            ),
          },
        ],
      },
      items: [],
    },
    {
      slice_type: "rich_text",
      variation: "default",
      primary: {
        content: [
          { type: "heading2" as const, text: "现在的形态与使用方式", spans: [] },
          {
            type: "list-item" as const,
            text: "微信小程序（萱草日签丨用药助手用药记录）：当前正式服务入口，支持个人手帐、照护手帐与交换手帐，在微信搜一搜「萱草日签」即可打开。",
            spans: [],
          },
          linkedNode(
            "list-item",
            "官网免费打印工具：免登录、仅在浏览器本地运行的四款 A4 打印与整理工具（服药记录表、家庭照护交接表、复诊准备清单、用药安排时间轴），给习惯纸面记录或想先试一试的人一个顺手的选择。",
            [{ label: "官网免费打印工具", url: `${SITE_ORIGIN}/tools/` }],
          ),
          linkedNode(
            "list-item",
            "持续公开的迭代与理念：你可以在站内「萱草主张」阅读我们的产品取舍，在「更新日志」查看每个版本具体改了什么。",
            [
              { label: "萱草主张", url: `${SITE_ORIGIN}/beliefs/` },
              { label: "更新日志", url: `${SITE_ORIGIN}/changelog/` },
            ],
          ),
          { type: "heading2" as const, text: "谁在维护它", spans: [] },
          linkedNode(
            "paragraph",
            "萱草日签目前由独立开发者设计、开发与维护。我们不靠广告和售卖用户健康数据盈利，已完成网站 ICP 备案、微信小程序备案及公安联网备案。关于个人信息的收集范围、本地工具隐私边界以及非医疗免责条款，你随时可以在站内查阅《隐私政策》与《用户协议》。",
            [
              { label: "《隐私政策》", url: `${SITE_ORIGIN}/privacy/` },
              { label: "《用户协议》", url: `${SITE_ORIGIN}/terms/` },
            ],
          ),
          { type: "heading2" as const, text: "联系与反馈", spans: [] },
          {
            type: "paragraph" as const,
            text: "如果你在使用中遇到不顺手的地方、发现错误，或对产品有建议，欢迎随时联系我：",
            spans: [],
          },
          {
            type: "list-item" as const,
            text: "微信小程序内：进入「我的 → 帮助与反馈」直接留言",
            spans: [],
          },
          linkedNode(
            "list-item",
            "电子邮箱：lingerer_dev@163.com",
            [{ label: "lingerer_dev@163.com", url: "mailto:lingerer_dev@163.com" }],
          ),
        ] as prismic.RichTextField,
      },
      items: [],
    },
  ],
};

const resilientFetch: typeof fetch = async (input, init) => {
  let lastError: unknown;
  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      return await fetch(input, { ...init, signal: AbortSignal.timeout(45_000) });
    } catch (error) {
      lastError = error;
      console.log(
        `  网络重试 ${attempt}/6：${error instanceof Error ? (error.cause as Error)?.message ?? error.message : error}`,
      );
      await new Promise((resolve) => setTimeout(resolve, 5000));
    }
  }
  throw lastError;
};

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const config = JSON.parse(
    await readFile(join(ROOT, "prismic.config.json"), "utf8"),
  ) as { repositoryName: string };

  const readClient = prismic.createClient(config.repositoryName, {
    fetch: resilientFetch,
    fetchOptions: { cache: "no-store" },
  });

  const existing = await readClient.getByUID("page", "about").catch(() => null);
  const migration = prismic.createMigration();

  if (existing) {
    migration.updateDocument(
      { ...existing, data: aboutData } as never,
      "关于萱草日签",
    );
    console.log(`准备更新 page/about（ID: ${existing.id}，共 ${aboutData.slices.length} 个区块）`);
  } else {
    migration.createDocument(
      { type: "page", uid: "about", lang: LANG, data: aboutData } as never,
      "关于萱草日签",
    );
    console.log(`准备新建 page/about（共 ${aboutData.slices.length} 个区块）`);
  }

  if (dryRun) {
    console.log("--dry-run：校验通过，未写入远端。");
    return;
  }

  const writeToken = process.env.PRISMIC_WRITE_TOKEN;
  if (!writeToken) {
    throw new Error(
      [
        "缺少 PRISMIC_WRITE_TOKEN。",
        "",
        "  npx prismic login",
        "  npx prismic token create --write --name about-update --json",
        "",
        "把返回的 token 写入 .env.local（已被 .gitignore 忽略）或直接通过环境变量传入：",
        "  PRISMIC_WRITE_TOKEN=<token> node scripts/publish-about.mts",
      ].join("\n"),
    );
  }

  const client = prismic.createWriteClient(config.repositoryName, {
    writeToken,
    fetch: resilientFetch,
  });

  console.log("写入 migration release（page/about）...");
  await client.migrate(migration, {
    reporter: (event) => console.log(`  ${event.type}`),
  });

  console.log("发布 migration release ...");
  await client.publishMigrationRelease();
  console.log("✓ page/about 发布完成");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
