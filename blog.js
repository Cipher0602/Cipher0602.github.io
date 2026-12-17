const main = document.querySelector("main");
const dialog = document.querySelector("#search-dialog");
const searchInput = document.querySelector("#search-input");
const themeToggle = document.querySelector("#theme-toggle");
const samplePosts = typeof posts === "undefined" ? [] : posts;
let orderedPosts;
let categories;
let tags;
let publishingState = "loading";
const dateFormat = new Intl.DateTimeFormat("zh-CN", { dateStyle: "long", timeZone: "UTC" });

function indexPosts(articles) {
  orderedPosts = [...articles].sort((left, right) => right.date.localeCompare(left.date));
  categories = [...new Set(orderedPosts.map(post => post.category))];
  tags = [...new Set(orderedPosts.flatMap(post => post.tags))];
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function route(name, value) {
  return "#" + name + (value === undefined ? "" : "/" + encodeURIComponent(value));
}

function formatDate(date) {
  return '<time datetime="' + escapeHtml(date) + '">' +
    escapeHtml(dateFormat.format(new Date(date + "T00:00:00Z"))) + '</time>';
}

function postCard(post) {
  const href = post.pageUrl || route("post", post.id);
  return `<article class="post-card${post.image ? "" : " post-card-text"}">
    ${post.image ? `<a class="post-image" href="${href}" tabindex="-1" aria-hidden="true"><img src="${escapeHtml(post.image)}" alt="" loading="lazy"></a>` : ""}
    <div class="post-copy">
      <div class="post-meta"><a href="${route("categories", post.category)}">${escapeHtml(post.category)}</a><span aria-hidden="true">·</span>${formatDate(post.date)}</div>
      <h3><a href="${href}">${escapeHtml(post.title)}</a></h3>
      <p>${escapeHtml(post.excerpt)}</p>
      <a class="read-link" href="${href}">阅读全文 <span aria-hidden="true">↗</span></a>
    </div>
  </article>`;
}

function tagLinks(values) {
  return values.map(tag => `<a href="${route("tags", tag)}"># ${escapeHtml(tag)}</a>`).join("");
}

function sidebar() {
  const avatar = site.avatar
    ? `<img class="avatar" src="${escapeHtml(site.avatar)}" alt="">`
    : '<span class="avatar avatar-mark" aria-hidden="true"><span class="brand-mark"></span></span>';
  return `<aside class="sidebar" aria-label="博客信息">
    <section class="side-card profile">
      ${avatar}
      <h2>${escapeHtml(site.author)}</h2>
      <p>${escapeHtml(site.bio)}</p>
      <div class="stats">
        <a href="#archive"><strong>${orderedPosts.length}</strong><span>文章</span></a>
        <a href="#categories"><strong>${categories.length}</strong><span>分类</span></a>
        <a href="#tags"><strong>${tags.length}</strong><span>标签</span></a>
      </div>
      <a class="profile-link" href="#about">关于我 <span aria-hidden="true">↗</span></a>
    </section>
    <section class="side-card"><h2>分类</h2><ul class="category-list">
      ${categories.map(category => `<li><a href="${route("categories", category)}"><span>${escapeHtml(category)}</span><span>${orderedPosts.filter(post => post.category === category).length}</span></a></li>`).join("")}
    </ul></section>
    <section class="side-card"><h2>标签</h2><div class="tag-list">${tagLinks(tags)}</div></section>
  </aside>`;
}

function home() {
  return `<section class="hero">
    <div class="hero-copy"><h1>${escapeHtml(site.name)}</h1><p>${escapeHtml(site.tagline)}</p></div>
    <a class="hero-scroll" href="#latest">查看最新文章 <span aria-hidden="true"></span></a>
  </section>
  <div class="content-layout" id="latest" tabindex="-1">
    <section aria-labelledby="latest-title">
      <div class="section-heading"><h2 id="latest-title">最新文章</h2><a href="#archive">全部文章 <span aria-hidden="true">↗</span></a></div>
      ${publishingState === "error" ? '<p class="post-status" role="status">暂时无法读取新发布的文章，请稍后刷新。</p>' : ""}
      <div class="post-list">${orderedPosts.map(postCard).join("") || "<p>还没有文章。</p>"}</div>
    </section>
    ${sidebar()}
  </div>`;
}

function page(title, body) {
  return `<div class="inner-layout"><section class="reading-card"><h1 tabindex="-1">${escapeHtml(title)}</h1>${body}</section>${sidebar()}</div>`;
}

function archive() {
  const years = [...new Set(orderedPosts.map(post => post.date.slice(0, 4)))];
  return page("文章归档", years.map(year => `<section class="archive-year"><h2>${year}</h2>
    <ul>${orderedPosts.filter(post => post.date.startsWith(year)).map(post => `<li>${formatDate(post.date)} <a href="${route("post", post.id)}">${escapeHtml(post.title)}</a></li>`).join("")}</ul>
  </section>`).join("") || "<p>还没有文章。</p>");
}

function collection(type, value) {
  const isCategory = type === "categories";
  const title = isCategory ? "分类" : "标签";
  const values = isCategory ? categories : tags;
  if (!value) {
    return page(title, `<div class="tag-list">${values.map(item => `<a href="${route(type, item)}">${escapeHtml(item)}</a>`).join("") || "<p>暂无内容。</p>"}</div>`);
  }
  const matches = orderedPosts.filter(post => isCategory ? post.category === value : post.tags.includes(value));
  return page(title + " · " + value, `<a class="read-link back-link" href="${route(type)}">← 全部${title}</a>
    <div class="post-list filtered-posts">${matches.map(postCard).join("") || "<p>没有找到相关文章。</p>"}</div>`);
}

function article(post) {
  if (!post) return page("找不到这篇文章", '<a class="read-link" href="#archive">← 返回归档</a>');
  const sampleImage = post.bodyHtml === undefined && post.image
    ? `<img class="article-image" src="${escapeHtml(post.image)}" alt="${escapeHtml(post.alt)}">`
    : "";
  return page(post.title, `<div class="post-meta">${formatDate(post.date)}<span aria-hidden="true">·</span><a href="${route("categories", post.category)}">${escapeHtml(post.category)}</a></div>
    ${sampleImage}
    <div class="article-body">${post.bodyHtml ?? post.body.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join("")}</div>
    <div class="tag-list">${tagLinks(post.tags)}</div>
    <a class="read-link article-back" href="#archive">← 返回归档</a>`);
}

function writingPage() {
  return page("写文章", `<div class="article-body">
    <p>使用 Cipher0602 登录 GitHub，打开文章模板即可开始写作。</p>
    <ol>
      <li>填写文章标题。</li>
      <li>在编辑框填写正文。可以用工具栏添加小标题、粗体和列表，也可以直接粘贴或拖入图片。第一张图片会用作首页文章封面。</li>
      <li>把多张照片连续放在正文里，中间可以留空行。博客会把它们排成可左右翻看的轮播。</li>
      <li>加音乐时，把公开的 HTTPS MP3 直链单独放在一段。可以用工具栏的链接按钮给它取名，博客会显示播放控件。</li>
      <li>按需填写模板开头的分类、标签和摘要，切换到 <strong>Preview</strong> 检查效果，再点 <strong>Create</strong> 发布。等待 GitHub Pages 部署完成后刷新博客。</li>
    </ol>
    <p>发布的文章和图片是公开的。修改文章时，在 GitHub 对应条目里选 <strong>Edit</strong>。关闭该条目即可从博客下架。<a href="${repositoryUrl}/actions/workflows/publish-blog.yml">查看部署进度</a>。</p>
    <div class="write-actions">
      <a class="profile-link" href="${escapeHtml(writeUrl)}">打开文章模板 ↗</a>
      <a class="read-link" href="${repositoryUrl}/issues">管理已发布文章 ↗</a>
    </div>
  </div>`);
}

function safeExternalUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function currentRoute() {
  if (!location.hash && document.body.dataset.articleId) {
    return ["post", document.body.dataset.articleId];
  }
  const [name = "", parameter = ""] = location.hash.slice(1).split("/");
  try {
    return [name || "home", decodeURIComponent(parameter)];
  } catch {
    return ["missing", ""];
  }
}

function render({ navigate = false, refresh = false } = {}) {
  const [name, value] = currentRoute();
  if (name === "main" && main.firstElementChild && !refresh) {
    main.setAttribute("tabindex", "-1");
    main.focus();
    return;
  }
  const isHome = ["home", "latest", "main"].includes(name);
  const post = name === "post" ? orderedPosts.find(item => item.id === value) : undefined;
  const pages = {
    archive: () => archive(),
    categories: () => collection("categories", value),
    tags: () => collection("tags", value),
    post: () => {
      if (!post && value.startsWith("issue-") && publishingState !== "ready") {
        return page("文章", publishingState === "loading" ? "<p>正在读取文章…</p>" : "<p>暂时无法读取文章，请稍后刷新。</p>");
      }
      return article(post);
    },
    write: () => writingPage(),
    about: () => page("关于", `<div class="article-body">${site.about.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join("")}</div>`),
    links: () => page("友情链接", `<ul class="friend-list">${site.links.flatMap(link => {
      const url = safeExternalUrl(link.url);
      return url ? [`<li><a href="${escapeHtml(url)}">${escapeHtml(link.name)} ↗</a><p>${escapeHtml(link.note)}</p></li>`] : [];
    }).join("")}</ul>`)
  };
  if (refresh || name !== "latest" || !main.querySelector("#latest")) {
    main.innerHTML = isHome ? home() : Object.hasOwn(pages, name) ? pages[name]() : page("页面未找到", '<a class="read-link" href="#home">← 返回首页</a>');
  }
  document.body.classList.toggle("home-view", isHome);
  if (typeof HTMLElement.prototype.scrollTo === "function") {
    main.querySelectorAll(".photo-controls").forEach(controls => { controls.hidden = false; });
  }
  document.querySelectorAll("nav a").forEach(link => {
    if (link.hash === route(isHome ? "home" : name)) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  const title = main.querySelector("h1")?.textContent;
  document.title = isHome ? site.name : title + " · " + site.name;
  if (name === "latest" && !refresh) document.querySelector("#latest").focus();
  else if (navigate) {
    window.scrollTo(0, 0);
    main.querySelector("h1")?.focus({ preventScroll: true });
  }
}

function renderSearch() {
  const keywords = searchInput.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const matches = orderedPosts.filter(post => {
    const searchable = [post.title, post.excerpt, post.category, ...post.tags, ...post.body].join(" ").toLocaleLowerCase();
    return keywords.every(keyword => searchable.includes(keyword));
  });
  document.querySelector("#search-results").innerHTML = matches.length
    ? `<ul class="search-list">${matches.map(post => `<li><a href="${route("post", post.id)}"><strong>${escapeHtml(post.title)}</strong><span>${escapeHtml(post.excerpt)}</span></a></li>`).join("")}</ul>`
    : "<p>没有找到匹配的文章。</p>";
}

function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  themeToggle.textContent = dark ? "☀" : "☾";
  themeToggle.setAttribute("aria-label", dark ? "切换浅色模式" : "切换深色模式");
}

let storedTheme;
try {
  storedTheme = localStorage.getItem("blog-theme");
} catch {
  // Theme switching works even if the browser disables local storage.
}
setTheme(storedTheme === "dark" || (!storedTheme && matchMedia("(prefers-color-scheme: dark)").matches));
themeToggle.addEventListener("click", () => {
  const dark = document.documentElement.dataset.theme !== "dark";
  setTheme(dark);
  try {
    localStorage.setItem("blog-theme", dark ? "dark" : "light");
  } catch {
    // Keep the current theme for this page.
  }
});

document.querySelectorAll("[data-site-name]").forEach(element => { element.textContent = site.name; });
document.querySelector("#copyright").textContent = "© " + new Date().getFullYear() + " " + site.author;
document.querySelector("#search-open").addEventListener("click", () => {
  renderSearch();
  dialog.showModal();
  searchInput.focus();
});
document.querySelector("#search-close").addEventListener("click", () => dialog.close());
searchInput.addEventListener("input", renderSearch);
dialog.addEventListener("click", event => {
  if (event.target.closest(".search-list a")) dialog.close();
});
main.addEventListener("click", event => {
  const button = event.target.closest("[data-photo-step]");
  if (!button) return;
  const track = button.closest(".photo-gallery").querySelector(".photo-track");
  const current = Math.round(track.scrollLeft / track.clientWidth);
  const next = (current + Number(button.dataset.photoStep) + track.children.length) % track.children.length;
  track.scrollTo({ left: next * track.clientWidth });
});
window.addEventListener("hashchange", () => render({ navigate: true }));
const embeddedPosts = readEmbeddedPosts();
if (embeddedPosts) publishingState = "ready";
indexPosts(embeddedPosts ? [...embeddedPosts, ...samplePosts] : samplePosts);
render();
if (!embeddedPosts) publishedPosts().then(articles => {
  indexPosts([...articles, ...samplePosts]);
  publishingState = "ready";
}).catch(() => {
  publishingState = "error";
}).finally(() => {
  if (publishingState === "error" || orderedPosts.length !== samplePosts.length ||
      currentRoute()[1].startsWith("issue-")) {
    render({ refresh: true });
    if (dialog.open) renderSearch();
  }
});
