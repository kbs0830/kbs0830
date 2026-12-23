// 從 kbs0830.com/feed.xml 抓最新 5 篇文章，只改 README 的 BLOG-POST-LIST 區塊。用法：node .github/scripts/blog-posts.mjs
// 抓不到、篇數不夠、格式不對都直接失敗，README 不動（不會把清單清空）。測試：node --test .github/scripts/
import fs from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { pathToFileURL } from "node:url";

const FEED = "https://kbs0830.com/feed.xml";
const COUNT = 5;
const ENTITIES = { "&lt;": "<", "&gt;": ">", "&quot;": '"', "&apos;": "'", "&#39;": "'", "&amp;": "&" };

/** RSS → [{title, link}]，最新的在前面（照 feed 的順序）。連結只收自己網站的文章 */
export function parseFeed(xml, count = COUNT) {
  const items = xml.replace(/<content:encoded>[\s\S]*?<\/content:encoded>/g, "").match(/<item>[\s\S]*?<\/item>/g) ?? [];
  const text = (item, tag) =>
    (item.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1] ?? "")
      .replace(/^\s*<!\[CDATA\[([\s\S]*)\]\]>\s*$/, "$1")
      .replace(/&(?:lt|gt|quot|apos|#39|amp);/g, (e) => ENTITIES[e])
      .replace(/\s+/g, " ")
      .trim();
  const posts = items.map((i) => ({ title: text(i, "title"), link: text(i, "link") })).filter((p) => p.title && /^https:\/\/kbs0830\.com\/blog\/[\w%-]+$/.test(p.link));
  if (posts.length < count) throw new Error(`feed 只讀到 ${posts.length} 篇（要 ${count} 篇），README 不動`);
  return posts.slice(0, count);
}

/** 換掉標記中間的清單，其他一個字都不動 */
export function updateReadme(readme, posts) {
  const block = /(<!-- BLOG-POST-LIST:START -->\r?\n)[\s\S]*?(<!-- BLOG-POST-LIST:END -->)/;
  if (!block.test(readme)) throw new Error("README 找不到 BLOG-POST-LIST 標記");
  const eol = readme.includes("\r\n") ? "\r\n" : "\n";
  const list = posts.map((p) => `- [${p.title.replace(/[\\[\]<>*`]/g, "\\$&")}](${p.link})${eol}`).join("");
  return readme.replace(block, (_, start, end) => start + list + end);
}

async function fetchFeed() {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(FEED, { headers: { "User-Agent": "kbs0830-readme (+https://github.com/kbs0830/kbs0830)" }, signal: AbortSignal.timeout(30_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      // 桌機離線、備援接手時 feed 是備份的舊版，清單可能倒退，這次先不更新
      return res.headers.get("x-failover") === "1" ? null : await res.text();
    } catch (e) {
      if (i === 3) throw new Error(`抓不到 ${FEED}：${e.message}`, { cause: e });
      await sleep(10_000);
    }
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const xml = await fetchFeed();
  if (xml === null) {
    console.log("網站目前是備援模式，這次不更新");
  } else {
    const before = fs.readFileSync("README.md", "utf8");
    const after = updateReadme(before, parseFeed(xml));
    if (after !== before) fs.writeFileSync("README.md", after);
    console.log(after === before ? "沒有新文章" : "清單已更新");
  }
}
