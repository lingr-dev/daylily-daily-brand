<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# 本仓库的约束

品牌官网：Next.js 16 App Router + `output: 'export'` 纯静态导出 + Prismic CMS，
中文单语，面向国内受众。决策依据见 `docs/tech-research.md` 第 12 节。

改动这个仓库前，先知道下面这些边界 —— 它们不是风格偏好，越过去会直接坏掉。

## 独立工作仓库

UIUX 和需求规格使用平级独立仓库。设计令牌脚本从 `../daylily-daily-uiux`
读取源文件，可用 `DAYLILY_UIUX_DIR` 覆盖。站点构建使用已提交的生成物。

## 纯静态导出的硬边界

`output: 'export'` 下这些**不可用**，Next 会让构建失败：

- Draft Mode、ISR / `revalidate`、`revalidateTag`
- 依赖 `Request` 的 Route Handler（非 GET、读 cookie / header / query）
- `cookies()`、`headers()`
- `rewrites` / `redirects` / `headers` 配置、Proxy（middleware）
- Server Actions、Intercepting Routes
- `next/image` 默认 loader

推论：

- **动态路由必须有 `generateStaticParams()`**，否则构建失败。
- 更进一步：**`generateStaticParams()` 返回空数组也会让构建失败**
  （`at least one route must be generated`）。所以每个动态路由背后
  **至少要有一篇文档**。这是运营上的真实风险 —— 把新闻全部下架，
  站点就构建不出来了。单例同理：`/news` 走 `getSingle("news_index")`，
  缺了那篇单例构建一样失败。
- **metadata route（`sitemap.ts` / `robots.ts`）必须显式 `export const dynamic = "force-static"`**。
- 需要「请求期」行为时，不要试图绕过 —— 那说明该功能不属于这条技术路线，
  先回到 `docs/tech-research.md` 重新评估。

## slice 组件必须保持「同构」

`src/app/slice-simulator/page.tsx` 是 client component，它 import `@/slices` 的
`components` 映射。这意味着**所有 slice 组件都会同时出现在 server 树和 client 树里**。

所以 slice 组件：

- **不能是 async**，不能在内部取数（`createClient()`、`fs`、任何 server-only API）。
  数据一律由 page 取好后经 `context` 或直接在 page 层组装。
- 只能用同构的 API。`PrismicImage` 是同构的（静态 JSON import + 纯函数），可以放心用。

## 内容模型只能用 CLI 改

Prismic 官方 agent skill 的硬约束：**绝不手改** `customtypes/**/index.json`、
`src/slices/*/model.json`、`prismicio-types.d.ts`。一律走 `npx prismic ...`：

```sh
npx prismic type create / field add / slice create / slice connect / gen types / push
npx prismic --help          # 不要猜命令语法
npx prismic docs list       # 官方文档可离线查
```

例外：`prismic.config.json` 的 `routes` 官方文档明确允许直接编辑（用于校准路由路径）。

三个易错点：

- **slice 变体之间不继承字段**，每个变体都要独立声明。
- **新增 page 类型要同步三处**：`prismic.config.json` 的 routes、`src/app/` 路由目录、
  该路由的 `generateStaticParams`。
- **`routes` 里声明的类型必须先 push 到 Prismic，否则整站构建失败。**
  `routes` 会随**每一次**查询发给 Content API，远端没有该类型时 Prismic 直接拒掉
  请求：`[Link resolver error] Unknown type / Declared type: <类型>`。
  报错落点是**别的**页面（谁先取数算谁）—— 加 `release_index` 时实测报在
  `/[uid]` 的 `news_post` 查询上，很容易误判成那个页面的问题。
  所以正确顺序是 `npx prismic push` 在前，`pnpm build:next` 在后。

## 图片

- 渲染 Prismic 图片一律用 `<PrismicImage>`。不要直接写 `<img>`，也不要用 `next/image`。
- 图片必须经 `pnpm images` 本地化后才随站点发布。**任何让图片在运行时回到
  Prismic / imgix 域名的改动都是错的** —— 那是本项目要消除的跨境请求。
- 改动 `src/lib/prismic-image.ts` 时注意它被两侧共用（构建脚本 + 组件），
  必须保持纯粹：不依赖 React、不依赖 node 内置模块。

## 样式

