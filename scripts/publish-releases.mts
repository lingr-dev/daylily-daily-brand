/**
 * 把 content/releases/releases.json 里的本地更新日志发布到 Prismic 的 release_note 类型。
 *
 * 运行：
 *   node scripts/publish-releases.mts --dry-run          只解析、打印，不写远端
 *   PRISMIC_WRITE_TOKEN=... node scripts/publish-releases.mts
 *   node --env-file=.env.local scripts/publish-releases.mts
 *
 * 幂等：远端已存在的 uid 默认跳过；`--update` 才用本地稿件覆盖远端内容。
 * 内容先进一个 migration release，脚本最后自动发布。
 */
import * as prismic from "@prismicio/client";
import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const RELEASES_FILE = join(ROOT, "content", "releases", "releases.json");
const LANG = "zh-cn";
const KINDS = new Set(["feature", "improvement", "fix"]);

interface LocalReleaseChange {
  kind: "feature" | "improvement" | "fix";
  description: string;
}

interface LocalRelease {
  uid: string;
  version: string;
  released_at: string;
  title: string;
  summary: string[];
  is_major: boolean;
  changes: LocalReleaseChange[];
}

const p = (texts: string[]): prismic.RichTextField =>
  texts.map((text) => ({
    type: "paragraph" as const,
    text,
    spans: [],
  })) as prismic.RichTextField;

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

function validateReleases(items: LocalRelease[]) {
  for (const item of items) {
    if (!item.uid || !item.version || !item.released_at || !item.title) {
      throw new Error(`release 条目缺少必要字段：${JSON.stringify(item)}`);
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(item.released_at)) {
      throw new Error(`${item.uid}: released_at 格式应为 YYYY-MM-DD`);
    }
    for (const change of item.changes) {
      if (!KINDS.has(change.kind) || !change.description) {
        throw new Error(`${item.uid}: 非法变更条目 ${JSON.stringify(change)}`);
      }
    }
  }
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const update = process.argv.includes("--update");

  const releases = JSON.parse(
    await readFile(RELEASES_FILE, "utf8"),
  ) as LocalRelease[];
  validateReleases(releases);

  console.log(`解析到 ${releases.length} 条本地更新日志`);
  for (const r of releases) {
    console.log(
      `  ${r.uid}  [${r.version}]  ${r.released_at}  ${r.title}（${r.changes.length} 条变更）`,
    );
  }

  const config = JSON.parse(
    await readFile(join(ROOT, "prismic.config.json"), "utf8"),
  ) as { repositoryName: string };

  const readClient = prismic.createClient(config.repositoryName, {
    fetch: resilientFetch,
    fetchOptions: { cache: "no-store" },
  });
  const existing = new Set(
    (
      await readClient.dangerouslyGetAll({
        predicates: prismic.filter.at("document.type", "release_note"),
      })
    ).map((doc) => doc.uid),
  );

  const migration = prismic.createMigration();
  let queued = 0;

  for (const r of releases) {
    const data = {
      version: r.version,
      released_at: r.released_at,
      title: r.title,
      summary: p(r.summary),
      is_major: r.is_major,
      link: { link_type: "Any" as const },
      changes: r.changes.map((c) => ({
        kind: c.kind,
        description: c.description,
      })),
    };

    if (!existing.has(r.uid)) {
      migration.createDocument(
        { type: "release_note", uid: r.uid, lang: LANG, data } as never,
        `${r.version} ${r.title}`,
      );
      queued++;
      console.log(`  新建 release_note/${r.uid}`);
    } else if (update) {
      const found = await readClient.getByUID("release_note", r.uid);
      migration.updateDocument(
        { ...found, data } as never,
        `${r.version} ${r.title}`,
      );
      queued++;
      console.log(`  覆盖 release_note/${r.uid}`);
    } else {
      console.log(`  跳过（已存在）release_note/${r.uid}`);
    }
  }

  if (dryRun) {
    console.log(`\n--dry-run：不写入远端。${queued} 条待写入`);
    return;
  }

  if (queued === 0) {
    console.log("✓ 所有更新日志都已存在，无需写入（要覆盖内容加 --update）");
    return;
  }

  const writeToken = process.env.PRISMIC_WRITE_TOKEN;
  if (!writeToken) {
    throw new Error(
      [
        "缺少 PRISMIC_WRITE_TOKEN。",
        "",
        "  npx prismic login",
        "  npx prismic token create --write --name releases --json",
        "",
        "把返回的 token 写进 .env.local（已被 .gitignore 挡住），然后：",
        "  node --env-file=.env.local scripts/publish-releases.mts",
      ].join("\n"),
    );
  }

  const client = prismic.createWriteClient(config.repositoryName, {
    writeToken,
    fetch: resilientFetch,
  });
  console.log(`写入 migration release（${queued} 条）...`);
  try {
    await client.migrate(migration, {
      reporter: (event) => {
        const doc =
          "data" in event && event.data && "document" in event.data
            ? (event.data.document as { title?: string })
            : undefined;
        console.log(`  ${event.type}${doc?.title ? `：${doc.title}` : ""}`);
      },
    });
  } catch (error) {
    throw new Error(
      [
        `迁移中断：${error instanceof Error ? error.message : error}`,
        "",
        "请到 Prismic Dashboard → Migration Releases 删除残留的 migration release 后重跑。",
      ].join("\n"),
    );
  }

  console.log("发布 migration release ...");
  await client.publishMigrationRelease();
  console.log("✓ 完成");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
