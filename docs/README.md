# 官网维护文档

日常维护以 [README](../README.md) 的项目介绍、开发命令和内容位置，以及 [AGENT.md](../AGENT.md) 的协作规范与发布流程为准。这里集中列出容易遗漏的维护事项。

## 内容与图片

- 赛车参数和赛事成绩在 `src/components/Specs.tsx`；未知数据用 `-` 占位，更新后同时检查桌面和移动端。
- 车队故事的文字和图片顺序在 `src/components/Heritage.tsx`；展示图片位于 `public/images/heritage/display-v1/`。
- 首页赛事日期、时区和日程在 `src/lib/raceSchedule.ts`；新增赛事信息前先核对实际安排。
- 图片使用 `getAssetUrl()` 引用，添加照片时先压缩为适合网页显示的 WebP。生产环境引用 CDN，新图片需先同步并检查线上地址。
- 原始素材放在 `assets/originals/`，不要直接放进 `public/images/`：资源同步脚本会处理该目录的 JPG 和 PNG，可能生成或覆盖同名 WebP。
- `public/sitemap.xml` 包含官网首页，构建后部署到站点根目录。新增可独立抓取的页面时再更新。

## 开发与发布

```bash
npm install
npm run dev
npm run lint
npm run build
npm run preview
```

发布前运行检查，确认桌面、移动端、图片和中文内容正常。`dist/` 为生成文件，不直接编辑，也不提交仓库。

静态资源与网站文件通过不同链路发布。同步资源需配置凭证，可先使用 `npm run deploy:assets:dry` 预览，再由维护者执行同步。`npm run verify:assets` 只能核验它从构建产物中识别出的 CDN 路径；动态拼接的故事图片等还需单独核对。部署网站后检查首页、赛事成绩、图片、导航和 `sitemap.xml`。完整操作与回滚注意事项见 [AGENT.md 发布流程](../AGENT.md#14-上线流程)。

国内和境外 CDN 资源需分别同步与验证，具体步骤见 [七牛云与 Vercel 静态资源同步指南](Vercel资源同步维护指南.md)。七牛同步命令不会自动更新 Vercel。

## 玻璃效果

配置集中在 `src/lib/liquidGlass.ts`，接入逻辑在 `src/hooks/useLiquidGlass.ts`。赛车参数和成绩条在桌面支持的浏览器启用折射；成绩条保留模糊以保证可读性。移动端和不支持的环境使用备用效果。修改时检查初始化、切换、窗口缩放和文字可读性；性能与兼容性约定见 [AGENT.md 玻璃效果守则](../AGENT.md#101-液态玻璃真实折射守则)。

本地诊断页面位于 `tools/diagnostics/`，需启动 `npm run dev` 后通过开发服务器访问。它们不参与正式构建。

## 历史资料

[archive/](archive/) 保存旧部署方案、专项交接、阶段记录和玻璃效果调研，供追溯和回滚参考。它们反映的是当时状态，可能与当前实现不一致，不能直接当作现行发布流程。相关历史图表和证据仍保留在 `images/` 与 `phase1-evidence/`。
