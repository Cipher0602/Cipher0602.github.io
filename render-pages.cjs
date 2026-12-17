const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

const siteDir = path.resolve(process.argv[2] || "_site");
const read = (name) => fs.readFileSync(path.join(siteDir, name), "utf8");
const source = read("index.html");
const articles = JSON.parse(read("articles.json"));
const scripts = ["content.js", "publishing.js", "blog.js"].map(read).join("\n");
const embedded = JSON.stringify(articles).replace(/</g, "\\u003c");

function render(hash) {
  const dom = new JSDOM(source, {
    url: "https://blog.invalid/" + hash,
    runScripts: "outside-only"
  });
  const { document } = dom.window;
  const data = document.createElement("script");
  data.type = "application/json";
  data.id = "published-articles";
  data.textContent = embedded;
  document.head.append(data);
  dom.window.matchMedia = () => ({ matches: false });
  dom.window.eval(scripts);
  document.documentElement.removeAttribute("data-theme");
  return dom;
}

const home = render("");
fs.writeFileSync(path.join(siteDir, "index.html"), home.serialize());
home.window.close();

for (const article of articles) {
  const dom = render("#post/issue-" + article.number);
  const { document } = dom.window;
  const base = document.createElement("base");
  base.href = "../../";
  document.head.prepend(base);
  for (const element of document.querySelectorAll("script, dialog, .header-actions, noscript")) element.remove();
  for (const link of document.querySelectorAll('a[href^="#"]')) {
    if (link.hash === "#main") link.setAttribute("href", "./posts/" + article.number + "/#main");
    else link.setAttribute("href", "./" + link.hash);
  }
  document.querySelector("main").tabIndex = -1;
  const dir = path.join(siteDir, "posts", String(article.number));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), dom.serialize());
  dom.window.close();
}
