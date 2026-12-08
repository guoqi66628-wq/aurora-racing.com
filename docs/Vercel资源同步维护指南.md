# 七牛云与 Vercel 静态资源同步

## 目标与现状

官网的图片、字体和其他公开静态文件使用 `https://cdn.aurora-racing.com/`。国内 DNS 默认线路指向七牛云，境外线路指向 Vercel。两个平台上的相同路径必须提供相同内容，否则国内外访客会看到不同的图片、字体或资源错误。

- 七牛云资源来源：项目 `public/`；既有命令为 `npm run deploy:assets`。
- Vercel 资源项目：`aurora-racing-cdn`，项目 ID `prj_WT8IVvAObKWkygpxh8ZXMxJ9IGwj`。
- Vercel 团队：`qis-projects-228a13bc`，团队 ID `team_CSVV4zvB5LCtyfZ4iDOrhQQo`。
- CDN 域名：`cdn.aurora-racing.com`；Vercel 资源项目不同于官网项目 `aurora-racing`。
- 2026-12-08 建立的首份 Vercel 副本是静态部署快照，不会随七牛云或 GitHub 自动更新。部署时从七牛云下载当前文件并逐个校验；此方式不应被当成后续自动同步机制。

## 何时同步

只要在 `public/` 新增、修改、替换、重命名或删除网站使用的图片、字体、下载文件等资源，更新七牛云的同时也要更新 Vercel 的资源项目。没有资源变化的纯代码更新不需要重新发布资源项目。

不要迁移 `assets/originals/`、`node_modules/`、源代码、密钥、历史构建文件或七牛云中仅为旧版本保留的文件。保留现有仍被引用的文件，尤其是代码中动态拼接的路径；不能仅凭静态搜索判断旧文件一定无人使用。不要使用七牛云同步的 `--prune` 参数，除非用户明确要求并确认删除范围。

## 发布流程

1. 阅读仓库 `AGENTS.md` 和 `AGENT.md`，确认本地项目及 `public/` 文件的最新状态。保留用户现有修改。检查新增资源的文件名、目录和用途，确保静态路径不变，例如 `public/images/hero/a.webp` 对应 `/images/hero/a.webp`。
2. 在项目根目录运行 `npm run deploy:assets:dry` 查看七牛云计划，再运行 `npm run deploy:assets` 完成同步。脚本可能处理本地图片；同步后重新检查 `public/` 的最终内容。失败时停止，记录缺失项，不要声称两端一致。
3. 从同步后的 `public/` 构建独立的 Vercel 静态部署，保持相对路径和原始文件字节。优先使用单独的临时发布目录或 Vercel Build Output API；不要将官网项目链接或生产部署覆盖成资源项目。仅使用公开资源，绝不将 `.env.deploy`、七牛 AK/SK、Vercel token、`.git` 或其他私密文件打包上传。
4. 使用已登录且有相应权限的 Vercel CLI 或 Vercel 插件，明确选择团队 `qis-projects-228a13bc` 和项目 `aurora-racing-cdn`。先创建待验证部署；生产分阶段发布可使用 `vercel deploy --prebuilt --prod --skip-domain`，验证后按 Vercel 文档将该生产部署 promote。执行命令前应先准备并检查正确的 `.vercel/output` 和项目链接，不能在官网项目目录盲目运行这些命令。若使用其他发布方式，应确保先验证再切流。
5. 静态部署必须对公开资源保留 `Access-Control-Allow-Origin: *` 响应头，以支持跨域字体等资源。不要让 Vercel 的保护机制阻止正式自定义 CDN 域名的匿名访问。对路径、响应内容类型和字体跨域行为做检查。
6. 在待验证部署上，至少比较代表性资源的 HTTP 状态、内容类型、字节或 SHA-256：桌面和移动端首页图、Logo、字体 CSS、字体文件、新增或修改的每个文件。对动态路径、照片集合以及关键资源检查完整性；优先对全部预期资源进行逐文件哈希校验。注意受保护的预览地址可能需要授权，授权测试成功不等于公开地址可匿名访问。
7. 验证通过后将正确的生产部署切换到资源项目的生产域名，确认 Vercel 项目和目标域名无误。再检查 `https://cdn.aurora-racing.com/` 下的实际资源、HTTPS 证书及 CORS。按需刷新七牛云 CDN 缓存，比较国内和境外返回的资源；留意 DNS 缓存和地域线路可能使单次请求不能代表所有地区。必要时使用对应地区真实网络或探测节点，并记录测试来源。
8. 向用户说明七牛云和 Vercel 分别更新的结果、验证范围、是否有失败或尚未验证的地区。若 Vercel 发布失败，保留原有可用部署，明确说明两端可能不同步并处理后重试。

## 特别注意

- 不要在 Vercel 构建中直接把 `cdn.aurora-racing.com` 当成永远指向七牛云的源地址：境外线路已经指向 Vercel，可能取回旧副本，形成循环或更新不到新文件。以已校验的本地 `public/` 为发布输入；如需直接读取七牛云，使用经确认且安全的七牛源站方式，不暴露密钥。
- 首次创建副本只选了本地 `public/` 对应的七牛云文件；资源不在当前 `public/` 中但仍被线上代码引用时，应先找回并核对，再发布，不能静默漏掉。
- 更新七牛云和 Vercel 并非原子操作。尽量先上传新增文件，再更新引用；删除或重命名要考虑旧页面、浏览器和 CDN 缓存。不要未核实就删除旧路径。
- 现有地域分流和自动 HTTPS 续期需持续关注；不要为了省事直接更改默认 DNS 或覆盖七牛云记录。若证书、解析或实际访问异常，保留证据并向用户说明影响。
- `npm run deploy` 目前只包含现有七牛云和站点构建流程，**不会自动同步 Vercel**。不得声称已经自动化。若要真正自动化，应单独实现和测试脚本或 CI，处理登录、权限、失败和回滚，再更新本说明。

参考：[Vercel CLI 部署](https://vercel.com/docs/cli/deploy)、[部署前构建与分阶段发布](https://vercel.com/docs/cli/deploying-from-cli)、[Build Output API](https://vercel.com/docs/build-output-api)。
