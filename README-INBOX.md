# 需求書線上送出（2026-12-29）

客戶在需求書最後一步按「送出需求書」→ 存進 Firestore `requirementInbox` → 寄通知信 → 後台「新需求」查看 → 轉成案件。

- 存入成功就算送出成功。通知信失敗不影響客戶，後台仍看得到。
- 沿用原本的 EmailJS 服務與管理者範本（template_hmic2ff），估價欄位顯示「尚未估價」。
- 客戶只能新增，不能讀、改、刪。客戶填的內容送出後，管理員也不能改，只能寫備註、封存、轉案件、刪除。
- 轉成案件時，需要的功能會放在「待評估」，不帶金額。
- 欄位要增減時，`requirement-submit.js` 與 `firestore.rules` 的 `validInboxCreate()` 要一起改。

上線順序：先發布 `firestore.rules`，再上傳其他檔案。
