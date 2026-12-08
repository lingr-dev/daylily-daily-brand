---
name: daylily-release-notes
description: 撰写、核对或更新萱草日签 Release Notes、Notion 产品更新、官网更新日志及 llms.txt。读取微信仓库的 Git 标签，维护官网版本清单，检查更新日志和 Agent 产品索引的一致性。
---

# 萱草日签产品更新

让用户在 10–15 秒内看懂这次有什么用，让 LLM Agent 能准确提取哪天、哪个版本、哪项能力发生了什么变化。靠连续、真实的交付记录体现迭代速度。把最有价值的变化放进标题，读者只扫标题也能看懂产品如何演进。

## 读取版本和范围

从 brand 仓库根目录运行，默认只读相邻的小程序仓库。其他检出位置加 `--repo 路径`。

```sh
python3 .agents/skills/daylily-release-notes/scripts/wechat_versions.py
python3 .agents/skills/daylily-release-notes/scripts/wechat_versions.py --all
```

- 默认按 wechat 的 `scripts/gen-display-version.js` 以创建时间倒序取首个日期标签。使用返回的 `notionHeader` 填写日期和版号。日期取标签对应提交的 %cI 前十位。正式版设置页按 `miniprogram/utils/version.ts` 显示 YYYY.MM.DD。勿用上传号、包版本、写稿日或 HEAD 日期。
- `scripts/release.js` 同日加 .2、.3 等后缀。保留完整 `tag` 做内部核对，前台按 `displayVersion` 合并同日更新，避免重复计数。`--all` 另含早期 v0.1.0、v0.1.2，历史稿沿用原号。若上游规则改变，同步调整脚本并对照生成结果。
- 读取[产品更新原页](https://app.notion.com/p/42edae5da7fb811e921aed82a413a2eb)，按上次收录到本次目标标签的范围查看 git log、diff 和实际页面。跨多期逐段核对，确认前后标签的祖先关系。只把提交当作事实线索，按用户任务归并。对照[产品愿景](https://app.notion.com/p/42adae5da7fb81fe85acd35e09de3d37)检查价值与边界。
- 上传脚本在上传前就会打标签。核对上线范围，标签本身无法证明微信审核通过。缺标签、未验收或仅在标签之后的功能留在[内部待发稿](https://app.notion.com/p/430dae5da7fb81aab55acd786cdd7e63)，不编版号，不把 NEXT 计入历史。缺少本地标签时说明缺口，不自行打标或推送。

## 写作与复核

倒序排列，每期一个二级标题，下一行使用脚本返回的日期和版号。再写可选摘要和列表。

- 标题最多 25 字，直接点名功能和变化。摘要限一句、50 字以内，只补充场景、用户价值或与上次的关系。小更新可省略。
- 每期通常 2–5 条，每条正文尽量不超过 30 字。用加粗的「新增」「优化」「修复」开头，每条单独看也能理解。只有一项就写一项。标题、摘要和条目各讲一层信息。
- 沿用界面名称，写出用户能做的动作。区分共同照护与双人互见，说明必要的权限边界。避免医疗建议、主动提醒承诺、未测量的提速数字，以及口号、虚构对白、技术栈、提交号和内部验收事项。
- 例：**健康手帐支持家人交接和临时用药记录**。可用「**新增** 随手记，计划外用药也能直接记录。」替代「统一事实记录流」。

按请求交付草稿或更新原页。写前重读，按版本去重并保留历史与内部子页。检查日期、版本、真实可用范围和字数。

## 同步官网与 llms.txt

只做 Notion 或草稿时保留网站原状。用户要求更新官网或 llms.txt 时，在 brand 根目录操作。

1. 官网版本清单为 `content/releases/releases.json`。核对发布范围后，从脚本输出取 `tag` 和 `releaseDateIso` 填入 `version` 和 `released_at`。新条目将标签的点换成连字符作为 UID。同日修订合并到原条目，保留原 UID 以免旧链接失效，版本取最后确认发布的完整标签。切勿用最新标签直接替换上一期内容。
2. 从 Notion 对应的公开正文提取标题、摘要和变更。无摘要用空数组。新增、优化、修复分别映射到 feature、improvement、fix。排除内部子页和待发稿。官网只展示清单中的版本，Prismic 仅在 UID、版号、日期、标题全匹配时接管正文。改正文时检查远端是否覆盖本地修改。
3. `public/llms.txt` 帮助 Agent 判断适用人群、能做什么、从哪里开始、哪些能力尚未开放。用日常需求解释正式功能名。保留微信入口、授权范围、医疗与提醒边界、官网页面和隐私链接。发版时核对这些静态文字，尤其要区分已开放和预告。发现首页或指南与实际开放范围不符时指出差异。
4. 「产品更新」二级标题及下一个二级标题之间由 `scripts/sync-llms.mts` 生成。构建和开发启动会同步最近收录的版号、日期和最近三期标题及锚点。不要在该区块手写文案或频率数据。将清单和生成后的文件一并交付。

从 brand 根目录运行以下检查。微信仓库不在相邻目录时给第一条命令加 `--repo 路径`。独立构建只需本地清单，不会触发打标、抓取 Notion 或发布。

```sh
python3 .agents/skills/daylily-release-notes/scripts/wechat_versions.py --check-catalog
pnpm llms:sync
pnpm llms:check
pnpm build:next
```

核对 `out/llms.txt` 的最近三期与 `out/changelog/index.html` 的日期、标题、版号、锚点及统计。检查总数不含占位稿或重复版本。仅在另获授权时写入 Prismic、部署网站或改动微信仓库。
