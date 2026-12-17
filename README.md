# xixi的博客

这是一个纯静态的个人博客。它包含文章详情、归档、分类、标签、全文搜索、友链、关于页和深浅色切换。没有安装依赖或构建步骤。

## 在电脑上预览

双击 `index.html`。也可以在本目录运行下面的命令，再访问 [本地预览](http://localhost:8765/)。

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

## 用文章模板写作

打开博客页脚的 **写文章**，选择 **打开文章模板**。用 Cipher0602 登录 GitHub，填写标题和正文。编辑框可以粘贴或拖放图片，并用工具栏添加标题、粗体和列表。第一张图片会用作首页文章封面，正文按统一样式排版。

直接填写标题。模板顶部可以填写分类、标签和摘要。通过 **Preview** 预览，点 **Create** 发布。等待 GitHub Pages 部署完成后刷新博客。修改时编辑对应条目，关闭条目可从博客下架。文章和上传的图片是公开的。

把公开的 HTTPS MP3 直链单独放在一段，例如 `[背景音乐](https://example.com/music.mp3)`。博客会显示可手动播放的音频控件，普通的歌曲分享链接仍可以点击打开。

## 修改博客资料和示例

在 `content.js` 中修改 `site`，包括站名、署名、副标题、自我介绍和友链。头像文件放在 `assets/` 下，并把 `avatar` 改成类似 `assets/avatar.jpg` 的相对路径。首页封面是 `assets/mountains.jpg`。

在 `posts` 中复制一个示例条目。给它一个唯一且稳定的 `id`、一个 `YYYY-MM-DD` 格式的日期，以及标题、分类、标签、配图和摘要。条目的 `body` 是段落字符串数组，每个字符串对应一段正文。首页、归档、分类、标签和搜索会自动读取文章。

## 发布到 GitHub Pages

1. 在 GitHub 创建一个公开仓库。如果希望网址是 `https://你的用户名.github.io/`，仓库名使用 `你的用户名.github.io`。如果仓库名是 `blog`，网址会是 `https://你的用户名.github.io/blog/`。
2. 将本目录的内容上传到该仓库的根目录，包含 `index.html`、`assets/`、`.nojekyll` 和其他前端文件。
3. 开启仓库的 **Issues**，将 **Settings → Pages → Source** 设为 **GitHub Actions**，再在 **Actions → Publish blog** 中运行一次工作流。使用其他仓库时，也要在 `publishing.js` 修改仓库地址。
4. 发布后可以在 **Settings → Pages** 查看访问地址。仓库所有者打开、编辑、关闭或重新打开文章时，工作流会自动更新站点。

## 示例图片

摄影素材来自 Unsplash。 [首页山景](https://images.unsplash.com/photo-1464822759023-fed622ff2c3b)、[湖畔](https://images.unsplash.com/photo-1470770841072-f978cf4d019e)、[写作](https://images.unsplash.com/photo-1455390582262-044cdead277a)、[田野](https://images.unsplash.com/photo-1470252649378-9c29740c9fa8)。
