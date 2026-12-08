# Aurora Racing 打包指南

## 两种打包方式对比

### 1. 主站文件打包 (推荐) - `npm run package:server`

**用途：** 主站日常更新，只上传必要的服务器文件

**包含内容：**
- `index.html` - 主页面（官网）
- 服务器配置文件（如 `.htaccess`, `robots.txt` 等，如果有）

**注意：** 不包含 `telemetry-login.html`，遥测登录页单独打包

**排除内容：**
- `/assets/` - JS/CSS 文件（已在 CDN）
- `/images/` - 图片资源（已在 CDN）
- `/fonts/` - 字体文件（已在 CDN）
- `/files/` - PDF 等文件（已在 CDN）

**压缩包大小：** ~1.5 KB（只有 index.html）

**使用场景：**
- 修改了主站页面结构或内容
- 更新了路由配置
- 所有静态资源已通过 CDN 部署
- **不适用于遥测登录页更新**

### 2. 遥测登录页打包 - `npm run package:telemetry`

**用途：** 遥测登录系统的独立更新和部署

**包含内容：**
- `telemetry-login.html`
- `/assets/` - 完整的 JS/CSS 文件
- `/assets/` - 必需的字体文件（阿里巴巴普惠体）

**特点：**
- 自包含的独立包
- 所有资源使用本地路径
- 不依赖主站 CDN
- 可单独部署到不同服务器

**何时使用：**
- 只更新了遥测登录页面
- 需要独立部署遥测系统
- 遥测系统需要离线运行

## 使用方法

### 宝塔面板部署流程（推荐）

**主站更新流程：**

1. **构建项目**
   ```bash
   npm run build
   ```

2. **上传静态资源到七牛云**（如果 JS/CSS/图片有变化）
   ```bash
   npm run deploy:dist
   ```

3. **打包主站文件**
   ```bash
   npm run package:server
   # 生成：build/aurora-server-YYYYMMDD.zip (~1.5 KB)
   ```

4. **上传到宝塔面板**
   - 打开宝塔面板 → 文件管理
   - 进入网站根目录（通常是 `/www/wwwroot/your-domain/`）
   - 上传 `aurora-server-YYYYMMDD.zip`
   - 解压缩
   - 只需替换 `index.html` 文件
   - **不要上传 /assets/ 文件夹**（已在 CDN）

**遥测登录页更新流程：**

1. **打包遥测登录页**
   ```bash
   npm run package:telemetry
   # 生成：build/telemetry-login/ 目录
   ```

2. **上传到宝塔面板**
   - 上传 `telemetry-login.html` 和相关 assets
   - 这个包是自包含的，包括所有依赖

### 本地构建和打包

```bash
# 1. 构建项目
npm run build

# 2. 部署静态资源到 CDN（首次或资源有更新时）
npm run deploy:assets

# 3. 打包服务器文件
npm run package:server

# 输出：build/aurora-server-YYYYMMDD.zip
```

### 部署流程

**标准更新流程：**

1. **更新 CDN 静态资源**（如果 JS/CSS/图片有变化）
   ```bash
   npm run deploy:assets
   npm run deploy:dist
   ```

2. **打包并上传服务器文件**
   ```bash
   npm run package:server
   # 上传生成的 aurora-server-YYYYMMDD.zip 到服务器
   ```

3. **验证部署**
   - 检查 HTML 文件是否正确加载
   - 确认 CDN 资源可访问
   - 测试页面功能

**完整部署流程：**

```bash
npm run deploy:all
# 包含：build + deploy:assets + deploy:dist + refresh CDN
```

## 压缩包命名规则

- 服务器文件：`aurora-server-YYYYMMDD.zip`
- 遥测登录：`build/telemetry-login/`

## 注意事项

1. **服务器打包前确保 CDN 已更新**
   - HTML 引用的 JS/CSS 文件必须在 CDN 存在
   - 使用 hash 命名的资源文件要保持同步

2. **验证 CDN 链接**
   - 基础 URL: https://cdn.aurora-racing.com
   - 检查 `/assets/`, `/images/`, `/fonts/` 路径

3. **回滚策略**
   - 保留最近 3 个版本的压缩包
   - 记录每次部署的时间戳和 commit hash

## 快速参考

```bash
# 完整构建 + 部署
npm run deploy:all

# 只打包服务器文件
npm run package:server

# 只打包遥测登录
npm run package:telemetry

# 验证 CDN 资源
npm run verify:assets
```
