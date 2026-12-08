import assert from "node:assert/strict";
import test from "node:test";
import { mergeReleaseNotes, releaseCadence, toTimeline } from "../src/lib/releases.ts";
import { renderLlms } from "./sync-llms.mts";

const source = "# 产品\n\n## 产品更新\n\n旧版本\n\n## 使用边界\n\n保留本段。\n";
const catalog = [2, 1, 4, 3].map((day) => ({
  uid: `v2026-01-0${day}`,
  version: `v2026.01.0${day}`,
  released_at: `2026-01-0${day}`,
  title: `第 ${day} 期`,
  summary: [], is_major: false, changes: [],
}));

test("版本统计与前三期深链使用同一时间轴，重复生成不改动正文", () => {
  const entries = toTimeline(mergeReleaseNotes([], catalog));
  const result = renderLlms(source, entries);
  assert.equal(releaseCadence(entries)?.latestVersion, "v2026.01.04");
  assert.match(result, /最近收录版本：v2026.01.04（2026-01-04）/);
  assert.deepEqual([...result.matchAll(/#(v[\d-]+)\)/g)].map(m => m[1]),
    ["v2026-01-04", "v2026-01-03", "v2026-01-02"]);
  assert.ok(result.endsWith("## 使用边界\n\n保留本段。\n"));
  assert.equal(renderLlms(result, entries), result);
  assert.doesNotMatch(renderLlms(result, []), /v2026/);
  assert.throws(() => renderLlms("无更新区块", entries));
});

test("只有元数据一致的 CMS 稿可以接管正文", () => {
  const [first, second] = mergeReleaseNotes([], catalog);
  const remote = { ...second, id: "cms" };
  const notes = mergeReleaseNotes([
    { ...first, uid: "next" },
    { ...first, data: { ...first.data, title: "旧稿" } },
    remote,
  ], catalog);
  assert.equal(notes.length, catalog.length);
  assert.equal(notes[0].data.title, first.data.title);
  assert.equal(notes[1].id, "cms");
});

test("拒绝占位稿、日期错误和同日修订重复计数", () => {
  const first = catalog[0];
  for (const change of [
    { version: "NEXT" }, { released_at: "2026-02-30" },
    { uid: "revision", version: first.version + ".2" },
  ]) {
    assert.throws(() => mergeReleaseNotes([], [first, { ...first, uid: "another", ...change }]));
  }
});
