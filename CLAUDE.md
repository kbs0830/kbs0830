# CLAUDE.md — kbs0830（GitHub 個人主頁）

GitHub 個人首頁倉庫（`README.md` 與兩個外部自動化 workflow）。

## 身分與隱私紅線

- **顯示名稱**：一律只使用 **PINGWEI LI**，頁面與文件中不可出現中文本名。
- **聯絡信箱**：一律使用 `otemon.pcwork@gmail.com`（不露出 GitHub 帳號私人信箱）。
- **社群連結**：Facebook 先隱藏，不要自行加回。

## 文案與排版規範

- **語系與標點**：台灣繁體中文為主；大標題採 `日／中 · English` 雙語格式（如 `自己紹介 · About`、`製作物 · Projects`）；日語程度寫 `N5 学習中`。
- **語氣**：克制客觀，避免浮誇詞彙與驚嘆號。
- **數字防過時**：工具數與城市數寫成區間／門檻說法（例如「超過 50 個」、「日本 20 個以上城市」），不寫容易過時的精確數字。

## 自動化契約（不可破壞）

1. **`<!-- BLOG-POST-LIST:START -->` ～ `<!-- BLOG-POST-LIST:END -->`**（`README.md`）：由 `.github/workflows/blog-posts.yml`（執行 `scripts/update-blog-posts.mjs`）每日台灣時間 06:17 從 `https://kbs0830.com/feed.xml` 自動替換，切勿更動標記註解。
2. **`assets/uptime.svg`**：由 `.github/workflows/uptime.yml`（每 10 分鐘執行）僅在 `online`／`offline` 狀態切換時自動更新並 commit。
3. **`assets/*.png`**：作品與首頁縮圖固定存放在本 repo，不直接外連 Next.js 帶雜湊的 `opengraph-image-*` 網址；網站文案改版時再手動重新截圖／匯出替換。
4. **為什麼 `uptime.yml` 放在這個公開 repo**：`kbs0830_web` 若為私人 repo 會有 Actions 分鐘數上限；放在公開 repo 不限分鐘且能從 GitHub 雲端獨立監控自架桌機（需同時檢查 `/`、排除 `X-Failover: 1`，並打繞過快取的 `/api/v1`）。

## 與 `kbs0830_web` 的資料對齊來源

更新 `README.md` 內容時，單一真相來源位於 `kbs0830/kbs0830_web`：
- 工具總數與介紹：`src/shared/registry/tool-registry.ts`
- 日本天氣城市數：`src/shared/registry/weather-cities.ts`
- 作品列表與摘要：`src/features/projects/lib/projects.ts`（各作品檔在 `entries/`）

## 驗證方式

修改 `scripts/update-blog-posts.mjs` 後請執行：

```bash
node --test scripts/update-blog-posts.test.mjs
```
