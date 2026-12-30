# 後台首頁「今天」與精簡需求書

不需要更新 firestore.rules，也不會改動既有案件資料。

| 檔案 | 用途 |
|---|---|
| dashboard.html、today.js、today.css | 首頁「今天」的畫面與操作 |
| today-queue.js | 排序規則（純函式） |
| overview.html | 原本的總覽，計算方式沒有改，改從首頁最下面進入 |
| requirement-brief.js | 把完整需求書整理成精簡版（純函式） |
| admin-ui.css | 後台共用外觀與選單 |

## 排序規則
緩衝天數 = 離上線幾天 − 剩下的工作約需幾天，越少越前面；完成一件就重新計算。
工作天數由工作項目的「權重」換算，權重 2 約 1 天。速度不合時改 today-queue.js 的 `DAYS_PER_WEIGHT`。
優先順序：到期的款項與來不及的工作、新需求、自己加的事、簽約／驗收／訂金、報價、一般工作、快到期的款項。

## 資料
- 自己加的事、改天、先做這件：`settings/today`（只有管理員能讀寫）。
- 完成工作：寫入該案件 `tasks` 的 status、progress、updatedAt，與案件頁的「完成」相同。
- 確認收款：寫入 `paymentMilestones` 並新增一筆操作紀錄，與案件頁相同。
- 需求書完整內容仍存在 `requirementInbox.report`；精簡版每次顯示時才整理。

## 案件列表與案件頁
| 檔案 | 用途 |
|---|---|
| quote-admin.html、cases.js | 案件列表；階段與下一步由現有資料推算，不另外存 |
| quote-detail.html、case.css | 案件頁改成五個分頁；原本的功能都在，少用的收在下方 |
| admin-workflow.js | 只改了兩句提示文字，判斷沒有改 |

案件頁會用 `quoteId` 讀回 `requirementInbox` 的需求書（唯讀），現有規則已允許管理員讀取。
