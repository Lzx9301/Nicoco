# Nicoco 接案網站 — 第一階段

## 開啟與部署
- 將本資料夾的內容部署在原本的靜態網站環境；入口為 index.html。
- 建議先在測試環境預覽，確認品牌名稱與聯絡 Email，再替換正式網站。
- 本版新增頁面不依賴 Firebase 或 CDN，使用靜態 HTTP 伺服器即可測試。在資料夾中執行 `python -m http.server 8000`，瀏覽 http://localhost:8000/。
- 原版 index.html 已原封不動移到 estimate-legacy.html；其餘原本的估價、後台、合約與 Firestore 設定檔都保留。

## 新增
- index.html：接案介紹首頁、服務、流程、聯絡方式、開始訂製入口。
- requirements.html：通用七步需求書，可依類型及功能填寫。
- requirement-form-data.js：集中管理選項、功能模組、詳細問題。
- requirement-form.js：分步操作、草稿、驗證、預覽、HTML/JSON 匯出、列印與 Email 摘要。
- nicoco-public.css：首頁與問卷響應式樣式。

## 客戶需求資料
新流程只在目前裝置瀏覽器儲存草稿，客戶可以下載 HTML 需求單、列印儲存 PDF 或下載 JSON 供後續匯入。Email 按鈕僅開啟郵件程式，客戶需自行附上下載的需求單。它不會自動寫入現有 Firestore，也不會寄出 Email。請勿填入密碼或金流金鑰；共用裝置用完可清除草稿。尚未填寫及待討論會明示，不會假設排除；已改為排除／後續之模組細節不會出現在需求書及匯出資料，但仍可在瀏覽器草稿中保留以便改回。

## 刻意延後
新需求資料接續後台、Firestore 安全規則、工作臺及正式規格審核、合約生成、自動估價與自動寄件都屬下一階段。舊版估價與後台仍可獨立使用，請勿將新需求 JSON 直接視為舊版 Firestore quote 文件。未修改任何價格。聯絡地址沿用舊版估價程式寄件收件地址，正式上線前確認是否公開使用。
