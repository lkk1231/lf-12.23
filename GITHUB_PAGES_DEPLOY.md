# 部署到 GitHub Pages

这个项目已经包含 GitHub Pages 自动部署配置。网站是纯静态页面，不需要安装 Node.js，也不需要构建命令。

## 推荐设置

- 仓库名称：`1223`
- 可见性：`Public`
- 默认分支：`main`
- Pages 来源：`GitHub Actions`
- 最终网址：`https://你的GitHub用户名.github.io/1223/`

## 方法一：从 GitHub 网页上传（最简单）

1. 登录 GitHub，点击右上角 `+`，选择 `New repository`。
2. 仓库名填写 `1223`，选择 `Public`，点击 `Create repository`。
3. 在空仓库页面点击 `uploading an existing file`。
4. 上传以下内容：
   - `index.html`
   - `styles.css`
   - `app.js`
   - `config.js`
   - `robots.txt`
   - `.nojekyll`
   - `assets` 整个文件夹
   - `.github` 整个文件夹
5. 点击 `Commit changes`。
6. 打开仓库的 `Settings` → `Pages`。
7. 在 `Build and deployment` 中把 `Source` 改成 `GitHub Actions`。
8. 回到仓库的 `Actions` 页面，等待 `Deploy birthday site to GitHub Pages` 变成绿色对勾。
9. 在 `Settings` → `Pages` 查看最终网址。

不要上传 `.tools` 文件夹，里面是本机的临时服务器和隧道工具。

## 方法二：使用 Git 命令

先在 GitHub 创建空仓库 `1223`，不要在网页上添加 README、许可证或 `.gitignore`。然后在当前目录执行：

```powershell
git init -b main
git add .
git commit -m "Create birthday website"
git remote add origin https://github.com/你的GitHub用户名/1223.git
git push -u origin main
```

推送完成后，在仓库的 `Settings` → `Pages` 中把来源设为 `GitHub Actions`。

## 隐私说明

GitHub Pages 无法通过免费私人仓库真正隐藏页面。当前网站已设置：

- `robots.txt` 禁止搜索引擎抓取
- HTML `noindex` 禁止收录
- 内容安全策略禁止外部脚本、广告和第三方跳转

知道网址的人仍然可以访问网页和音频。不要在页面中公开住址、手机号、身份证号等敏感信息。
