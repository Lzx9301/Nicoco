# 白拉克夏 Black shop — 接案網站 V3

從原先 Nicoco V2 第一階段建立新版本，未變更原本工作台、報價、合約或 Firestore 的資料與程式。

- 對外品牌：白拉克夏（Black shop）。
- index.html：首頁，包括關於我們、服務、實際作品、合作流程、FAQ 及聯繫／開始訂製。
- portfolio.html：作品列表。現有 1 件已取得客戶展示同意的作品。
- portfolio-arochemy.html：AROCHEMY 專案詳情，官網連結 https://www.arochemy.com/。
- requirements.html：原本通用需求表，對外名稱已更新；問卷、草稿與匯出機制保留。
- requirement-form.js：需求書標題更新。草稿 key、原始需求 ID 與資料格式不變，以便現有功能及日後串接。
- nicoco-public.css：新版黑炭、米白、植物綠配色及作品集版型。
- estimate-legacy.html：原始估價系統保留。

## 案例圖片
AROCHEMY 官方連結已從官方 Linktree 的官網入口核對。現在的封面是純文字品牌案例封面，並非官網截圖；日後可使用客戶同意的實際桌機／手機網頁截圖替換。案例內未放入私有後台資料、客戶交易資料、帳號或金流異常細節，也沒有杜撰成效數字。

## 使用
解壓後開啟 index.html；正式部署前先確認品牌資訊與 Email，建議在測試環境確認桌機及手機版。原 V2 README 的需求提交與後台限制仍適用：需求書目前匯出並由客戶以 Email 附件寄出，沒有自動寫入 Firestore。
