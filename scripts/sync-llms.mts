import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { mergeReleaseNotes, toTimeline, type TimelineEntry } from "../src/lib/releases.ts";

export function renderLlms(source: string, entries: TimelineEntry[]): string {
  const heading = "## 产品更新";
  const start = source.indexOf("\n" + heading + "\n");
  const end = source.indexOf("\n## ", start + 1);
  if (start < 0 || end < 0 || start !== source.lastIndexOf("\n" + heading + "\n")) {
    throw new Error("请在 public/llms.txt 中保留唯一的「产品更新」区块及后续标题");
  }

  const recent = entries.slice(0, 3).map(({ note, releasedAt }) => {
    const title = note.data.title;
    return `- [${note.data.version}](https://www.lingerer.cn/changelog/#${note.uid}) · ${releasedAt} · ${title}`;
  });
  const latest = entries[0];
  const block = latest
    ? [`最近收录版本：${latest.note.data.version}（${latest.releasedAt}）`, "", ...recent]
    : ["暂无已收录版本。"];
  return source.slice(0, start) + "\n" + heading + "\n\n" + block.join("\n") + "\n" + source.slice(end);
}

export function syncLlms(check = false) {
  const file = new URL("../public/llms.txt", import.meta.url);
  const current = readFileSync(file, "utf8");
  const next = renderLlms(current, toTimeline(mergeReleaseNotes()));
  if (current === next) return;
  if (check) throw new Error("llms.txt 版本信息过期，请运行 pnpm llms:sync");
  writeFileSync(file, next);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  syncLlms(process.argv.includes("--check"));
}
