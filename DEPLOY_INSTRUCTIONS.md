# GitHub Pages 发布指南 (Vite 版)

按照以下步骤将您的应用发布到 GitHub Pages。

## 1. 准备工作

1. 确保您的电脑上安装了 **Node.js**。
2. 在您的项目文件夹根目录下，打开终端（Terminal）。

## 2. 安装依赖

运行以下命令安装项目所需的库（React, Leaflet 等）：

```bash
npm install
```

## 3. 修改配置 (重要)

打开 `vite.config.ts` 文件，找到 `base` 这一行：

```ts
base: './', 
```
*   通常保持 `./` 即可。
*   如果发布后页面空白，尝试将其改为您的仓库名，例如 `base: '/my-project-name/',`

打开 `package.json`，修改 `homepage` 字段：
将 `<YOUR_GITHUB_USERNAME>` 替换为您的 GitHub 用户名。
将 `<YOUR_REPO_NAME>` 替换为您的仓库名称。

## 4. 推送到 GitHub

如果您还没有将代码上传到 GitHub：

```bash
git init
git add .
git commit -m "Initial commit"
# 创建名为 main 的分支
git branch -M main
# 关联您的远程仓库 (请替换为您自己的仓库地址)
git remote add origin https://github.com/您的用户名/您的仓库名.git
git push -u origin main
```

## 5. 一键部署

在终端运行：

```bash
npm run deploy
```

**发生了什么？**
1. 这个命令会先运行 `npm run build`，Vite 会将您的代码编译成浏览器可读的静态文件，存放在 `dist` 文件夹中。
2. 然后运行 `gh-pages` 工具，将 `dist` 文件夹中的内容推送到 GitHub 的 `gh-pages` 分支。

## 6. 在 GitHub 上开启 Pages

1. 打开您的 GitHub 仓库页面。
2. 点击 **Settings** (设置) > **Pages** (左侧菜单)。
3. 在 **Build and deployment** 下：
   *   **Source**: 选择 `Deploy from a branch`
   *   **Branch**: 选择 `gh-pages` 分支，文件夹选择 `/(root)`。
4. 点击 Save。
5. 等待几分钟，刷新页面，您会看到顶部的链接 (例如 `https://user.github.io/repo/`)，点击即可访问您的地图应用！
