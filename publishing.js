const repository = "Cipher0602/Cipher0602.github.io";
const repositoryUrl = "https://github.com/" + repository;
const postPrefix = "[博客]";
const template = [
  "<!-- 分类：生活随笔 -->",
  "<!-- 标签：生活、记录 -->",
  "<!-- 摘要：可选，填写首页卡片上的一句介绍 -->",
  "",
  "在这里写下第一段。",
  "",
  "## 小标题",
  "",
  "继续写正文。可以把图片拖到编辑框，也可以直接粘贴图片。"
].join("\n");
const writeUrl = repositoryUrl + "/issues/new?" + new URLSearchParams({
  title: postPrefix + " 在这里填写标题",
  body: template
});

const allowedMarkup = new Set([
  "A", "BLOCKQUOTE", "BR", "CODE", "DEL", "DIV", "EM", "H1", "H2", "H3", "H4",
  "H5", "H6", "HR", "IMG", "LI", "OL", "P", "PRE", "SPAN", "STRONG", "TABLE",
  "TBODY", "TD", "TH", "THEAD", "TR", "UL"
]);

function contentUrl(value, base) {
  if (!value) return "";
  try {
    const url = new URL(value, base);
    return url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function articleMarkup(html, base) {
  const template = document.createElement("template");
  template.innerHTML = html;
  for (const node of template.content.querySelectorAll("*")) {
    if (!allowedMarkup.has(node.tagName)) {
      node.remove();
      continue;
    }
    const href = contentUrl(node.getAttribute("href"), base);
    const src = contentUrl(node.getAttribute("src"), base);
    const alt = node.getAttribute("alt") || "";
    for (const attribute of [...node.attributes]) node.removeAttribute(attribute.name);
    if (node.tagName === "A" && href) node.setAttribute("href", href);
    if (node.tagName === "IMG") {
      if (!src) {
        node.remove();
        continue;
      }
      node.setAttribute("src", src);
      node.setAttribute("alt", alt);
      node.setAttribute("loading", "lazy");
      node.setAttribute("referrerpolicy", "no-referrer");
    }
  }
  return template;
}

function issuePost(issue) {
  const displayTitle = issue.title.slice(postPrefix.length).trim();
  const metadata = new Map([...issue.body.matchAll(/<!--\s*(分类|标签|摘要)\s*[：:]\s*([^\r\n]*?)\s*-->/g)]
    .map(([, field, value]) => [field, value.trim()]));
  const body = articleMarkup(issue.body_html, issue.html_url);
  const cover = body.content.querySelector("img");
  const text = body.content.textContent.replace(/\s+/g, " ").trim();
  const intro = metadata.get("摘要");
  return {
    id: "issue-" + issue.number,
    title: displayTitle,
    date: new Intl.DateTimeFormat("sv-SE", { dateStyle: "short", timeZone: "Asia/Shanghai" }).format(new Date(issue.created_at)),
    category: metadata.get("分类") || "随笔",
    tags: [...new Set((metadata.get("标签") || "").split(/[、，,]/).map(tag => tag.trim()).filter(Boolean))],
    image: cover?.getAttribute("src") || "",
    alt: cover?.getAttribute("alt") || "",
    excerpt: intro && intro !== "可选，填写首页卡片上的一句介绍" ? intro : [...text].slice(0, 86).join("") + (text.length > 86 ? "…" : ""),
    bodyHtml: body.innerHTML,
    body: [text],
    editUrl: issue.html_url
  };
}

async function publishedPosts() {
  const owner = repository.split("/")[0];
  const articles = [];
  const base = "https://api.github.com/repos/" + repository + "/issues";
  for (let page = 1; ; page += 1) {
    const query = new URLSearchParams({ state: "open", creator: owner, per_page: 100, page });
    const result = await fetch(base + "?" + query, {
      headers: { Accept: "application/vnd.github.full+json" },
      signal: AbortSignal.timeout(10000)
    });
    if (!result.ok) throw new Error("Could not load published articles.");
    const issues = await result.json();
    for (const issue of issues) {
      if (!issue.pull_request && issue.user?.login.toLowerCase() === owner.toLowerCase() &&
          issue.title.startsWith(postPrefix) && issue.title.slice(postPrefix.length).trim() &&
          typeof issue.body === "string" && typeof issue.body_html === "string") {
        articles.push(issuePost(issue));
      }
    }
    if (issues.length < 100) return articles;
  }
}
