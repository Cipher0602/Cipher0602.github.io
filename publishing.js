const repository = "Cipher0602/Cipher0602.github.io";
const repositoryUrl = "https://github.com/" + repository;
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

function stableAttachmentUrl(value) {
  if (!value) return value;
  const url = new URL(value);
  if (url.hostname !== "private-user-images.githubusercontent.com") return value;
  const attachment = url.pathname.match(/^\/\d+\/\d+-([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})\.[^/]+$/i);
  return attachment ? "https://github.com/user-attachments/assets/" + attachment[1] : value;
}

function addPhotoGalleries(content) {
  let group = [];
  let count = 0;
  function finishGroup() {
    if (count > 1) {
      const gallery = document.createElement("section");
      gallery.className = "photo-gallery";
      gallery.setAttribute("aria-label", "照片轮播");
      gallery.innerHTML = '<div class="photo-track" tabindex="0" aria-label="照片，可左右滚动"></div>' +
        '<div class="photo-controls" hidden><button type="button" data-photo-step="-1">← 上一张</button>' +
        '<button type="button" data-photo-step="1">下一张 →</button></div>';
      group[0].before(gallery);
      const track = gallery.firstElementChild;
      for (const block of group) {
        const images = block.matches("img") ? [block] : [...block.querySelectorAll("img")];
        for (const image of images) {
          const slide = document.createElement("div");
          slide.className = "photo-slide";
          const link = image.closest("a");
          if (link) {
            const photoLink = link.cloneNode(false);
            photoLink.append(image);
            slide.append(photoLink);
          } else {
            slide.append(image);
          }
          track.append(slide);
        }
        if (!block.matches("img")) block.remove();
      }
    }
    group = [];
    count = 0;
  }

  for (const block of [...content.children]) {
    const images = block.matches("img") ? 1 : block.querySelectorAll("img").length;
    const photosOnly = images && !block.textContent.trim() && block.matches("img, a, p, div") &&
      [...block.querySelectorAll("*")].every(node => node.matches("img, br, a:has(img)"));
    if (photosOnly) {
      group.push(block);
      count += images;
    } else {
      finishGroup();
    }
  }
  finishGroup();
}

function articleMarkup(html, base) {
  const template = document.createElement("template");
  template.innerHTML = html;
  for (const node of template.content.querySelectorAll("*")) {
    if (!allowedMarkup.has(node.tagName)) {
      node.remove();
      continue;
    }
    const href = stableAttachmentUrl(contentUrl(node.getAttribute("href"), base));
    const src = stableAttachmentUrl(contentUrl(node.getAttribute("src"), base));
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
  for (const link of template.content.querySelectorAll("p > a[href]")) {
    const paragraph = link.parentElement;
    const url = new URL(link.getAttribute("href"));
    if (paragraph.children.length !== 1 || paragraph.textContent.trim() !== link.textContent.trim() ||
        !/\.mp3$/i.test(url.pathname)) continue;
    const player = document.createElement("audio");
    player.controls = true;
    player.preload = "none";
    player.src = url.href;
    player.setAttribute("aria-label", link.textContent.trim() || "播放音乐");
    paragraph.append(player);
  }
  addPhotoGalleries(template.content);
  return template;
}

function issuePost(issue) {
  const displayTitle = issue.title.trim().replace(/^\[博客\]\s*/, "");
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
    pageUrl: document.getElementById("published-articles") ? "posts/" + issue.number + "/" : "",
    editUrl: issue.html_url
  };
}

function readEmbeddedPosts() {
  const data = document.getElementById("published-articles");
  return data ? JSON.parse(data.textContent).filter(issue => issue.title.trim().replace(/^\[博客\]\s*/, "")).map(issuePost) : null;
}

async function publishedPosts() {
  if (location.protocol === "file:") return [];
  const result = await fetch("articles.json", { cache: "no-cache", signal: AbortSignal.timeout(10000) });
  if (!result.ok) throw new Error("Could not load published articles.");
  const issues = await result.json();
  return issues.filter(issue => issue.title.trim().replace(/^\[博客\]\s*/, "")).map(issuePost);
}