- **设计令牌的真相在独立 UIUX 仓库。**
  `src/app/tokens.generated.css` 由 `scripts/sync-tokens.mts` 从
  上游的 `prototypes/daylily-daily/themes/tokens.css` 生成，**不要手改**。
  改色改上游，然后运行 `pnpm tokens:sync`。用 `pnpm tokens:check` 对照选定的 UIUX 检出。

  只用语义 token，不写字面色值：

  | 类别 | token |
  | --- | --- |
  | 纸面 | `bg-surface-base`（宣纸白，全局画布）/ `bg-surface-container`（纯白卡片）/ `bg-sand-wash` |
  | 墨色 | `text-content-primary` / `text-content-body` / `text-content-secondary` / `text-content-muted`（仅大字装饰）/ `text-content-inverse` |
  | 描边 | `border-hair` / `border-sand` / `border-hairline` |
  | 品牌 | `bg-marketing-peach`（仅填充与装饰）/ `text-brand-deep`（橙色系文字唯一合规值）/ `marketing-jade` |
  | 版式 | `text-display` / `text-title-1`…`text-caption` |
  | 本站独有 | `py-section` / `py-section-lg` / `max-w-content` / `rounded-card` |

  命名沿用 UIUX 的通道名，好让两个仓库的 markup 读起来是同一套词汇。
  **不要再自建平行词汇** —— 本仓库此前就自建过一套 `text-ink` / `bg-canvas` /
  `border-line`，与上游一一对应却互不相识；那正是 UIUX 的
  `themes/README.md` 三轮整理反复在消灭的东西。

- **`marketing-peach` 与 `marketing-jade` 不可作文字色。**
  宣纸白上分别只有 1.89:1 和 2.64:1，白字落在 peach 填充上更只有 2.02:1。
  橙色系文字一律 `text-brand-deep`（6.83:1）；主 CTA 用 peach 填充配墨字（7.15:1）。
  详见 `docs/landing-migration.md` §3.2。

- **不要拼动态 class 名**（`lg:grid-cols-${n}`）。Tailwind 靠扫描源码收集 class，
  拼出来的不会被生成。用完整 class 字符串查表。
  注意 Tailwind **只扫 `src/`**（`globals.css` 里 `source(none)` + `@source "../"`）。
  在 `src/` 之外新增 markup 目录时要补 `@source`。
- 站点承诺单一亮色外观，不做 dark mode。
- 不加载中文 webfont（体积以 MB 计）。需要品牌字型时用 `next/font/local` 加载
  **子集化**后的字体，且只用于大标题。
- 交互优先用原生 `<details>` 等无需 client component 的方案。
  注意准确的说法：这样做省下的是**增量** JS，不是把总量压到 0 ——
  App Router 本身就有约 200KB(gzip) 的 React 运行时基线（实测见 README）。
  刻意维持的是「不新增 client 组件」，本项目自身只有 slice 模拟器一个 client 边界。

## 富文本

排版规则集中在 `src/components/RichText.tsx` 的 serializer。不要在各 slice 里散写
`[&_p]:mt-4` 这类 selector hack；确实需要局部覆盖时，传 `components` 参数合并。

## 更新部署

品牌官网的构建、独立版本发布、验收和回滚见 [部署指南](deploy/README.md)。
本地演练使用临时目录。获线上发布授权后，先确认 Nginx 已完成版本目录切换，再运行发布脚本。首次迁移按指南准备初始版本。
仓库根目录的 SSH 私钥仅供本机连接部署主机，禁止提交、上传或输出其内容。

## 验证

改完至少跑：

```sh
pnpm tokens:check                 # 令牌是否与 uiux 漂移
pnpm typecheck && pnpm lint
pnpm build:next                   # 类型、静态导出约束、取数（需要 Prismic 连接）
pnpm classes:check                # 依赖上一步的产物，见下
pnpm build                        # 完整构建 = pnpm images + build:next
```

**`pnpm build:next` 需要 Prismic 连接。** 此前这里写的是「不需要连接也能验证」，
不对 —— 它要为每个页面取数，`generateStaticParams` 更是绕不过去。
`build` 与 `build:next` 的差别只在前者多跑一步 `pnpm images`。

国内直连 `images.prismic.io` / `*.cdn.prismic.io` 偶尔会 `ConnectTimeout`，
重跑一次通常就好 —— 这正是本项目要在构建期消除的那条跨境依赖。

**`classes:check` 不能省。** 无效的 Tailwind 类是**静默忽略**的 —— 不报错、
不警告，页面只是少了那个样式，`typecheck` 和 `lint` 一个都拦不住。
本仓库在一次批量换词里就这样漏过 `bg-surface-container-base` 与
`bg-surface-container-container` 两处。这个脚本把 `src/` 里每个 `className`
token 拿去真实编译产物里核对，所以必须先 `pnpm build:next` 产出 CSS。

**`classes:check` 依赖 `build:next` 产出的 CSS。** 即使 `build:next` 在取数阶段
失败（例如 Prismic 连不上），CSS 也已经产出，`classes:check` 仍然可用。
