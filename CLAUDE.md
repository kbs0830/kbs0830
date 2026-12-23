# CLAUDE.md — GitHub 個人首頁

## 隱私
- 姓名只寫 `PINGWEI LI`，不寫中文本名。
- 聯絡信箱只用 `otemon.pcwork@gmail.com`，不放其他信箱。
- Facebook 先隱藏，不要加回。

## 文案
- 台灣繁中；標題用 `中文或日文 · English`；日語程度寫 `N5 学習中`。
- 語氣克制，不用驚嘆號。
- 數字寫門檻（如「超過 50 個」），不寫會過時的精確值。

## 自動化（不可破壞）
- README 的 `<!-- BLOG-POST-LIST:START -->`～`END` 由 `blog-posts.yml` 覆寫：標記不要改，中間不手改。改腳本後跑 `node --test .github/scripts/`。
- 換了 `assets/*.png` 就跑 `python .github/scripts/dark-cards.py` 重做深色版（`*-dark.png` 不手改）。
- `assets/uptime.svg` 由 `uptime.yml` 產生：要改樣式改 workflow。
- `uptime.yml` 放在這個公開 repo，是因為私人 repo 的 Actions 分鐘不夠，而且要從外部監控自架桌機。

## 資料來源（`kbs0830/kbs0830_web`）
- 工具：`src/shared/registry/tool-registry.ts`
- 日本天氣城市：`src/shared/registry/weather-cities.ts`
- 作品：`src/features/projects/lib/projects.ts`
