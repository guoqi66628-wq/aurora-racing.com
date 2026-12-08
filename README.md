# Aurora Racing 官网

深圳技术大学极光电动方程式车队的官方网站，展示车队、赛车、赛事故事和合作伙伴。网站采用响应式设计，面向桌面和移动设备，记录车队从赛车研发到赛场竞逐的成长历程。

官网：[aurora-racing.com](https://aurora-racing.com/)

## 网站内容

- **首页**：车队形象、赛事信息和社交入口。
- **赛车**：历代赛车图片、技术参数和赛事成绩；移动端卡片展示 FSC 成绩。
- **车队故事**：按年份记录车队历程和比赛照片。
- **车队成员与校友**：展示团队成员及校友。
- **合作伙伴与联系**：展示赞助商、社交媒体和联系信息。

2026 年，车队先后参加郑州锦标赛、西班牙赛事和中国赛，并获得中国赛冠军。赛车成绩和历程内容以车队确认的数据为准。

## 技术栈

- **React 19 + TypeScript**：页面组件和交互。
- **Vite**：本地开发与生产构建。
- **Tailwind CSS v4**：响应式布局和样式。
- **Motion**：页面切换与交互动画，使用 `motion/react`。
- **Lucide React**：图标。
- **Hyalite**：支持的桌面浏览器中的玻璃折射效果，并提供普通模糊回退。
- **Vercel Analytics / Speed Insights**：访问与性能观察。
- **Sharp、WebP 与七牛 CDN**：图片处理和静态资源分发。

## 本地开发

建议使用 Node.js 22.12 或更新版本及 npm。克隆仓库后：

```bash
git clone https://github.com/guoqi66628-wq/aurora-racing.com.git
cd aurora-racing.com
npm install
npm run dev
```

开发服务器默认监听 `3000` 端口。项目使用 Vite：开发时图片通常从本地 `public/` 加载，部分字体仍通过 CDN 加载；生产环境根据公开的 `VITE_CDN_URL` 配置使用 CDN。

```bash
npm run lint      # TypeScript 静态检查
npm run build     # 构建到 dist/
npm run preview   # 本地预览构建结果
```

## 目录与内容维护

```text
src/components/       页面区块；赛车数据在 Specs.tsx，车队历程在 Heritage.tsx
src/hooks/            响应式、路由与玻璃效果等 hooks
src/lib/              赛事日程、功能开关和玻璃效果配置
src/utils/            静态资源与图片地址工具
src/App.tsx           官网页面结构
src/index.css         全局样式与主题
public/images/        赛车、历史、赞助商和成员等图片
public/sitemap.xml    官网站点地图
assets/originals/     保留的原始素材，不直接发布
docs/                 官网维护指南与历史归档
scripts/              构建、资源同步、打包与校验脚本
tools/diagnostics/    本地诊断页面
examples/             独立示例，不参与官网构建
deploy/               现有部署配置和保留的辅助项目
```

桌面端通过 URL 的 `#` 路由切换赛车、故事和团队内容，移动端以单页滚动方式展示。首页赛事时间与日程在 `src/lib/raceSchedule.ts` 中维护。赛车的桌面参数及成绩、移动端 FSC 成绩共用 `src/components/Specs.tsx` 中的数据；未知成绩或参数使用 `-` 占位。车队历程的文字和图片顺序在 `src/components/Heritage.tsx` 中维护，故事图片的展示版本位于 `public/images/heritage/display-v1/`。

项目保留了部分辅助平台相关代码，但官网入口目前关闭，不属于本 README 的主要介绍范围。

## 发布与资源

正式网站使用独立的静态站点与 CDN 资源链路。`npm run build` 生成 `dist/`，发布前运行 `npm run lint`，并检查桌面、移动端和实际使用的图片。

新增图片需先同步到七牛对象存储；`npm run deploy:assets:dry` 可预览同步，`npm run deploy:assets` 会执行同步。相关操作需要维护者配置凭证，且会修改线上资源。`npm run verify:assets` 可以检查构建产物中识别出的 CDN 资源；动态拼接的图片路径还需单独确认。之后将构建文件部署到网站根目录，并在线检查页面及图片。

`public/sitemap.xml` 会随构建复制到 `dist/`；发布后可通过 `https://aurora-racing.com/sitemap.xml` 访问并提交给搜索引擎。提交站点地图不保证页面被收录。

不要提交真实密钥、`.env.deploy`、依赖目录或构建产物。`build/`、`dist/` 和 `output/` 是本地产物目录；保留的原片放在 `assets/originals/`，避免被资源同步脚本当作线上图片处理。日常维护见 [官网维护文档](docs/README.md)，协作规范见 [AGENT.md](AGENT.md)。
