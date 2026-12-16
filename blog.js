const main = document.querySelector("main");
const dialog = document.querySelector("#search-dialog");
const searchInput = document.querySelector("#search-input");
const themeToggle = document.querySelector("#theme-toggle");
const orderedPosts = [...posts].sort((left, right) => right.date.localeCompare(left.date));
const categories = [...new Set(orderedPosts.map(post => post.category))];
const tags = [...new Set(orderedPosts.flatMap(post => post.tags))];
const dateFormat = new Intl.DateTimeFormat("zh-CN", { dateStyle: "long", timeZone: "UTC" });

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
  const href = route("post", post.id);
  return `<article class="post-card">
    <a class="post-image" href="${href}" tabindex="-1" aria-hidden="true"><img src="${escapeHtml(post.image)}" alt="" loading="lazy"></a>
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
        <a href="#archive"><strong>${posts.length}</strong><span>文章</span></a>
        <a href="#categories"><strong>${categories.length}</strong><span>分类</span></a>
        <a href="#tags"><strong>${tags.length}</strong><span>标签</span></a>
      </div>
      <a class="profile-link" href="#about">关于我 <span aria-hidden="true">↗</span></a>
    </section>
    <section class="side-card"><h2>分类</h2><ul class="category-list">
      ${categories.map(category => `<li><a href="${route("categories", category)}"><span>${escapeHtml(category)}</span><span>${posts.filter(post => post.category === category).length}</span></a></li>`).join("")}
    </ul></section>
    <section class="side-card"><h2>标签</h2><div class="tag-list">${tagLinks(tags)}</div></section>
  </aside>`;
}

function home() {
  return `<section class="hero">
    <div class="hero-copy"><h1>${escapeHtml(site.name)}</h1><p>${escapeHtml(site.tagline)}</p></div>
    <a class="hero-scroll" href="#latest" aria-label="查看最新文章"><span aria-hidden="true"></span></a>
  </section>
  <div class="content-layout" id="latest" tabindex="-1">
    <section aria-labelledby="latest-title">
      <div class="section-heading"><h2 id="latest-title">最新文章</h2><a href="#archive">全部文章 <span aria-hidden="true">↗</span></a></div>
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
  return page(post.title, `<div class="post-meta">${formatDate(post.date)}<span aria-hidden="true">·</span><a href="${route("categories", post.category)}">${escapeHtml(post.category)}</a></div>
    <img class="article-image" src="${escapeHtml(post.image)}" alt="${escapeHtml(post.alt)}">
    <div class="article-body">${post.body.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join("")}</div>
    <div class="tag-list">${tagLinks(post.tags)}</div>
    <a class="read-link article-back" href="#archive">← 返回归档</a>`);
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
  const [name = "", parameter = ""] = location.hash.slice(1).split("/");
  try {
    return [name || "home", decodeURIComponent(parameter)];
  } catch {
    return ["missing", ""];
  }
}

function render({ navigate = false } = {}) {
  const [name, value] = currentRoute();
  if (name === "main" && main.firstElementChild) {
    main.setAttribute("tabindex", "-1");
    main.focus();
    return;
  }
  const isHome = ["home", "latest", "main"].includes(name);
  const post = name === "post" ? posts.find(item => item.id === value) : undefined;
  const pages = {
    archive: () => archive(),
    categories: () => collection("categories", value),
    tags: () => collection("tags", value),
    post: () => article(post),
    about: () => page("关于", `<div class="article-body">${site.about.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join("")}</div>`),
    links: () => page("友情链接", `<ul class="friend-list">${site.links.flatMap(link => {
      const url = safeExternalUrl(link.url);
      return url ? [`<li><a href="${escapeHtml(url)}">${escapeHtml(link.name)} ↗</a><p>${escapeHtml(link.note)}</p></li>`] : [];
    }).join("")}</ul>`)
  };
  if (name !== "latest" || !main.querySelector("#latest")) {
    main.innerHTML = isHome ? home() : Object.hasOwn(pages, name) ? pages[name]() : page("页面未找到", '<a class="read-link" href="#home">← 返回首页</a>');
  }
  document.body.classList.toggle("home-view", isHome);
  document.querySelectorAll("nav a").forEach(link => {
    if (link.hash === route(isHome ? "home" : name)) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  const title = main.querySelector("h1")?.textContent;
  document.title = isHome ? site.name + " · 个人博客" : title + " · " + site.name;
  if (name === "latest") document.querySelector("#latest").focus();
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
window.addEventListener("hashchange", () => render({ navigate: true }));
render();
