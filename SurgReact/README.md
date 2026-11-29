# SurgReact 项目网页

简洁的英文论文项目页，版式参考 [RefocusCraft](https://refocuscraft.github.io/)：居中标题、总览视频、摘要、方法图、定性对比和消融实验。

## 本地打开

双击 `index.html` 即可离线查看，无需安装依赖。请保持 `assets/` 和 `videos/` 与网页一起移动。

## 部署到 GitHub Pages

将此目录的**内容**放到仓库根目录，根目录应直接包含：

```text
index.html
.nojekyll
assets/
videos/
```

在 GitHub 仓库中选择 **Settings → Pages → Deploy from a branch → main → /(root) → Save**。[官方配置说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

建议使用 GitHub Desktop 或 Git 上传。论文 PDF 约 44 MiB，总览视频约 26 MiB，超过网页直接上传单文件 25 MiB 的限制；全部文件均小于普通 Git 的 100 MiB 上限。[文件大小说明](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)

所有资源使用相对路径，兼容 GitHub Pages 项目子路径。请先解压压缩包，再上传里面的文件。

## 修改位置

- `index.html`：标题、作者、摘要、方法图和资源链接。
- `assets/css/style.css`：字体、颜色、间距和手机排版。
- `assets/js/gallery.js`：案例映射与同步播放器。
- `assets/js/main.js`：总览视频播放管理。

## 视频内容

保留全部 23 个对比案例（14 个 Ex vivo、9 个 Phantom）、3 个消融案例和 226 个案例视频。总览视频另存于 `assets/videos/overview.mp4`。

全部 23 个对比案例和 3 个消融案例默认按顺序展开，无需选择案例。可使用 All cases / Ex vivo / Phantom 筛选对比域。每个案例有独立的 Play 按钮和共享时间轴，支持半速与全屏，默认循环播放。

消融实验的两个组件案例和一个阶段细化案例全部展开，各自保留 Geometry view 切换，支持 Depth Z、XYZ 和 Surface normal；手机端可横向滑动比较。视频滚动到附近才加载，离开视口后暂停。

源目录没有 `case11`，页面按原补充材料连续编号 01–23。未添加尚未提供的代码仓库、arXiv 编号或会议录用信息。
