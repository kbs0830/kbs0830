import assert from "node:assert/strict";
import test from "node:test";
import { parseRssItems, updateReadmePosts } from "./update-blog-posts.mjs";

const SAMPLE_RSS = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <item>
      <title>文章 A &amp; B</title>
      <link>https://kbs0830.com/blog/a-b</link>
    </item>
    <item>
      <title><![CDATA[文章 [C]]]></title>
      <link>https://kbs0830.com/blog/c</link>
    </item>
    <item>
      <title>忽略非法協議</title>
      <link>javascript:alert(1)</link>
    </item>
  </channel>
</rss>`;

test("parseRssItems decodes entities, supports CDATA, and rejects non-https links", () => {
  const items = parseRssItems(SAMPLE_RSS, 5);
  assert.deepEqual(items, [
    { title: "文章 A & B", link: "https://kbs0830.com/blog/a-b" },
    { title: "文章 [C]", link: "https://kbs0830.com/blog/c" },
  ]);
});

test("updateReadmePosts replaces only the marker block and escapes brackets", () => {
  const before = "top\n<!-- BLOG-POST-LIST:START -->\n- old\n<!-- BLOG-POST-LIST:END -->\nbottom\n";
  const items = parseRssItems(SAMPLE_RSS, 5);
  const after = updateReadmePosts(before, items);
  assert.equal(
    after,
    "top\n<!-- BLOG-POST-LIST:START -->\n- [文章 A & B](https://kbs0830.com/blog/a-b)\n- [文章 \\[C\\]](https://kbs0830.com/blog/c)\n<!-- BLOG-POST-LIST:END -->\nbottom\n",
  );
});
