/* 通用需求書資料定義，不含價格。既有估價系統 pricing-data.js 保留原樣。 */
(() => {
const q=(id,label,type='text',options=[],help='',placeholder='')=>({id,label,type,options,help,placeholder});
const c=(id,label,desc)=>({id,label,desc});
const types=[
c('landing','一頁式網站','一頁呈現品牌、服務或活動資訊'),
c('brand','品牌／企業網站','多頁官網、服務、作品、聯絡資訊'),
c('cms','內容管理網站','需要後台自行更新文章或頁面'),
c('ecom','電商購物網站','商品、購物車、結帳與訂單管理'),
c('booking','預約／報名平台','時段、名額、預約或活動流程'),
c('custom','客製化系統','會員、資料管理、特殊工作流程及整合'),
c('unsure','還不確定','先描述想解決的問題，再一起討論')];
const statuses=[['','尚未選擇'],['need','本期需要'],['later','後續考慮'],['no','不需要'],['unsure','待討論']];
const base=[
q('project','專案名稱','text',[],'可填公司名或暫定名稱','例如：品牌官方網站'),
q('company','公司／品牌名稱','text'),q('contact','聯絡人／職稱','text'),
q('email','聯絡 Email','email'),q('phone','聯絡電話','tel'),q('line','LINE ID（選填）'),
q('current','目前網站網址','url',[],'沒有可先跳過','https://...'),
q('build','建置方式','radio',['全新建置','既有網站改版','擴充既有功能','網站移轉','待討論']),
q('goals','網站主要目的','multi',['品牌曝光','服務介紹','取得客戶詢問','線上銷售','活動報名／預約','會員營運','內部流程管理','其他／待討論']),
q('business','品牌／服務與目標客群','textarea',[],'簡述你提供的產品或服務、主要使用者及想解決的問題。'),
q('approver','主要決策與驗收負責人','text'),
q('success','預期成果與優先需求','textarea',[],'例如首次上線先能接單，第二期再做會員。')];
const design=[
q('pages','預計頁面／區塊','multi',['首頁','關於我們','產品／服務','商品詳情','作品／案例','最新消息','文章','常見問題','聯絡我們','會員中心','購物車／結帳','預約／報名','政策及條款','404／特殊狀態頁','其他／待討論']),
({...q('uniquePages','如果有特別期望的前台版型數（選填）','number',[],'上方會自動估算建議區間；如果沒有特別限制，留空即可。後台版型不在這個數量內。'),optional:true}),
q('contentPages','預計需上稿的頁面／文章數','number',[],'包含共用版型但需由開發方代為輸入的內容。'),
q('pageMap','頁面架構、每頁區塊與內容','textarea',[],'例如首頁：品牌介紹、服務卡片、案例、聯絡表單；其他頁可列出名稱與區塊。'),
q('style','視覺風格','multi',['簡約','專業','高級感','活潑','自然','科技感','沿用既有品牌','待討論']),
q('refs','參考網站與喜歡／不喜歡的原因','textarea',[],'請提供網址及偏好的版面、色彩或互動方式。只作為設計參考。'),
q('brandAssets','品牌素材','multi',['已有 Logo','已有品牌規範','已有文案','已有照片／影片','已有設計稿','需要 Logo 設計','需要文案協助','需要圖片／授權素材','待討論']),
q('devices','支援裝置','multi',['手機','平板','桌機','其他指定裝置','待討論']),
q('languages','網站語言','multi',['繁體中文','英文','日文','其他／待討論']),
q('translations','翻譯與內容上稿由誰提供？','textarea'),
q('motion','動畫／互動需求','multi',['一般滑動及按鈕回饋','滾動動畫','輪播／彈出視窗','客製化互動','不需要特殊動畫','待討論']),
q('assetsDue','素材預計提供日期','date')];
const modules=[
{id:'forms',name:'聯絡表單與詢問',desc:'收集顧客訊息、需求、附件、通知與管理',for:['landing','brand','cms'],questions:[
q('channels','需要的聯絡方式','multi',['聯絡表單','Email','電話','LINE／社群','地圖','附件上傳','待討論']),
q('fields','表單欄位及必填規則','textarea',[],'例如姓名、電話、問題類型、附件大小、同意事項。'),
q('flow','送出後如何通知及處理','textarea',[],'收件人、成功／失敗畫面、是否自動回覆、後台是否需留存與匯出。'),
q('spam','垃圾訊息與保存處理','multi',['防機器人／驗證','表單資料留存','後台匯出','待討論'])]},
{id:'content',name:'內容管理與搜尋',desc:'後台編輯頁面、文章、分類、檔案及搜尋',for:['brand','cms'],questions:[
q('functions','需要的內容管理功能','multi',['文章／最新消息','頁面文字與圖片編輯','分類／標籤','站內搜尋','公告／輪播','檔案下載','自由增減／拖曳區塊','多語內容管理','排程發布','待討論']),
q('editable','哪些頁面、區塊、欄位須能自行修改？','textarea'),
q('workflow','發布、草稿、審核、搜尋及分類規則','textarea'),
q('volume','初始文章／檔案數量','number'),
q('media','檔案類型、大小、上傳或下載權限','textarea')]},
{id:'members',name:'會員系統與帳號',desc:'註冊、登入、驗證、會員資料及會員分級',for:['ecom','booking','custom'],questions:[
q('login','登入／註冊方式','multi',['Email','手機','Google 登入','LINE 登入','其他第三方登入','邀請／人工開通','訪客可使用','待討論']),
q('verification','驗證與帳號功能','multi',['Email 驗證','簡訊驗證','忘記密碼','會員資料修改','會員停用／刪除','會員分級','點數','審核會員資格','待討論']),
q('fields','會員資料欄位、必填及修改限制','textarea'),
q('rules','會員等級、點數、登入限制或刪除規則','textarea'),
q('count','預估會員數量','number')]},
{id:'commerce',name:'商品、購物車與訂單',desc:'商品與庫存、促銷、購物流程及訂單管理',for:['ecom'],questions:[
q('products','商品類型','multi',['實體商品','數位商品','服務','多規格商品','預購','訂閱','批發商品','待討論']),
{...q('productCountRange','預計上線的商品／服務大約有幾款？','radio',['1–20 款','21–100 款','101–500 款','501–1,000 款','1,001–5,000 款','5,001 款以上','商品很多，尚未統計（待確認）','先上架部分商品，數量待確認','尚未決定（待確認）','上線時尚無商品（先建系統）'],'一款衣服有多種顏色或尺寸，仍算一款商品。只需選大約的款數，不是庫存件數，也不用計算每個規格。'),owner:'共同確認'},
{...q('variantComplexity','商品規格大致有多複雜？','radio',['大多只有少數規格（如 2–5 種）','大多規格較多（如 6–20 種）','規格很多或每款差異很大','還不確定（待確認）'],'例如顏色、尺寸、容量、口味等，選最接近的情況即可，不必逐項乘算。'),owner:'共同確認'},
{...q('catalogSource','目前商品資料存放在哪裡？（選填）','multi',['Excel／CSV 表格','既有網站或商城','進銷存／POS 系統','照片或紙本資料','尚未整理','其他／待討論'],'可複選。方便評估批次匯入或人工上架；不需要提供帳密或上傳資料。'),optional:true},
{...q('sku','已知的商品規格總數（SKU，選填）','number',[],'如果已經有商品規格總數，可在此填入；不知道即可略過。例如一款衣服有 3 色、2 尺寸，若每種組合獨立管理，就是 6 個 SKU。','不用自行計算'),optional:true,note:true},
q('features','購物功能','multi',['商品分類','搜尋與篩選','購物車','訪客結帳','優惠券','會員價','滿額折扣','訂單查詢','退換貨','數位商品下載','待討論']),
q('stock','商品欄位、規格、庫存扣除與回補時機','textarea'),
q('discount','促銷疊加、使用期限、折扣及最低金額規則','textarea'),
q('order','訂單狀態、取消、退換貨、訂單修改規則','textarea'),
q('management','後台商品／訂單管理需求','multi',['單筆新增／修改','批次匯入／更新','批次上下架','批次出貨','訂單匯出','待討論'])]},
{id:'payment',name:'金流與退款',desc:'付款、訂單狀態同步、失敗處理及對帳',for:['ecom','booking'],questions:[
q('vendor','金流服務商','multi',['藍新','綠界','LINE Pay','銀行轉帳','其他','尚未申請／待討論']),
q('methods','付款方式','multi',['信用卡一次付清','信用卡分期','ATM 虛擬帳號','超商代碼','貨到付款','訂金／分次付款','訂閱扣款','待討論']),
q('account','商家帳號是否已申請？','radio',['已申請','申請中','未申請','待討論']),
q('exceptions','交易例外與管理','multi',['付款成功狀態同步','付款失敗重試','待付款到期','重複通知防護','交易差異對帳','付款異常紀錄／告警','退款','部分退款','待討論']),
q('rules','付款失敗、逾期、取消、退款與訂單對應規則','textarea',[],'例如取消訂單後收到付款通知如何處理？異常紀錄由誰查閱？'),
q('owner','商家申請、手續費、正式環境權限及責任','textarea')]},
{id:'shipping',name:'物流與配送',desc:'宅配、超商、運費、出貨及追蹤',for:['ecom'],questions:[
q('delivery','配送方式','multi',['宅配','超商取貨','超商取貨付款','門市自取','海外配送','不需實體配送','待討論']),
q('fee','運費規則','multi',['固定運費','滿額免運','依地區','依重量／件數','冷藏／冷凍','待討論']),
q('provider','物流服務商與帳號狀態','textarea'),
q('rules','配送限制、運費、出貨、追蹤、退貨流程','textarea')]},
{id:'invoice',name:'發票與收據',desc:'第三方電子發票或其他憑證流程',for:['ecom'],questions:[
q('features','發票功能','multi',['電子發票開立','載具','捐贈','公司統編','作廢','折讓','自行開立不串接','待討論']),
q('provider','發票服務商與申請狀態','textarea'),
q('rules','發票開立時機、退貨折讓及責任','textarea')]},
{id:'booking',name:'預約／報名與排程',desc:'時段、名額、候補、改期、通知及審核',for:['booking','custom'],questions:[
q('features','預約功能','multi',['日期／時段','多服務項目','名額限制','候補','取消／改期','預付訂金','審核','提醒通知','行事曆同步','待討論']),
q('resources','可預約資源與人員、場地或分店數量','textarea'),
q('rules','時段與服務時間、預約容量、衝突、重複送出規則','textarea'),
q('cancellation','取消改期、逾期、候補及退款規則','textarea')]},
{id:'admin',name:'管理後台與權限',desc:'管理資料、角色操作權限、審核及操作紀錄',for:['cms','ecom','booking','custom'],questions:[
q('roles','後台管理角色','multi',['最高管理員','內容編輯','一般員工','客服','財務','倉管','分店管理員','自訂角色','待討論']),
q('features','需要的操作','multi',['新增／編輯／刪除','搜尋／篩選','審核／發布','批次操作','資料匯入','資料匯出','操作紀錄','後台自行配置版面','待討論']),
q('matrix','權限矩陣：每種角色可查詢、編輯、刪除或匯出哪些資料？','textarea'),
q('records','管理資料種類、欄位、狀態及審核流程','textarea'),
q('stores','分店、部門、多人協作或資料隔離需求','textarea')]},
{id:'notify',name:'通知與訊息',desc:'Email、簡訊、LINE 及業務事件通知',for:['ecom','booking','custom'],questions:[
q('channels','訊息管道','multi',['Email','簡訊','LINE','網站站內通知','待討論']),
q('events','通知事件','multi',['表單送出','帳號驗證','訂單成立','付款成功／失敗','出貨','退款','預約提醒','異常告警','其他／待討論']),
q('rules','通知對象、內容、觸發時間、失敗處理與重寄','textarea'),
q('volume','預估每月通知量與服務商帳號','textarea')]},
{id:'report',name:'報表、統計及資料交換',desc:'資料篩選、統計圖表、匯出與批次匯入',for:['custom','ecom'],questions:[
q('features','報表及資料功能','multi',['訂單／營收統計','會員／流量統計','庫存統計','自訂篩選','自訂圖表','CSV／Excel 匯出','CSV／Excel 匯入','定時報表','待討論']),
q('report','每份報表的欄位、統計口徑、期間及權限','textarea'),
q('imports','匯入／匯出檔案格式、欄位、數量與錯誤規則','textarea')]},
{id:'integration',name:'第三方系統及 API 整合',desc:'ERP、CRM、POS、行事曆、外部平台、AI 功能',for:['custom'],questions:[
q('systems','整合類型','multi',['ERP','CRM','POS','行事曆','外部商品／庫存','第三方登入','AI／客服','其他／待討論']),
q('data','系統名稱、API 文件、帳號、資料交換方向及欄位','textarea'),
q('timing','同步頻率、資料衝突、失敗回復及用量上限','textarea'),
q('owner','服務申請、存取權限、費用及故障聯絡責任','textarea')]},
{id:'custom',name:'其他客製化功能',desc:'無法用既有模組描述的特殊工作流程',for:['custom'],questions:[
q('workflow','使用者角色、操作步驟、輸入輸出、審核狀態','textarea',[],'建議描述目前如何工作，以及希望網站如何取代或改善。'),
q('exceptions','特殊情境、限制、資料關聯與驗收案例','textarea'),
q('priority','本期必須完成與可延後的功能','textarea')]}];
const technical=[
q('domain','網域／主機現況','multi',['已有網域','已有主機','需申請網域','需新主機','已有版本庫','已有資料庫','需測試環境','待討論']),
q('existingAccess','既有網站、資料庫、部署及帳號權限狀態','textarea',[],'不需提供帳號密碼或金流金鑰；只確認是否有管理權限。'),
q('method','開發方式偏好','radio',['由開發方建議','現成系統／模板','客製化開發','延續既有技術','待討論']),
q('stack','指定框架、資料庫、主機或技術限制','textarea'),
q('migration','舊網站／資料移轉','radio',['不需要','需要','待討論']),
q('migrationScope','移轉資料種類、數量、格式、網址及資料清理責任','textarea'),
q('capacity','預估使用規模','textarea',[],'每月流量、同時在線人數、每日訂單／預約、附件容量及資料成長。'),
q('seo','SEO 與流量追蹤','multi',['基礎 SEO','網站地圖','舊網址重新導向','GA4','廣告追蹤','搜尋引擎收錄','內容 SEO','待討論']),
q('security','安全與營運需求','multi',['HTTPS','角色權限','登入防護','備份與還原','異常日誌','監控告警','資料保存／刪除','無障礙','待討論']),
q('targets','效能、相容性、備份頻率及還原目標','textarea',[],'例如目標裝置、指定瀏覽器、流量條件、備份頻率、資料保存期限。'),
q('privacy','隱私權、使用條款、授權與資料管理責任','textarea'),
q('thirdparty','第三方服務帳號、費用與續約責任','textarea',[],'例如網域、主機、金流、發票、簡訊、LINE、API、付費套件。')];
const planning=[
q('budget','網站開發預算（NT$）','radio',['未定／希望先估價','3 萬以下','3–5 萬','5–10 萬','10–20 萬','20 萬以上','另行說明']),
q('budgetNote','預算上限、分期或其他預算需求','textarea'),
q('date','希望上線日期','date'),q('deadline','上線原因、活動日期與必要里程碑','textarea'),
q('designRounds','設計稿、修改輪次、回覆期限及確認方式','textarea'),
q('phases','第一期必須完成／後續階段功能','textarea'),
q('assets','素材與文案負責人、交付期限','textarea'),
q('handoff','希望交付的內容','multi',['正式網站上線','管理員帳號','原始碼／版本庫','資料庫／備份','設計原始檔','部署說明','操作手冊','教育訓練','待討論']),
q('maintenance','上線後維護方式','radio',['自行維護','開發方定期協助','專案保固後另行報價','待討論']),
q('service','保固期間、維護範圍、回應需求及續約責任','textarea'),
q('acceptance','驗收人員、驗收時間、測試環境與成功條件','textarea'),
q('excluded','不包含項目、特殊限制、其他補充','textarea')];
/* V5 structured follow-up questions; original definition IDs remain unchanged. */
const extend=(id,questions)=>modules.find(m=>m.id===id).questions.push(...questions);
design.push(q('pageStates','需要的特殊頁面／操作狀態','multi',['成功／完成','失敗／錯誤','空資料／無結果','登入限制','404','待討論'], '有交易、表單或會員流程時請確認；不是每個狀態都一定需要獨立版型。'));
extend('forms',[q('attachmentRules','附件格式、大小與數量（需要附件時）','textarea'),q('failureFlow','送出失敗、重複提交與資料留存方式','textarea')]);
extend('commerce',[q('checkoutMode','預期下單／收款方式','radio',['購物車後線上付款','人工確認訂單與收款','人工轉帳／核帳','貨到付款','外部商城／付款連結','待討論']),q('shippingChoice','實體商品交付方式','multi',['自行出貨','門市自取','人工超商寄件','物流串接','待討論']),q('paymentStatusHandling','付款狀態如何管理？','radio',['網站外人工記錄','網站後台人工核帳與更新','外部系統自行記錄','網站自動同步金流','待討論']),q('shippingStatusHandling','出貨資料如何管理？','radio',['網站外人工處理與記錄','網站後台人工輸入地址／門市與單號、更新狀態','外部物流平台自行管理','網站自動串接物流','待討論']),q('manualShippingRules','自行出貨的運費、收件資料及出貨方式','textarea',[],'例如運費固定或另計、顧客填寫地址／超商門市、店家自行寄出與通知。'),q('orderPermissions','訂單修改／刪除的狀態限制與處理人員','textarea',[],'例如已付款訂單不得直接改金額；測試訂單與正式訂單如何區分。'),q('initialData','初始商品、規格與圖片由誰上架？','textarea')]);
extend('payment',[q('reconciliation','對帳／異常付款如何追蹤、核對及通知？','textarea',[],'例如付款失敗、逾期、重複通知、付款與訂單不符。')]);
extend('admin',[q('multiBranch','是否有多分店／多人分權？','radio',['是','否','待討論']),q('audit','操作紀錄、刪除限制及恢復方式','textarea',[],'例如誰可刪除測試資料、正式訂單是否禁止刪除、是否留存操作紀錄。')]);
extend('notify',[q('paymentSource','付款通知的觸發方式','radio',['網站外人工發送','網站後台人工確認後自動通知','外部平台自行通知','金流事件自動觸發','待討論']),q('shippingSource','出貨通知的觸發方式','radio',['網站外人工發送','網站後台人工更新出貨後自動通知','外部平台自行通知','物流事件自動觸發','待討論']),q('fallback','通知失敗後備方式與人工處理責任','textarea')]);
technical.push(q('ownership','網域、主機、資料庫、第三方帳號及存取權歸屬','textarea',[],'請確認由誰申請、持有、付費與續約，不要提供密碼。'));
planning.push(q('revisionRounds','期望設計修改輪次','radio',['1 輪','2 輪','3 輪','希望協議','待討論']),q('handoffOwner','交付項目、格式與接收人','textarea'),q('warrantyPeriod','期望保固／維護期間','radio',['1 個月','3 個月','6 個月','1 年','另行討論','待討論']),q('maintenanceScope','需要的維護服務','multi',['原有已確認功能異常修復','安全性及版本更新','備份與還原','內容／資料更新協助','第三方服務異常排查','新功能或既有功能調整（另行評估）','待討論']),q('changes','需求變更與追加工作處理方式','radio',['新增或變更範圍先評估費用與時程','希望另訂維護／追加方案','待討論']),q('acceptanceMethod','期望驗收方式','multi',['測試環境操作','逐項驗收清單','手機／桌機測試','資料與權限測試','第三方交易測試（如適用）','待討論']),q('acceptanceDeadline','驗收回覆期限與未通過項目處理','textarea'));
/* Concrete business-facing success scenarios for each selected module. */
for(const m of modules)m.questions.push(q('acceptanceScenario','希望如何確認這項功能可以正常使用？','textarea',[],'例如：顧客填完表單後會收到確認訊息，管理者可查看紀錄。可留空，開發方訪談時共同制定。'));
/* V8: choices based on business situations. Keep original text keys as optional
   notes, never infer a selection from a previous client's free text. */
const S='希望開發方建議（待確認）', U='尚未決定', O='其他（補充）', NA='不適用';
const groups={main:[base,design,technical,planning],...Object.fromEntries(modules.map(m=>[m.id,[m.questions]]))};
const pick=(prefix,id,definitions,owner='客戶確認')=>{
 const list=groups[prefix].find(a=>a.some(x=>x.id===id)),i=list.findIndex(x=>x.id===id),old=list[i];
 const qs=definitions.map(([suffix,label,type,opts,help='',extra={}])=>({...q(id+'_'+suffix,label,type,[...opts,S,U,O],help),structured:true,parent:id,owner,exclusive:[S,U,NA],...extra}));
 old.optional=true;old.note=true;old.label+='（選填補充）';
 list.splice(i,1,...qs,old);
};
const r=(k,l,o,h='',extra={})=>[k,l,'radio',o,h,extra],m=(k,l,o,h='',extra={})=>[k,l,'multi',o,h,extra];
pick('main','success',[m('priority','希望網站上線後先做到什麼？',['讓新客戶了解品牌','讓顧客聯絡店家','讓顧客能下單','讓顧客能預約','讓會員使用專屬服務','讓店家自行管理資料'])]);
pick('main','translations',[r('owner','翻譯內容由誰準備？',['客戶提供翻譯','開發方協助安排翻譯（另行評估）','雙方共同準備'])]);
pick('forms','fields',[m('items','聯絡表單需要收集哪些資料？',['姓名','電話','Email','公司名稱','詢問類型','訊息內容','地址／門市','附件','同意隱私條款']),r('required','哪些欄位必填？',['至少一種聯絡方式與訊息','所有已選欄位必填','依欄位分別指定（待確認）'])]);
pick('forms','flow',[m('actions','顧客送出表單後，希望發生哪些事？',['顯示送出成功訊息','通知店家 Email','寄確認信給顧客','後台留存表單','導向指定頁面','由店家人工回覆'])]);
pick('forms','failureFlow',[m('actions','表單送出失敗或重複送出時如何處理？',['顯示錯誤並允許重試','防止重複送出','保留未送出的輸入內容','記錄失敗原因'])],'開發方建議');
pick('content','editable',[m('items','希望自己修改哪些內容？',['文章與公告','首頁文字及圖片','服務項目','作品集','聯絡資訊','各頁區塊與順序'])]);
pick('content','workflow',[m('actions','內容如何公開？',['編輯後直接發布','可先儲存草稿','由主管審核後發布','預約發布日期','分類與標籤'])]);
pick('members','fields',[m('items','會員需要提供哪些資料？',['姓名','Email','手機','地址','生日','公司資料','自訂會員資料']),r('edit','會員可以修改自己的資料嗎？',['可修改一般資料','變更 Email／手機時需重新驗證','只能由店家修改'])]);
pick('members','rules',[m('actions','會員資格與帳號管理方式',['自由註冊','人工審核後開通','會員自行停用或申請刪除','店家可停用帳號','分級或點數由店家管理','分級或點數自動計算'])]);
pick('commerce','stock',[m('fields','每項商品需要哪些資訊？',['名稱與圖片','售價','規格（尺寸／顏色）','庫存數量','商品編號','商品描述','上下架狀態']),r('deduct','顧客下單後，何時扣除庫存？',['訂單成立時','確認收到款項時','店家手動調整','不需要庫存管理']),r('restore','訂單取消時如何回補庫存？',['自動回補','店家人工回補',NA],'若不管理庫存可選不適用。',{when:['stock_deduct',['訂單成立時','確認收到款項時','店家手動調整'],true]})]);
pick('commerce','discount',[m('types','優惠如何使用？',['折價金額','百分比折扣','指定商品適用','滿額折扣','限制使用期限或次數']),r('combine','優惠能否一起使用？',['每張訂單只能使用一個優惠','可依條件疊加（待確認）','店家人工決定'])]);
pick('commerce','order',[m('states','訂單需要哪些狀態？',['待付款','已付款','付款失敗','付款逾期','備貨中','已出貨','已完成','已取消','退款處理中','已退款']),r('cancel','顧客如何取消訂單？',['付款前可自行取消','由店家審核取消','只能聯絡店家人工處理','不提供網站取消功能']),r('return','退換貨如何處理？',['線上提出申請、店家審核','顧客聯絡店家人工處理','僅顯示退換貨規則',NA])]);
pick('commerce','manualShippingRules',[m('recipient','下單時需要哪些收件資料？',['收件人姓名','收件電話','宅配地址','超商門市','自取時段']),m('fee','運費如何計算？',['固定運費','滿額免運','依地址或配送方式','依商品重量／件數','由店家確認後通知','不收運費'])]);
pick('commerce','orderPermissions',[m('actions','管理者可如何調整訂單？',['未付款訂單可修改','已付款訂單只能調整出貨資料','取消訂單須留存紀錄','僅允許刪除測試訂單','修改時保留操作紀錄','特殊情況由管理員處理'])]);
pick('commerce','initialData',[r('owner','商品資料與圖片由誰上架？',['客戶自行上架','開發方依約定數量代上架','客戶提供表格、開發方批次匯入','雙方分工'])]);
pick('payment','rules',[m('actions','遇到付款異常時希望怎麼處理？',['付款失敗可重試','未付款到期取消或保留訂單','重複付款通知不可重複更新','取消後收到款項須人工確認','金額不符須告警','退款由店家確認'])]);
pick('payment','owner',[r('account','金流商家帳號由誰申請？',['客戶自行申請並持有','開發方協助客戶申請','沿用客戶已有帳號']),r('fee','金流手續費由誰支付？',['客戶支付服務商','依方案另行協議'])]);
pick('payment','reconciliation',[m('actions','需要哪些對帳或異常管理？',['後台查詢付款紀錄','匯出對帳資料','付款異常告警','店家人工核對','自動比對交易與訂單'])]);
pick('shipping','provider',[r('account','物流服務帳號現況',['已有帳號','尚未申請','使用店家既有平台','僅人工出貨、不申請串接帳號'])]);
pick('shipping','rules',[m('actions','配送與出貨需要哪些操作？',['顧客選配送方式','限制配送地區','店家輸入單號','顧客查詢出貨進度','退貨由店家人工處理','通知顧客出貨'])]);
pick('invoice','rules',[r('issue','何時開立發票？',['付款確認後','出貨後','店家人工開立']),r('return','退貨後如何處理發票？',['店家人工處理作廢／折讓','網站配合發票服務處理',NA])]);
pick('booking','resources',[m('items','顧客可以預約哪些資源？',['服務項目','指定人員','指定場地','指定分店','活動名額','設備'])]);
pick('booking','rules',[m('actions','預約時希望有哪些限制？',['固定時段','依服務長度排程','每時段名額限制','避免同時重複預約','可人工審核','可指定不可預約日期'])]);
pick('booking','cancellation',[m('actions','取消、改期如何處理？',['顧客可自行取消／改期','須由店家確認','限指定時間前操作','名額自動釋出','候補遞補','訂金由店家人工退款'])]);
pick('admin','matrix',[r('mode','不同管理者如何分配權限？',['只有最高管理員','全部管理者權限相同','依角色限制查詢、編輯、刪除與匯出','依分店／部門隔離資料'])]);
pick('admin','records',[m('items','後台希望可以管理哪些資料？',['商品／庫存','訂單／付款／出貨','會員資料','聯絡表單','文章／頁面','預約資料','網站設定','其他業務資料'])]);
pick('admin','stores',[m('actions','多人或分店如何使用後台？',['每個人有獨立帳號','不同分店只能看到自己的資料','主管可以看全部資料','可跨分店協作'])]);
pick('admin','audit',[m('actions','希望如何記錄與限制管理操作？',['記錄誰在何時修改資料','正式資料不可直接刪除','只允許刪除測試資料','刪除前二次確認','可還原已刪除資料'])],'開發方建議');
pick('notify','rules',[m('recipients','誰應收到通知？',['顧客','店家管理員','客服人員','財務人員','出貨人員']),m('actions','通知要如何發送？',['事件發生立即通知','由店家確認後自動通知','依指定時間發送','失敗時可人工重寄'])]);
pick('notify','fallback',[m('actions','通知發送失敗時如何處理？',['後台記錄失敗原因','提醒管理員','允許人工重寄','改用其他通知管道','店家自行聯絡'])],'開發方建議');
pick('report','report',[m('items','報表希望如何查看？',['依日期篩選','依商品／服務篩選','依訂單狀態篩選','統計總數及金額','以圖表呈現','可下載明細','依角色限制報表權限'])]);
pick('report','imports',[m('actions','資料匯入／匯出方式',['CSV','Excel','提供範本','匯入前預覽及驗證','錯誤時提供錯誤清單','重複資料可人工確認'])]);
pick('integration','timing',[r('frequency','不同系統的資料何時更新？',['操作後立即同步','固定時間批次同步','管理者手動同步']),m('failure','同步失敗時如何處理？',['保留錯誤紀錄','提醒管理者','可重新同步','人工解決資料衝突'])],'開發方建議');
pick('main','capacity',[r('visits','預估網站每月訪客人數',['1,000 人以下','1,000–10,000 人','10,000–100,000 人','100,000 人以上']),r('growth','是否預期活動期間流量大量增加？',['平時流量穩定','可能有活動／促銷尖峰','經常有大量同時使用者'])]);
pick('main','privacy',[m('items','網站資料與條款由誰負責？',['客戶提供隱私權政策與使用條款','開發方協助放置政策頁面','客戶確認素材使用授權','需要會員同意資料使用','需要資料刪除申請流程'])]);
pick('main','thirdparty',[r('payer','網域、主機及外部服務費用如何支付？',['客戶直接支付服務商','開發方代管，費用另列','依不同服務分別協議'])]);
pick('main','ownership',[r('owner','網域、主機及第三方帳號歸誰持有？',['由客戶申請並持有','由開發方暫代申請後移交','由開發方代管，權限及移交另訂','依服務分別協議（待確認）'])]);
pick('main','deadline',[m('reason','為什麼需要指定上線日期？',['品牌開幕','促銷或活動','既有網站到期','配合營運計畫','無硬性日期'])]);
pick('main','designRounds',[r('contact','希望如何確認設計與需求？',['LINE 訊息','Email 書面確認','線上會議後書面確認']),r('reply','希望雙方一般多久內回覆？',['1 個工作天','3 個工作天','5 個工作天','依雙方約定'])]);
pick('main','phases',[r('priority','若預算或時程不足，希望如何安排？',['先完成核心功能，其他延後','本期已選功能都要完成','優先依上線日期調整範圍'])]);
pick('main','assets',[r('owner','網站文案與圖片由誰提供？',['客戶提供完整素材','客戶提供部分素材、開發方協助','開發方另行協助文案或素材製作'])]);
pick('main','service',[m('scope','上線後希望如何區分維護與追加工作？',['原有功能異常依保固處理','功能新增或規則修改另行評估','內容／資料代為修改另行評估','第三方服務異常協助排查','網域／主機續約及費用另列'])]);
pick('main','acceptance',[r('who','由誰確認網站完成？',['指定主要負責人','多位負責人共同確認','依功能由不同人員確認'])]);
pick('main','handoffOwner',[r('receiver','網站交付給誰？',['主要聯絡人','指定技術人員','公司指定管理者'])]);
pick('main','acceptanceDeadline',[r('days','希望驗收回覆期間？',['3 個工作天','5 個工作天','10 個工作天','依雙方約定'])]);
const scenarios={forms:['顧客可成功送出表單','店家可收到或查閱資料','錯誤時顧客能知道如何重試'],content:['店家可自行編輯指定內容','內容可依指定流程公開','顧客看到最新內容'],members:['顧客可註冊及登入','可依指定方式驗證帳號','資料與權限符合設定'],commerce:['顧客可完成下單','店家可查看及處理訂單','付款與出貨狀態符合約定','庫存與價格計算正確'],payment:['付款結果正確更新','異常可查詢及處理','退款依約定流程操作'],shipping:['顧客可選配送方式','店家可處理出貨','運費依規則計算'],invoice:['可依指定時機開立或記錄發票','作廢／折讓依約定流程處理'],booking:['顧客可選時段並預約','名額與衝突限制正確','取消改期依規則處理'],admin:['管理者可執行約定操作','角色不可存取未授權資料','重要修改可追查'],notify:['指定事件會通知指定對象','通知失敗可依約定方式處理'],report:['報表數值與來源資料一致','可依條件篩選及匯出'],integration:['兩個系統依約定方式同步','失敗時可追查及處理']};
for(const mod of modules){if(scenarios[mod.id])pick(mod.id,'acceptanceScenario',[m('tests','希望驗收時做到哪些事？',scenarios[mod.id])],'共同確認');}
design.push({...q('screenReview','你希望如何安排這些網站內容？','radio',['希望開發方規劃（待確認）','以獨立頁面呈現為主','盡量使用共用版型／區塊／彈窗','已與開發方確認各功能畫面範圍','尚未決定'],'不確定就選希望開發方規劃。例如聯絡表單可以放首頁，也可以有自己的聯絡頁；最後的畫面數量會一起確認。'),owner:'共同確認'});

/* Text that needs specialist discussion or is genuinely supplementary. */
for(const [list,ids] of [[design,['pageMap','refs']],[planning,['budgetNote','excluded']],[technical,['stack']]])for(const item of list)if(ids.includes(item.id)){item.optional=true;item.note=true;}
for(const item of technical)if(['existingAccess','migrationScope','targets'].includes(item.id))item.owner='開發方建議';
for(const mod of modules)for(const item of mod.questions)if(!item.structured&&!item.note&&['media','attachmentRules','volume','data','owner','provider','resources','workflow','exceptions','priority','acceptanceScenario'].includes(item.id)&&item.type==='textarea')item.owner='共同確認';
design.splice(1,0,{...q('memberPresentation','會員功能要放在哪裡？','radio',['獨立會員中心頁','放在其他頁面的區塊或彈窗','使用既有會員平台（需確認整合方式）','待討論'],'選獨立頁會勾選會員中心；選區塊或彈窗則不另設頁。外部平台的整合仍需確認。'),optional:true});
base.push({...q('landingArrangement','一頁式網站與功能畫面的安排','radio',['一頁式首頁＋其他功能畫面','待討論']),optional:true});
base.push({...q('salesArrangement','不使用網站內訂單系統時的銷售方式','radio',['外部購物連結或人工接單','待討論']),optional:true});
technical.push({...q('migrationArrangement','全新網站是否仍要搬移舊資料？','radio',['全新網站但搬移舊資料','待討論']),optional:true});
extend('booking',[{...q('depositArrangement','訂金人工收款方式','radio',['人工收款與核對','待討論']),optional:true}]);
/* V13: operational details only when applicable, with legacy values retained. */
const addAfter=(list,id,...items)=>list.splice(list.findIndex(x=>x.id===id)+1,0,...items);
const moduleQ=id=>modules.find(m=>m.id===id).questions;
const range=(list,id,label,options,help)=>{const old=list.find(x=>x.id===id);old.optional=true;old.note=true;old.label+='（原有精確資料／選填）';list.splice(list.indexOf(old),0,{...q(id+'Range',label,'radio',options,help),legacyKey:id,owner:'共同確認'});};
range(design,'contentPages','需要開發方代為上稿的頁面／文章約有多少？',['不需代上稿','1–5 篇／頁','6–20 篇／頁','21–50 篇／頁','51–100 篇／頁','101 篇／頁以上','尚未統計（待確認）'],'指需要開發方實際輸入的內容數，不是版型數；商品上架另計。');
range(moduleQ('members'),'count','預估網站會員規模',['100 人以下','101–1,000 人','1,001–5,000 人','5,001–10,000 人','10,001 人以上','尚未統計（待確認）'],'選大致規模即可，不需精確清點。');
range(moduleQ('notify'),'volume','預估每月發送通知的量',['100 則以下','101–1,000 則','1,001–5,000 則','5,001–10,000 則','10,001 則以上','還不確定（待確認）'],'通知次數不是會員人數；有多個管道時可能分別計費。');
addAfter(moduleQ('notify'),'volume',{...q('accountReady','通知服務帳號目前狀況','radio',['已有服務帳號','尚未申請／待討論','只由店家人工發送','希望開發方建議（待確認）']),owner:'共同確認'});
addAfter(moduleQ('forms'),'fields_items',{...q('formPurpose','沒有詢問內容時，表單用來做什麼？','radio',['只收集聯絡資料，店家後續回覆','收集收件資料，店家人工確認','希望開發方建議（待確認）']),owner:'共同確認'});
addAfter(moduleQ('commerce'),'features',{...q('guestLookup','未登入的顧客如何查訂單？','radio',['訂單編號搭配 Email 或手機驗證','專屬安全訂單查詢連結','聯絡店家人工查詢','僅會員可線上查詢','希望開發方建議（待確認）']),owner:'共同確認'});
addAfter(moduleQ('commerce'),'checkoutMode',{...q('manualPayMethods','店家人工收款時，顧客如何付款？','multi',['銀行轉帳','貨到付款','門市付款','店家另行聯絡付款','外部付款連結','希望開發方建議（待確認）']),exclusive:['希望開發方建議（待確認）'],owner:'共同確認'});
addAfter(moduleQ('commerce'),'manualShippingRules_recipient',{...q('deliverySelection','顧客如何選擇配送方式？','radio',['顧客自行選宅配／超商／自取','固定一種配送方式','店家人工確認配送方式','希望開發方建議（待確認）']),owner:'共同確認'},{...q('deliveryFeeMode','不同配送方式的運費如何計算？','radio',['所有方式同一運費規則','宅配／超商／自取各自設定運費規則','店家人工確認運費','希望開發方建議（待確認）']),owner:'共同確認'});
addAfter(moduleQ('notify'),'rules_actions',{...q('eventRouting','每種通知事件使用的管道與發送時機','radio',['所有事件使用相同設定','各事件分別設定（細節待確認）','希望開發方建議（待確認）'],'例如訂單成立寄 Email，人工確認收款後才發 LINE。'),owner:'共同確認'});
window.NICOCO_FORM={types,statuses,base,design,modules,technical,planning};
})();
