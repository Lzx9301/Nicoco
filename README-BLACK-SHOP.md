# 白拉克夏 Black shop — V4 首頁正式整合版

V3 為原始基準，V4 採用已確認的米白／炭墨黑／霧霾藍風格首頁。原始工作台、報價系統、Firestore 規則與需求書的資料結構、草稿和匯出程式皆維持原樣。

## 開啟網站
解壓縮後進入 Nicoco-main 資料夾，開啟 index.html。正式部署可將資料夾內部檔案上傳到原有測試環境（正式網站上線前請先備份並測試）。

## 公開頁面
- index.html：已確認的全幅首圖、品牌介紹、合作作品、服務、流程、聯繫入口。
- blackshop-home.css：首頁的獨立樣式，不影響後台。
- assets/studio-hero.jpg：自製示意影像（非實際工作室照片／客戶作品截圖）。
- assets/arochemy-logo.png：AROCHEMY 官方網站原始品牌 Logo；保留透明背景與原色，點擊直接開啟正式官網。
- requirements.html：原本七階段需求書，配色與首頁一致；各網站服務導向對應的類型，已有草稿時保留客戶既有選擇。
- requirements 的 Email、HTML/JSON 匯出、列印／PDF 及本機草稿功能保留。尚未自動將需求提交到 Firestore，仍由客戶下載檔案後以 Email 寄送。
- 舊 portfolio.html 與 portfolio-arochemy.html 保留相容性導向，不再展示獨立案例／卡片。

## 新作品如何加入
在 assets 放入經客戶同意展示的 Logo，於 index.html 的 #portfolio-logos 內增加一個同樣的 a/img。填上原始網站的 HTTPS URL 和品牌名稱 alt。建議使用具有透明背景的 PNG 或 SVG，禁止擅自增加 Logo 底色。無需修改 JavaScript：
- 1–3 個：水平居中、自動換行。
- 4–8 個：響應式排列。
- 9 個以上：水平捲動、來回緩慢自動展示，滑鼠移入／鍵盤聚焦時暫停；使用者可手動暫停，偏好減少動態的裝置不自動播放。

## 其他
首頁版面沿用已被認可的草案；之前的 FAQ 暫時不放入首頁，待後續細調。
原聯絡 Email 維持 V3 的設定（正式上線前需再確認）。未進行線上發布，也沒有變更管理工作台或合約生成。
目前完成靜態結構、圖片、路徑、JavaScript 語法檢查及與 V3 原始檔對比；仍須實際瀏覽器進行桌機／手機和完整需求表操作驗收，再正式上線。
