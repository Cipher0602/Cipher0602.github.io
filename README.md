# xixi的博客

这是一个纯静态的个人博客。它包含文章详情、归档、分类、标签、全文搜索、友链、关于页和深浅色切换。没有安装依赖或构建步骤。

## 在电脑上预览

双击 `index.html`。也可以在本目录运行下面的命令，再访问 [本地预览](http://localhost:8765/)。

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

## 用文章模板写作

打开博客页脚的 **写文章**，选择 **打开文章模板**。用 Cipher0602 登录 GitHub，填写标题和正文。编辑框可以粘贴或拖放图片，并用工具栏添加标题、粗体和列表。第一张图片会用作首页文章封面，正文按统一样式排版。

保留标题前的 `[博客]`。模板顶部可以填写分类、标签和摘要。通过 **Preview** 预览，点 **Create** 发布，再刷新博客查看。修改时编辑对应条目，关闭条目可从博客下架。文章和上传的图片是公开的。

## 修改博客资料和示例

在 `content.js` 中修改 `site`，包括站名、署名、副标题、自我介绍和友链。头像文件放在 `assets/` 下，并把 `avatar` 改成类似 `assets/avatar.jpg` 的相对路径。首页封面是 `assets/mountains.jpg`。

在 `posts` 中复制一个示例条目。给它一个唯一且稳定的 `id`、一个 `YYYY-MM-DD` 格式的日期，以及标题、分类、标签、配图和摘要。条目的 `body` 是段落字符串数组，每个字符串对应一段正文。首页、归档、分类、标签和搜索会自动读取文章。

## 发布到 GitHub Pages

1. 在 GitHub 创建一个公开仓库。如果希望网址是 `https://你的用户名.github.io/`，仓库名使用 `你的用户名.github.io`。如果仓库名是 `blog`，网址会是 `https://你的用户名.github.io/blog/`。
2. 将本目录的内容上传到该仓库的根目录，包含 `index.html`、`assets/`、`.nojekyll` 和其他前端文件。
3. 在仓库的 **Settings → Pages** 中，把 **Source** 设为 **Deploy from a branch**，选择上传文件所在分支（通常为 `main`）与 **/ (root)**，然后保存。
4. 发布后可以在 **Settings → Pages** 查看访问地址。更新内容后上传或推送改动即可。

## 示例图片

摄影素材来自 Unsplash。 [首页山景](https://images.unsplash.com/photo-1464822759023-fed622ff2c3b)、[湖畔](https://images.unsplash.com/photo-1470770841072-f978cf4d019e)、[写作](https://images.unsplash.com/photo-1455390582262-044cdead277a)、[田野](https://images.unsplash.com/photo-1470252649378-9c29740c9fa8)。
