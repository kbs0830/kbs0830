// 零外部相依的最新文章更新腳本：從 kbs0830.com/feed.xml 抓最新 5 篇，替換 README.md 裡的 BLOG-POST-LIST 區塊。
import fs from "node:fs";
import path from "node:path";

const START_MARKER = "<!-- BLOG-POST-LIST:START -->";
const END_MARKER = "<!-- BLOG-POST-LIST:END -->";

export function decodeXmlEntities(text) {
  return text
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&#39;", "'")
    .replaceAll("&amp;", "&");
}

function extractTag(itemXml, tag) {
  const m = itemXml.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  if (!m) return "";
  const raw = m[1].trim();
  const cdata = raw.match(/^<!\[CDATA\[([\s\S]*?)\]\]>$/);
  return decodeXmlEntities((cdata ? cdata[1] : raw).trim());
}

export function parseRssItems(xml, maxCount = 5) {
  const items = [];
  const regex = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  let match;
  while ((match = regex.exec(xml)) !== null && items.length < maxCount) {
    const title = extractTag(match[1], "title").replaceAll(/\s+/g, " ");
    const link = extractTag(match[1], "link");
    if (!title || !link) continue;
    // 只接受 https:// 連結，防止異常 feed 注入
    if (!/^https:\/\/[a-z0-9.-]+\//i.test(link)) continue;
    items.push({ title, link });
  }
  return items;
}

export function updateReadmePosts(readme, items) {
  const startIdx = readme.indexOf(START_MARKER);
  const endIdx = readme.indexOf(END_MARKER);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error("README.md 找不到完整的 BLOG-POST-LIST 標記區塊");
  }
  const list = items
    .map(({ title, link }) => `- [${title.replaceAll("[", "\\[").replaceAll("]", "\\]")}](${link})`)
    .join("\n");
  const before = readme.slice(0, startIdx + START_MARKER.length);
  const after = readme.slice(endIdx);
  return `${before}\n${list}\n${after}`;
}

async function main() {
  const feedUrl = process.env.FEED_URL || "https://kbs0830.com/feed.xml";
  const maxCount = Number(process.env.MAX_POST_COUNT || "5");
  const readmePath = path.resolve(process.env.README_PATH || "README.md");

  const res = await fetch(feedUrl, {
    headers: { "user-agent": "kbs0830-profile-sync (+https://github.com/kbs0830/kbs0830)" },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) {
    throw new Error(`抓取 ${feedUrl} 失敗：HTTP ${res.status}`);
  }
  const xml = await res.text();
  const items = parseRssItems(xml, maxCount);
  if (items.length === 0) {
    throw new Error(`從 ${feedUrl} 解析不到任何有效文章`);
  }

  const current = fs.readFileSync(readmePath, "utf8");
  const updated = updateReadmePosts(current, items);
  if (updated === current) {
    console.log("最新文章無變動，略過寫入。");
    return;
  }
  fs.writeFileSync(readmePath, updated, "utf8");
  console.log(`已更新 README.md 最新 ${items.length} 篇文章。`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await main();
}
