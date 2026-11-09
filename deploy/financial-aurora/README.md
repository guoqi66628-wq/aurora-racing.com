# Financial Aurora 独立部署

本目录的 `site/` 基于上游 v1.1.0（提交 `8b9fba7f1fee4b7ef97061aa69b1bed5171aed87`），保留进入前的组织选择页面，也可通过工作台顶部切换组织。赛车动画遵循系统减少动态效果设置；用户可手动点击播放开启动画。官网 LAB 下拉菜单指向 `https://financial.aurora-racing.com/`，财务站与官网分别发布。

## 构建和上线

1. 在项目根目录运行 `py -3 deploy/financial-aurora/site/scripts/build.py --output build/financial-aurora-v1.1.0-assets`。Linux/macOS 使用 `python3`。这会生成网站 ZIP、图片 ZIP 和哈希清单。构建目录需为新目录或此前相同构建的目录。
2. 运行 `node --env-file-if-exists=.env.deploy scripts/sync-financial-aurora.cjs` 预演，再加 `--upload` 上传图片。脚本仅写入上游指定的 `financial-aurora/v1.0.0/assets/` 前缀，不覆盖或删除对象；已有同名不同内容时中止。
3. 执行 `node scripts/verify-financial-aurora-cdn.cjs`，检查每个图片在 CDN 的内容与本地一致。
4. 在宝塔为 `financial.aurora-racing.com` 配置 HTTPS，备份原网站文件，将 `build/financial-aurora-v1.1.0-assets/Financial-Aurora-v1.1.0-deploy.zip` 解压到该域名网站根目录。压缩包根目录包含 `index.html` 和 `assets/`；CSS、JS、字体及其许可证均在 `assets/` 中。新包与旧版目录并存不影响运行；确认新版正常后，先备份再自行清理旧版 `css/`、`js/`、`fonts/`。无需上传图片包，也不要上传源码或密钥。哈希路由不需要重写规则。
5. 将 `build/aurora-main-financial-20261109.zip` 解压到官网站点根目录，以发布 LAB 入口。该包保留官网 HTML、JS、CSS、字体和其他运行文件，图片继续使用现有 CDN，不包含本地未提交的图片改动。访问财务子域名检查三个组织及图片，检查官网桌面、移动端菜单。

## 数据和安全

这是公开演示站，默认展示上游提供的数据；两家公司为虚构业务场景，不代表真实企业财务。页面可进行本地编辑，但修改只保存在访问者自己的浏览器，不会同步给其他人或跨设备同步；清理浏览器数据可能丢失修改。没有登录、服务端权限、真实银行付款、飞书 OA 或跨域订单同步。切勿在公开站录入敏感财务信息。各组织可在管理设置中分别导出 JSON 备份。素材授权说明见 `site/README.md` 和 `site/docs/`。