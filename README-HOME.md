# 首頁改版（2026-12-28）

| 檔案 | 動作 |
|---|---|
| index.html | 覆蓋 |
| blackshop-home.css | 覆蓋 |
| blackshop-home.js | 新增 |
| site-config.js | 新增 |
| assets/yixianyishi-logo.png | 新增 |
| demo/nail/ | 新增，美甲預約示範站（整個資料夾） |

- 加 LINE／IG：在 `site-config.js` 填網址，留空不顯示。
- 加作品：在 `index.html` 的 `.logos` 複製一個 `<a>`，換 LOGO、網址、名稱。
- 需求書、後台、報價、合約、firestore.rules 都沒有修改。
- 首頁不再使用 `blackshop-portfolio.js`、`assets/studio-hero.jpg`，檔案仍保留。
- 加示範站：放進 `demo/名稱/`，在 `index.html` 的服務卡片加一個 `.see` 連結；示範加 `is-demo`，標籤寫「示範」，真實案例寫「作品」。
- 示範地址一律用「台灣嚕普市嚕普一路」。
