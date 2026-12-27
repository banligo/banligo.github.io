# Logsite

Yingqiu 的个人网站，使用 Jekyll 构建。

## 个人主页

- 在 `index.html` 维护个人简介、联系方式、学术成果、教育背景、奖项与项目经历。
- 在 `_includes/selected-paper.html` 更新首页和学习页共用的论文题目、作者、期刊及 DOI。
- 在 `_includes/study-content.md` 维护 `/study/` 的学位论文、课程笔记、会议和讨论会记录。
- 首页、学习页、日记、归档和 404 页面共用 `_layouts/profile.html` 和 `assets/css/profile.css`。
- 首页的打印样式在 `assets/css/profile.css` 的 `@media print` 中。
- `/study/` 为详细学习与研究记录；`/about.html` 跳转到首页个人介绍。
- `assets/documents/CV-贺迎秋.pdf`：公开简历；替换同名文件即可更新。
- `/seamshift/`：几何迷宫（Geometry Maze），十五关机关、道路拼图与拓扑解谜游戏，入口位于首页“实习与项目经历”；开发、测试和数学规则见 [游戏说明](README-SEAMLOOM.md)。

## Diary 入口与更新

首页不显示 Diary 按钮，顶部导航也不显示 Diary。

**进入方法：滚动到任意页面最底部，点击版权行最前面的 `©` 符号。**
也可以收藏 `https://banligo.github.io/diary/`，直接进入。

- `_diary/`：日记正文，新日记可省略 layout；如需显式指定，请使用 `layout: diary`。
- `_layouts/diary.html`：日记正文布局，含长文目录和返回链接。
- `_layouts/diary-index.html`：日记目录布局。
- `_pages/diary.md`：按年份分组的日记目录。增加日记后，在相应列表中加上链接，使用 `/diary/文件名.html`。
- `assets/images/`、`assets/documents/`：图片和附件。
- 日记页面带有 `noindex, nofollow`，且不列入站点地图；搜索引擎是否及何时移除旧收录由搜索引擎决定。
- 这是低调入口，没有登录或密码保护。知道网址的人仍可访问；公开 GitHub 仓库中也能看到日记原文。

此前创建的 `banligo/diary-private` 仅作为一次性私有备份保留，不是当前入口，也不会自动同步。
本地 `.private/` 已被 Git 和 Jekyll 排除。

## 本地预览与发布

```sh
bundle install
bundle exec jekyll serve --host 127.0.0.1
```

打开 `http://127.0.0.1:4000`。

修改完成后，提交并推送到公开仓库的 `master` 分支，GitHub Pages 会重新构建网站。

首页暂时下线：`_config.yml` 的 `exclude` 中加入了 `/index.html`，构建不会发布根首页，根地址由 `404.html` 返回 404；`/seamshift/` 游戏照常发布。恢复首页时删除这一条排除配置即可，首页源码未删除。
