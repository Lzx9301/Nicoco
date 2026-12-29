# 美甲預約示範網站

直接開 `index.html` 即可使用，不需要安裝或連資料庫。可放在 GitHub Pages。

| 檔案 | 用途 |
|---|---|
| index.html | 客人頁面與店家後台 |
| config.js | 店名、營業時間、服務、價錢、作品、須知 |
| store.js | 預約資料與時段計算 |
| booking.js | 客人頁面操作與風格切換 |
| admin.js | 店家後台 |
| style.css | 版面與三種風格 |
| assets/ | 圖片 |

## 換照片
用同樣檔名覆蓋 `assets/` 裡的圖：
- `work-1.jpg`～`work-6.jpg`：正方形，1000×1000。款式名稱在 `config.js` 的 `works`。
- `hero-plain.jpg` 直式、`hero-sweet.jpg` 橫式、`hero-argyle.jpg` 正方形。

## 只留一種風格
刪掉 `index.html` 裡 `class="seg"` 那個區塊，再把 `booking.js` 的 `setStyle([...])` 那行改成 `setStyle('plain')`（或 `sweet`、`argyle`）。

## 限制
預約只存在開啟的那個瀏覽器，不同手機之間不會同步，後台也沒有登入。正式給店家使用前，需要接資料庫、後台登入與隱私權說明。
