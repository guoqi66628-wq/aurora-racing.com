# Aurora Racing - 宝塔面板部署指南

## 架构说明

Aurora Racing 采用**前后端分离 + CDN 加速**的现代 Web 架构：

- **静态资源**（JS、CSS、图片、字体）→ 七牛云 CDN
- **HTML 页面**（index.html）→ 宝塔面板管理的 Web 服务器
- **优势**：极速加载、带宽节省、部署简便

## 快速部署（主站更新）

### 第一步：本地构建

```bash
# 进入项目目录
cd d:/桌面/aurora-racing

# 构建生产版本
npm run build
```

### 第二步：上传静态资源（如有 JS/CSS/图片修改）

```bash
# 同步 dist 到 CDN
npm run deploy:dist

# 等待 CDN 刷新（约 5-10 秒）
```

### 第三步：打包主站文件

```bash
# 打包服务器文件
npm run package:server

# 输出：build/aurora-server-20261111.zip (~1.4 KB)
```

### 第四步：宝塔面板上传

1. 登录宝塔面板
2. 点击**文件** → 进入网站根目录（如 `/www/wwwroot/aurora-racing.com/`）
3. 上传 `aurora-server-20261111.zip`
4. 右键解压
5. 复制解压后的 `index.html`，替换网站根目录的旧文件
6. 完成！（访问网站验证）

### 时间统计
- 构建：~15 秒
- 上传 CDN：~10 秒
- 打包：<1 秒
- 上传宝塔：<5 秒
- **总计：~30 秒完成整个部署**

## 遥测登录页部署（独立更新）

### 何时需要

- 只修改了遥测登录页面
- 遥测系统独立部署
- 不影响主站

### 操作步骤

```bash
# 1. 打包遥测登录页
npm run package:telemetry

# 2. 上传 build/telemetry-login/ 目录到宝塔面板
#    - telemetry-login.html
#    - /assets/ 文件夹（包含 JS/CSS）
```

**注意：** 遥测登录页是自包含的，包括所有依赖，不依赖 CDN。

## 宝塔面板配置建议

### 1. 开启 Gzip 压缩

网站设置 → 性能优化 → 开启 Gzip 压缩
- HTML: 等级 9
- 可以进一步减小 index.html 传输大小

### 2. 设置 HTML 缓存

网站设置 → 缓存配置 → 添加规则：
```
文件类型：.html
缓存时间：1 小时
或者使用协商缓存（ETag）
```

### 3. 配置 CDN 回源

如果使用宝塔的 CDN 功能，确保：
- 仅加速 HTML 文件
- 静态资源走七牛云 CDN（已配置）

### 4. 设置伪静态（如需要）

网站设置 → 伪静态 → 自定义规则：
```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

### 5. HTTPS 配置

网站设置 → SSL → Let's Encrypt 免费证书
- 自动续期
- 强制 HTTPS

## 常见问题

### Q1: 上传后页面空白或报错？

**原因：** CDN 资源未同步

**解决：**
```bash
# 1. 确保 CDN 已更新
npm run deploy:dist

# 2. 验证 CDN 文件
curl https://cdn.aurora-racing.com/assets/index-[hash].js

# 3. 清除 CDN 缓存
npm run refresh:cdn
```

### Q2: 图片显示不出来？

**检查清单：**
1. 七牛云 Bucket 权限（公开读取）
2. CDN 域名绑定正确
3. HTTPS 证书配置正确
4. 图片路径大小写匹配

**验证：**
```bash
# 测试图片 URL
curl -I https://cdn.aurora-racing.com/images/logos/web-logo.webp
```

### Q3: 如何回滚版本？

保留最近 3 个打包文件：
```
build/
├── aurora-server-20261111.zip (最新)
├── aurora-server-20261110.zip (昨天)
└── aurora-server-20261109.zip (前天)
```

回滚步骤：
1. 解压旧版本的 zip
2. 复制 index.html 到网站根目录
3. 确保该版本对应的 CDN 资源仍然存在

### Q4: 首次部署如何操作？

**完整部署流程：**

```bash
# 1. 构建项目
npm run build

# 2. 上传所有静态资源到 CDN
npm run deploy:assets  # 上传 images, fonts, files
npm run deploy:dist    # 上传 assets (JS/CSS)

# 3. 打包主站
npm run package:server

# 4. 宝塔面板：
#    - 创建网站（PHP 或静态）
#    - 上传并解压 aurora-server-YYYYMMDD.zip
#    - 配置 SSL 证书
#    - 配置伪静态规则

# 5. 验证：
#    访问 https://your-domain.com
```

### Q5: 多人协作如何避免冲突？

**建议工作流：**

1. **开发环境：** 每人在自己的分支开发
2. **预发布：** 合并到 staging 分支，部署到测试服务器
3. **生产发布：** 
   ```bash
   git checkout main
   git pull
   npm run build
   npm run deploy:all
   npm run package:server
   # 上传到生产服务器
   ```

## 性能优化建议

### 1. 预加载关键资源

在 `index.html` 中添加（已配置）：
```html
<link rel="preconnect" href="https://cdn.aurora-racing.com">
<link rel="dns-prefetch" href="https://cdn.aurora-racing.com">
```

### 2. 监控 CDN 命中率

七牛云后台 → 流量统计 → 查看命中率
- 目标：> 95% 命中率
- 低于 90% 检查缓存配置

### 3. 定期清理旧版本

```bash
# 保留最近 3 个版本
cd build/
ls -t aurora-server-*.zip | tail -n +4 | xargs rm
```

## 快速命令参考

```bash
# 完整构建 + 部署
npm run deploy:all && npm run package:server

# 仅打包主站
npm run package:server

# 仅打包遥测
npm run package:telemetry

# 刷新 CDN 缓存
npm run refresh:cdn

# 验证 CDN 资源
curl -I https://cdn.aurora-racing.com/assets/index-[hash].js
```

## 联系支持

遇到问题？检查：
1. 构建日志：`npm run build` 输出
2. 七牛云控制台：资源是否上传成功
3. 浏览器控制台：F12 查看网络请求
4. 宝塔面板日志：网站日志 → 查看错误日志
