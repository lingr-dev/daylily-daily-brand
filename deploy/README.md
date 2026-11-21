# 品牌官网发布与回滚

将完整的 Next.js 静态导出发布到 `/www/wwwroot/daylily-brand/releases/<版本>`。Nginx 通过同级的 `current` 链接读取当前版本。确认下文的首次迁移已完成后，再进行日常线上发布。

## 构建与预览

使用 Node.js 24 和 `package.json` 声明的 pnpm 10.28.2。每次发布用干净的构建目录，从当前版本重新生成 `public/_img/` 和 `out/`。这样 Prismic 已删除的内容和图片不会从上次构建带入新版本。

生产环境使用 Prismic 已发布内容。确保 shell 和 Next.js 环境文件均未配置 `PRISMIC_RELEASE_LABEL` 或 `PRISMIC_RELEASE_ID`。如果 Prismic 仓库设为私有，通过环境变量注入 `PRISMIC_ACCESS_TOKEN`，供图片本地化和 Next.js 构建共用。参见 [环境变量示例](../.env.example)。

```bash
export NEXT_PUBLIC_SITE_URL=https://www.lingerer.cn
pnpm install --frozen-lockfile &&
pnpm tokens:check &&
pnpm exec next typegen &&
pnpm typecheck &&
pnpm lint &&
pnpm build &&
pnpm classes:check
```

全部通过后运行 `pnpm preview`，在 `http://localhost:4000` 检查首页、本次变更页面和图片。记录构建提交和待验收页面。

## 本地演练

本机和部署服务器都需要 Python 3.9 或更高版本。本地模式使用临时目录，无需密钥。

```bash
LAB=$(mktemp -d)
./deploy/deploy.sh demo-1 --local-root "$LAB" &&
./deploy/deploy.sh demo-2 --local-root "$LAB" &&
./deploy/deploy.sh demo-3 --local-root "$LAB" &&
test ! -e "$LAB/releases/demo-1" &&
test "$(readlink "$LAB/current")" = releases/demo-3 &&
./deploy/rollback.sh demo-2 --local-root "$LAB" &&
test "$(readlink "$LAB/current")" = releases/demo-2
```

默认使用仓库根目录的 `out/`。要为各版本使用不同的构建结果，可传 `--out <目录>`。

## 首次迁移 Nginx

生产环境已于 2026-11-21 完成首次迁移。以下步骤供新环境初始化或恢复使用。线上 server 级根目录仍用于运维后台和证书验证，品牌站由独立版本目录提供。

1. 核对实际虚拟主机配置 `/www/server/panel/vhost/nginx/www.lingerer.cn.conf`，保存配置备份。用下面的发布命令准备第一个已验收版本。确认 Nginx 的 `www` 用户能通过 `/www/wwwroot/daylily-brand/current` 读取首页。
2. 在现有 `server` 块中引入 [品牌站 location 示例](nginx.conf.example)。移除旧的 `location ~ ^/map/` 整个区块，并用示例里的 `location = /llms.txt` 替换原定义。保留现有 server 级站点根目录、`/api/` 反代和证书验证配置，继续从旧根目录提供 `/admin/` 和证书验证文件。
3. 用实际在运行的二进制和主配置执行配置检查，通过后再重载 Nginx。验收首页、此次变更的页面、`/llms.txt`、静态资源、`/admin/` 和 `/api/v1/health`，并确认 `/map/` 与不存在的页面返回 404。首次切换异常时，恢复原 Nginx 配置并重载，旧站点目录可继续提供服务。

## 线上发布

脚本通过本机仓库根目录的 `124.222.58.127_id_ed25519` 连接 `root@124.222.58.127`。首次连接前，从可信来源核对主机指纹并录入本机 `known_hosts`，私钥权限为 `600`。

```bash
RELEASE="$(date -u +%Y%m%dT%H%M%SZ)-$(git rev-parse --short HEAD)"
./deploy/deploy.sh "$RELEASE"
```

脚本核对归档 SHA-256，在独立暂存目录解包并检查首页、404 页和 sitemap。发布与回滚共用一把锁，切换 `current` 前会把旧回滚版移出 `releases/`，成功后清理。版本目录最多保留当前版和一个可回滚版本。记录脚本输出的当前版本和回滚版本。此后更新静态站点只需切换链接。

发布后从 HTTPS 访问首页、本次变更页面和资源，检查 sitemap、应已下架的页面及 `/admin/`、`/api/v1/health`。SSH 中断时先核对服务器上 `current` 的目标，再决定是否重试。若发现残留的 `.stage-*`，先核对当前版本和暂存内容，保留仍可能用于恢复的文件。

## 回滚

将下面的 `PREVIOUS` 设为发布时记录的回滚版本：

```bash
./deploy/rollback.sh "$PREVIOUS"
```

回滚只切换 `current`，随后按相同流程验收。两版均会保留，下一次发布会保留当时在线的版本作为回滚目标，清理另一个版本。
