// node --test .github/scripts/（不連網路）
import assert from "node:assert/strict";
import test from "node:test";
import { parseFeed, updateReadme } from "./blog-posts.mjs";

const item = (n, title = `文章 ${n}`, link = `https://kbs0830.com/blog/post-${n}`) =>
  `<item><title>${title}</title><link>${link}</link><content:encoded><![CDATA[<item><title>內文裡的</title><link>https://evil.example/</link></item>]]></content:encoded></item>`;
const feed = (...items) => `<rss><channel><title>PINGWEI LI</title><link>https://kbs0830.com/blog</link>${items.join("")}</channel></rss>`;
const README = "# 標題\n<!-- BLOG-POST-LIST:START -->\n- [舊的](https://kbs0830.com/blog/old)\n<!-- BLOG-POST-LIST:END -->\n結尾 $& $1\n";

test("照 feed 順序取最新 5 篇，內文裡的標籤不會被當成文章", () => {
  const posts = parseFeed(feed(...[1, 2, 3, 4, 5, 6].map((n) => item(n))));
  assert.deepEqual(posts.map((p) => p.title), ["文章 1", "文章 2", "文章 3", "文章 4", "文章 5"]);
});

test("標題的 XML 跳脫、CDATA 還原，會弄壞 Markdown 的字元跳脫", () => {
  const xml = feed(item(1, "A &amp;lt; B &amp; C"), item(2, "<![CDATA[用 [slug] & <T>]]>"), item(3), item(4), item(5));
  const posts = parseFeed(xml);
  assert.equal(posts[0].title, "A &lt; B & C");
  const out = updateReadme(README, posts);
  assert.ok(out.includes("- [用 \\[slug\\] & \\<T\\>](https://kbs0830.com/blog/post-2)\n"));
});

test("篇數不夠、空的、不是 RSS、連結不是自己的文章：丟錯，不會清空清單", () => {
  for (const xml of ["", "<html>error</html>", feed(), feed(item(1), item(2)), feed(item(1), item(2), item(3), item(4), item(5, "x", "https://evil.example/blog/x"))]) {
    assert.throws(() => parseFeed(xml), /README 不動/);
  }
});

test("只改標記中間：前後一個字都不動、換行跟原檔一樣、重跑結果相同", () => {
  const posts = parseFeed(feed(...[1, 2, 3, 4, 5].map((n) => item(n, `$& 第 ${n} 篇`))));
  for (const readme of [README, README.replaceAll("\n", "\r\n")]) {
    const eol = readme.includes("\r\n") ? "\r\n" : "\n";
    const out = updateReadme(readme, posts);
    assert.ok(out.startsWith(`# 標題${eol}<!-- BLOG-POST-LIST:START -->${eol}- [$& 第 1 篇](`));
    assert.ok(out.endsWith(`<!-- BLOG-POST-LIST:END -->${eol}結尾 $& $1${eol}`));
    assert.ok(!out.includes("舊的"));
    assert.equal(updateReadme(out, posts), out);
  }
  assert.throws(() => updateReadme("沒有標記", posts), /標記/);
});
