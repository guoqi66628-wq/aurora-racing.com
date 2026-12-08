/**
 * 混合部署打包脚本 - 主站（推荐方案）
 *
 * 包含内容：
 * - index.html
 * - /assets/*.js (JS 文件，作为本地降级备份)
 * - /assets/*.css (CSS 文件，作为本地降级备份)
 *
 * 不包含：
 * - assets/*.woff2 (字体文件，完全走 CDN，16MB+)
 * - images/ (完全走 CDN)
 * - fonts/ (完全走 CDN)
 * - telemetry-login.html (单独打包)
 *
 * 部署策略：
 * - 图片/字体：只在 CDN
 * - JS/CSS：CDN 优先，服务器降级
 * - HTML：服务器
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const distDir = path.join(__dirname, '../dist');
const buildDir = path.join(__dirname, '../build');
const timestamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\..+$/, '').replace('T', '-');
const outputName = `aurora-hybrid-${timestamp}`;
const outputDir = path.join(buildDir, outputName);
const zipPath = path.join(buildDir, `${outputName}.zip`);

function makeHybridHtml(html) {
  const cdnMatch = html.match(/<meta\s+name="aurora-cdn-base"\s+content="([^"]*)"\s*\/?\s*>/);
  if (!cdnMatch || !/^https:\/\/[A-Za-z0-9.-]+(?::\d+)?\/?$/.test(cdnMatch[1])) {
    throw new Error('构建产物缺少有效的 HTTPS CDN 地址，请检查 VITE_CDN_URL。');
  }
  const cdn = cdnMatch[1].replace(/\/$/, '');
  let scripts = 0;
  let styles = 0;

  // A module script's error event includes failures in its static import graph.
  // Insert a new local module on failure; changing src on an existing script does not rerun it.
  html = html.replace(/<script\s+type="module"\s+crossorigin\s+src="(\/assets\/[^"]+\.js)"\s*><\/script>/g, (_tag, local) => {
    scripts++;
    if (!fs.existsSync(path.join(distDir, local.slice(1)))) throw new Error(`缺少入口文件：${local}`);
    return `<script type="module" crossorigin src="${cdn}${local}" onerror="this.onerror=null;const s=document.createElement('script');s.type='module';s.src='${local}';document.head.appendChild(s)"></script>`;
  });
  html = html.replace(/<link\s+rel="modulepreload"\s+crossorigin\s+href="\/assets\/[^"\s]+"\s*\/?\s*>/g, '');
  html = html.replace(/<link\s+rel="stylesheet"\s+crossorigin\s+href="(\/assets\/[^"]+\.css)"\s*\/?\s*>/g, (_tag, local) => {
    styles++;
    if (!fs.existsSync(path.join(distDir, local.slice(1)))) throw new Error(`缺少样式文件：${local}`);
    return `<link rel="stylesheet" crossorigin href="${cdn}${local}" onerror="this.onerror=null;this.href='${local}'">`;
  });
  if (scripts !== 1 || styles === 0) throw new Error(`无法识别主站资源引用（入口 ${scripts}，样式 ${styles}）；停止打包。`);
  return html;
}

function packageHybrid() {
  console.log('\n🔧 打包主站 - 混合部署方案（推荐）\n');

  // 1. 检查 dist 目录
  if (!fs.existsSync(distDir)) {
    console.error('❌ dist 目录不存在，请先运行 npm run build');
    process.exit(1);
  }

  // 2. 创建输出目录
  if (!fs.existsSync(buildDir)) {
    fs.mkdirSync(buildDir, { recursive: true });
  }
  if (fs.existsSync(outputDir) || fs.existsSync(zipPath)) {
    throw new Error(`输出路径已存在，请稍后重试：${outputName}`);
  }
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  console.log(`📁 创建目录: ${outputName}/`);

  // 3. 复制 index.html
  const indexHtml = path.join(distDir, 'index.html');
  if (fs.existsSync(indexHtml)) {
    const html = makeHybridHtml(fs.readFileSync(indexHtml, 'utf8'));
    fs.writeFileSync(path.join(outputDir, 'index.html'), html, 'utf8');
    const size = Buffer.byteLength(html);
    console.log(`   ✅ index.html (${(size / 1024).toFixed(1)} KB)`);
  } else {
    console.error('   ❌ 找不到 index.html');
    process.exit(1);
  }

  // 4. 复制 assets 目录（仅 JS + CSS，不包含字体）
  const assetsDir = path.join(distDir, 'assets');
  if (fs.existsSync(assetsDir)) {
    const outputAssetsDir = path.join(outputDir, 'assets');
    if (!fs.existsSync(outputAssetsDir)) {
      fs.mkdirSync(outputAssetsDir, { recursive: true });
    }

    const files = fs.readdirSync(assetsDir);
    let copiedCount = 0;
    let totalSize = 0;

    for (const file of files) {
      // 只复制 .js 和 .css 文件，跳过字体文件
      if (file.endsWith('.js') || file.endsWith('.css')) {
        const srcPath = path.join(assetsDir, file);
        const destPath = path.join(outputAssetsDir, file);
        fs.copyFileSync(srcPath, destPath);

        const size = fs.statSync(destPath).size;
        totalSize += size;
        copiedCount++;

        console.log(`      - ${file} (${(size / 1024).toFixed(1)} KB)`);
      }
    }

    console.log(`   ✅ assets/ (${copiedCount} 个文件, 总计 ${(totalSize / 1024).toFixed(1)} KB)`);

    if (copiedCount === 0) {
      console.error('   ⚠️  没有找到 JS/CSS 文件');
    }
  } else {
    console.error('   ❌ 找不到 assets 目录');
    process.exit(1);
  }

  // 5. 创建 README
  const readme = `# Aurora Racing 主站 - 混合部署包

## 📦 包含内容

\`\`\`
${outputName}/
├── index.html                   # 主页面 (2 KB)
└── assets/                      # 仅 JS + CSS（本地降级备份）
    ├── index-[hash].js          (约 200 KB)
    ├── index-[hash].css         (约 80 KB)
    ├── main-[hash].js           (约 240 KB)
    └── main-[hash].css          (约 4 KB)

注意：字体文件（.woff2，16MB+）不包含在此包中，完全走 CDN
\`\`\`

## 🚀 部署到阿里云服务器（宝塔面板）

### 部署策略

- **HTML** → 服务器
- **JS/CSS** → CDN 优先，服务器降级备份
- **字体/图片** → 仅 CDN

### 快速部署

1. **上传到宝塔面板**
   - 文件管理 → 进入网站根目录
   - 上传 \`${outputName}.zip\`
   - 右键解压

2. **替换文件**
   - 复制 \`index.html\` 到网站根目录
   - 复制 \`assets/\` 文件夹到网站根目录（覆盖旧版本）

3. **验证 CDN**
   - 发布前运行 \`npm run deploy:dist\`，并确认本次 JS/CSS 在 CDN 可访问
   - 访问网站，检查资源加载

### 工作原理

HTML 中的入口模块和样式优先从 CDN 加载；模块或其静态依赖加载失败时重新加载本地入口，样式失败时切换到本地样式。玻璃效果的延迟模块失败时也会尝试本地文件。图片和字体没有本地降级。

### 优势

✅ **脚本和样式降级** - 加载失败时尝试服务器版本；图片和字体仍依赖 CDN
✅ **快速加载** - 优先使用 CDN 边缘节点
✅ **节省带宽** - 图片/字体完全走 CDN，服务器只处理少量 JS/CSS 降级请求
✅ **部署简便** - 打包约 500 KB，比完整包（21 MB）小得多

## 📊 与子站方案一致

**lab 子站** 和 **financial 子站** 都采用同样的混合部署策略：
- HTML + JS/CSS 在服务器
- 图片在 CDN 或本地 assets
- 保证高可用性

## 🔄 更新流程

\`\`\`bash
# 1. 本地构建
npm run build

# 2. 同步 CDN（图片更新时另运行 npm run deploy:assets）
npm run deploy:dist

# 3. 打包混合部署包
npm run package:hybrid

# 4. 上传到宝塔面板
# - 上传并解压 ${outputName}.zip
# - 替换 index.html 和 assets/
\`\`\`

## 📝 注意事项

1. **首次部署**：确保 CDN 已上传所有图片和字体
2. **CDN 同步**：每次更新 JS/CSS 后，先运行 \`npm run deploy:dist\`
3. **assets 作用**：作为 CDN 的降级备份，不是主要服务来源
4. **字体文件**：完全走 CDN，不在此打包中（节省 16MB）

## 📞 相关文档

- [宝塔面板部署指南（历史记录）](../docs/archive/BAOTA-DEPLOYMENT.md)
- [部署方案对比](../docs/DEPLOYMENT-COMPARISON.md)

---

打包时间: ${new Date().toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' })}
`;

  fs.writeFileSync(path.join(outputDir, 'README.md'), readme, 'utf-8');
  console.log(`   ✅ README.md`);

  // 6. 创建 zip
  console.log('\n📦 创建压缩包...');

  try {
    // Use 7z if available (better compression), otherwise use PowerShell
    try {
      execSync(`7z a -tzip "${zipPath}" "${outputDir}/*"`, {
        stdio: 'ignore'
      });
    } catch {
      // Fallback to PowerShell Compress-Archive
      const psCmd = `Compress-Archive -Path "${outputDir}\\*" -DestinationPath "${zipPath}" -Force`;
      execSync(`powershell -Command "${psCmd}"`, { stdio: 'ignore' });
    }

    const zipSize = fs.statSync(zipPath).size;
    const totalSize = getDirectorySize(outputDir);

    console.log(`\n✅ 混合部署打包完成！\n`);
    console.log(`   包名称: ${outputName}.zip`);
    console.log(`   原始大小: ${(totalSize / 1024).toFixed(1)} KB`);
    console.log(`   压缩大小: ${(zipSize / 1024).toFixed(1)} KB`);
    console.log(`   压缩率: ${((1 - zipSize / totalSize) * 100).toFixed(1)}%`);
    console.log(`\n📍 位置: build/${outputName}.zip`);
    console.log(`\n🚀 部署方式：`);
    console.log(`   1. 上传到宝塔面板`);
    console.log(`   2. 解压到网站根目录`);
    console.log(`   3. 替换 index.html 和 /assets/`);
    console.log(`   4. 完成！\n`);
    console.log(`💡 策略: CDN 优先 + 服务器降级（与 lab、financial 子站一致）\n`);
    console.log(`📦 不含字体文件（16MB+），完全走 CDN\n`);
  } catch (error) {
    console.error('\n❌ 创建压缩包失败:', error.message);
    console.log(`\n✅ 文件已准备在: build/${outputName}/`);
    console.log(`   可以手动压缩该目录上传\n`);
    process.exitCode = 1;
  }
}

packageHybrid();

function getDirectorySize(dir) {
  let size = 0;
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      size += getDirectorySize(filePath);
    } else {
      size += stat.size;
    }
  }

  return size;
}
