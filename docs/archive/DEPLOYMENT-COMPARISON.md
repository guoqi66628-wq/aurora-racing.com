# Aurora Racing 部署方案对比

## 三种方案对比

| 方案 | 服务器内容 | CDN 内容 | 部署包大小 | 可靠性 | 性能 | 成本 |
|------|----------|---------|----------|--------|------|------|
| **A. 混合部署** | HTML + assets | images + fonts | ~500 KB | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | 中等 |
| **B. 完全 CDN** | HTML 仅 | 所有资源 | ~1.4 KB | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | 视流量 |
| **C. 完全本地** | 所有文件 | 无 | ~21 MB | ⭐⭐⭐⭐⭐ | ⭐⭐ | 低 |

## 推荐选择

### 小型项目（月访问 <10,000）
**推荐：方案 C - 完全本地**
- 服务器带宽够用
- 不产生额外 CDN 费用
- 部署虽慢但频率低

### 中型项目（月访问 10,000-100,000）
**推荐：方案 A - 混合部署**
- 图片走 CDN（节省服务器带宽）
- JS/CSS 本地备份（保证可用性）
- 平衡性能和成本

### 大型项目（月访问 >100,000）
**推荐：方案 B - 完全 CDN**
- 全球加速必须
- CDN 费用相比服务器带宽升级更划算
- 配置 CDN 多源保证可靠性

## 成本计算

### 方案 B（完全 CDN）月费用估算

**流量计算：**
```
单次访问流量：
- HTML: 2 KB
- JS: 150 KB
- CSS: 50 KB
- 图片: 1.5 MB
- 字体: 300 KB
= 约 2 MB/次

月访问量 × 2 MB = 月流量
```

**七牛云 CDN 定价（2026）：**
- 0-10 TB: ¥0.24/GB
- 10-50 TB: ¥0.23/GB
- 50-100 TB: ¥0.21/GB

**示例：**
```
10,000 访问/月 × 2 MB = 20 GB
费用: 20 × 0.24 = ¥4.8/月

100,000 访问/月 × 2 MB = 200 GB  
费用: 200 × 0.24 = ¥48/月
```

**对比服务器带宽：**
- 5 Mbps 固定带宽: ~¥50-80/月
- 10 Mbps 固定带宽: ~¥100-150/月

**结论：**
- 访问量小时，CDN 更便宜
- 访问量大且集中时，固定带宽可能更划算

## 建议实施方案

### 当前最优方案：混合部署（方案 A）

**服务器内容：**
```
/www/wwwroot/aurora-racing.com/
├── index.html (2 KB)
├── assets/
│   ├── index-xxx.js (150 KB)
│   └── index-xxx.css (50 KB)
└── (images/fonts 不放)
```

**CDN 内容：**
```
https://cdn.aurora-racing.com/
├── assets/ (同步，作为主要来源)
├── images/ (只在 CDN)
├── fonts/ (只在 CDN)
└── files/ (只在 CDN)
```

**HTML 加载策略：**
```html
<!-- 1. CDN 优先（99% 情况） -->
<link rel="preload" 
      href="https://cdn.aurora-racing.com/assets/index-xxx.js" 
      as="script" 
      crossorigin>

<!-- 2. CDN 加载 -->
<script src="https://cdn.aurora-racing.com/assets/index-xxx.js" 
        onerror="this.onerror=null; this.src='/assets/index-xxx.js'">
</script>

<!-- 3. 自动降级到本地（CDN 故障时） -->
```

**优势总结：**
1. ✅ **图片走 CDN** - 节省服务器 90% 带宽（最大文件）
2. ✅ **JS/CSS 双份** - CDN 优先，本地降级
3. ✅ **部署包 ~500 KB** - 比 21 MB 快很多
4. ✅ **零单点故障** - CDN 挂了网站仍可用
5. ✅ **成本可控** - 图片 CDN 费用 + 服务器只需处理小文件

### 迁移步骤

```bash
# 1. 更新打包脚本
npm run build

# 2. 打包混合部署版本（包含 assets）
npm run package:hybrid  # 新命令，需要创建

# 3. 上传到宝塔
# - 上传 aurora-hybrid-YYYYMMDD.zip (~500 KB)
# - 解压替换 index.html 和 /assets/

# 4. 保持 CDN 同步
npm run deploy:dist

# 5. 验证降级功能
# - 暂时修改 hosts 文件，屏蔽 CDN 域名
# - 访问网站，应该仍然可以使用（从本地 assets 加载）
```
