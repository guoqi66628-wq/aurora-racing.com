# 打包方式对比

## 文件大小对比

| 打包类型 | 文件名 | 大小 | 说明 |
|---------|--------|------|------|
| **旧版完整打包** | aurora-main-mobile-fluid-20261109.zip | 21 MB | 包含所有资源 |
| **新版服务器打包** | aurora-server-20261111.zip | 2.1 KB | 仅 HTML 文件 |

**压缩比：99.99%**（从 21MB 减少到 2.1KB）

## 详细对比

### 旧版打包（完整资源）
```
aurora-main-mobile-fluid-20261109/
├── assets/
│   ├── *.js (压缩后的 JavaScript)
│   ├── *.css (压缩后的 CSS)
│   └── *.woff2 (字体文件)
├── files/
│   └── sponsorship-brochure.pdf
├── fonts/
│   ├── fonts.css
│   ├── inter-latin.woff2
│   └── outfit-latin.woff2
├── index.html
└── telemetry-login.html

总大小：21 MB
```

### 新版打包（仅服务器文件）
```
aurora-server-20261111/
├── README.md (部署说明)
├── index.html
└── telemetry-login.html

总大小：2.1 KB
```

## 优势分析

### 新版优势

1. **极小的传输大小**
   - 2.1 KB vs 21 MB
   - 上传时间：秒级 vs 分钟级
   - 带宽消耗几乎为零

2. **更快的部署流程**
   - 只需上传 2 个 HTML 文件
   - 无需处理大量静态资源
   - 减少服务器磁盘占用

3. **更清晰的职责分离**
   - 静态资源 → CDN（七牛云）
   - 动态页面 → Web 服务器
   - 符合现代 Web 架构最佳实践

4. **易于维护**
   - 回滚更简单（只需替换 HTML）
   - 版本管理更清晰
   - 减少服务器存储压力

### 何时使用哪种方式

**使用新版 `package:server`（推荐）：**
- ✅ 日常更新部署
- ✅ CDN 已配置并正常工作
- ✅ 静态资源已上传到 CDN
- ✅ 需要快速部署

**使用旧版完整打包：**
- ⚠️ 首次部署（CDN 未配置）
- ⚠️ 离线环境部署
- ⚠️ 需要完全自包含的部署包

## 部署时间对比

| 操作 | 旧版 | 新版 |
|------|------|------|
| 上传时间 | 2-5 分钟 | < 5 秒 |
| 解压时间 | 10-30 秒 | < 1 秒 |
| 总部署时间 | 3-6 分钟 | < 10 秒 |

**时间节省：约 97%**

## 成本效益

### 带宽成本
- 旧版：21 MB × 部署次数
- 新版：2.1 KB × 部署次数
- **节省：每次部署节省 ~21 MB 流量**

### 存储成本
- 旧版：每个版本占用 21 MB
- 新版：每个版本占用 2.1 KB
- **节省：保留 10 个版本只需 21 KB vs 210 MB**

## 使用建议

1. **首次部署：**
   ```bash
   npm run build
   npm run deploy:assets  # 上传所有资源到 CDN
   npm run deploy:dist    # 同步 dist 到 CDN
   npm run package:server # 打包 HTML 上传服务器
   ```

2. **日常更新：**
   ```bash
   # 如果只修改了页面内容/结构
   npm run build
   npm run package:server
   
   # 如果修改了 JS/CSS/图片
   npm run build
   npm run deploy:dist
   npm run package:server
   ```

3. **完整更新（包括新资源）：**
   ```bash
   npm run deploy:all
   npm run package:server
   ```
