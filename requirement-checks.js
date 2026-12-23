/* Independent, deterministic intake checks. Never changes a customer's selections. */
(function(root){
'use strict';
const filled=v=>Array.isArray(v)?v.length>0:v!==undefined&&v!==null&&String(v).trim()!=='';
const has=(v,x)=>Array.isArray(v)?v.includes(x):v===x;
const need=(s,id)=>s.scope[id]==='need';
const val=(s,m,k)=>s.details[m]?.[k];
const manualPayChoices=['人工確認訂單與收款','人工轉帳／核帳','貨到付款','外部商城／付款連結'];
const manualShipChoices=['自行出貨','門市自取','人工超商寄件'];
const directPayNotification=['網站外人工發送','外部平台自行通知'];
const directShipNotification=['網站外人工發送','外部平台自行通知'];
const manualPay=s=>manualPayChoices.includes(val(s,'commerce','checkoutMode'));
const manualShip=s=>{const v=val(s,'commerce','shippingChoice');return Array.isArray(v)&&v.some(x=>manualShipChoices.includes(x))&&!v.includes('物流串接')&&!v.includes('待討論');};
const payNotifyResolved=s=>directPayNotification.includes(val(s,'notify','paymentSource'))||(val(s,'notify','paymentSource')==='網站後台人工確認後自動通知'&&need(s,'admin'));
const shipNotifyResolved=s=>directShipNotification.includes(val(s,'notify','shippingSource'))||(val(s,'notify','shippingSource')==='網站後台人工更新出貨後自動通知'&&need(s,'admin'));
const moduleIds=['forms','content','members','commerce','payment','shipping','invoice','booking','admin','notify','report','integration','custom'];
const moduleCode=id=>'F-'+String(moduleIds.indexOf(id)+1).padStart(3,'0');
/* Suggested site structure. These are discussion items, not billable pages. */
function screens(s){
 const a=s.answers, rows=[], picked=Array.isArray(a.pages)?a.pages:[];
 const add=(id,label,source,group,description,selected=false)=>rows.push({id,label,source,group,description,selected,kind:group});
 const pageHelp={'首頁':'訪客打開網站時看到的第一個畫面。','關於我們':'認識品牌、理念及團隊。','產品／服務':'查看你提供的商品或服務。','商品詳情':'查看單項商品的照片、說明、價格等資訊。','作品／案例':'瀏覽歷年作品或服務案例。','最新消息':'瀏覽近期活動和公告。','文章':'閱讀網站文章或專欄。','常見問題':'找到常見問題與解答。','聯絡我們':'查看聯絡方式，或透過表單詢問。','政策及條款':'查看隱私權、服務或購物相關條款。'};
 const interactive=['會員中心','購物車／結帳','預約／報名','404／特殊狀態頁'];
 for(const page of picked){if(!interactive.includes(page)&&!/待討論/.test(page))add('page:'+page,page,'客戶已勾選','public',pageHelp[page]||'呈現你希望訪客看到的內容。',true);}
 const by=(mod,id,label,group,desc,selected=false)=>{if(need(s,mod)||selected)add(id,label,mod,group,desc,selected);};
 if(need(s,'commerce')&&!has(picked,'商品詳情'))add('product','商品詳情','commerce','public','讓訪客查看單項商品的介紹與價格；可與商品列表共用頁面。');
 if(need(s,'forms')){
  const channels=val(s,'forms','channels');
  if(!filled(channels)||has(channels,'聯絡表單')||has(channels,'附件上傳')||has(channels,'待討論'))add('forms-flow','聯絡表單','forms','customer','顧客填寫資料 → 送出詢問 → 看到成功或失敗提示。可以放在聯絡頁，不一定另做一頁。');
  else add('forms-flow','聯絡方式','forms','customer','依已選方式與店家聯絡，例如電話、Email 或 LINE；不一定需要獨立表單。');
 }
 if((need(s,'members')||has(picked,'會員中心'))&&a.memberPresentation==='使用既有會員平台（需確認整合方式）')add('account','外部會員平台入口','members','customer','使用既有會員平台；入口與整合方式仍待確認。',has(picked,'會員中心'));
 else{if(need(s,'members'))add('auth','註冊／登入','members','customer','顧客建立帳號或登入；驗證、忘記密碼等依所選功能確認。');
 by('members','account',a.memberPresentation==='放在其他頁面的區塊或彈窗'?'會員區塊／彈窗':'會員中心','customer',a.memberPresentation==='放在其他頁面的區塊或彈窗'?'會員資料放在現有頁面的區塊或彈窗；不另設會員中心頁。':'顧客登入後查看或管理自己的會員資料；不一定是獨立頁面。',has(picked,'會員中心'));}
 if(need(s,'commerce')||has(picked,'購物車／結帳')){
  const cart=has(val(s,'commerce','features'),'購物車')||has(picked,'購物車／結帳'),external=val(s,'commerce','checkoutMode')==='外部商城／付款連結';
  add(cart?'cart':'checkout',cart?'購物車與結帳':'下單方式','commerce','customer',external?'顧客依約定方式前往外部商城或付款頁，確認哪些步驟由本網站處理。':cart?'挑選商品 → 確認購物車 → 填寫訂單資料 → 送出訂單。收款方式依你選的方案。':'顧客選擇商品，再依你選的人工或線上下單方式確認訂單。',has(picked,'購物車／結帳'));
  if(has(val(s,'commerce','features'),'訂單查詢'))add('order-lookup','查詢訂單','commerce','customer','顧客查看訂單內容及已確認的付款、出貨等資訊。');
  if(has(val(s,'commerce','features'),'退換貨'))add('returns','退換貨','commerce','customer',val(s,'commerce','order_return')==='顧客聯絡店家人工處理'?'顧客聯絡店家人工處理，不需要另做線上申請頁。':'顧客依選擇的方式提出申請或聯絡店家，是否有獨立申請頁仍待確認。');
 }
 by('payment','pay','線上付款結果','customer','顧客付款後知道成功、失敗或等待付款；可能與結帳共用畫面。');
 by('shipping','shipping','配送與出貨','customer','顧客選擇配送方式，依約定查詢出貨資訊；不一定需要獨立頁面。');
 by('booking','booking','預約／報名','customer','顧客選擇時段或活動 → 填寫資料 → 確認預約。',has(picked,'預約／報名'));
 if(has(picked,'404／特殊狀態頁'))add('page:404／特殊狀態頁','找不到頁面或操作失敗','客戶已勾選','customer','遇到不存在的網址或操作失敗時顯示提示，依需求設計。',true);
 by('admin','admin','店家管理後台','admin','店家登入後，依選擇的功能管理資料，例如商品、訂單或會員。顧客看不到。');
 by('content','content','更新網站內容','admin','店家編輯文章、公告或網站內容；使用本網站後台或外部工具待確認。');
 by('invoice','invoice','發票處理','admin','店家依約定方式開立、查詢或處理發票。');
 by('report','report','查看與下載報表','admin','店家查看營運資料、篩選或下載需要的報表。');
 by('notify','notify','自動或人工通知','background','依你選擇的管道、對象與事件發送訊息，不一定另做頁面。');
 by('integration','integration','與其他系統交換資料','background','依約定方式同步外部平台資料或處理同步失敗，不一定另做頁面。');
 by('custom','custom','其他特殊功能','background','由你與開發方共同確認實際操作流程及是否需要畫面。');
 return rows;
}
/* Discussion-only layout ranges. The lower end merges compatible views,
   the upper end allows separate reusable designs. Never changes answers. */
function layoutEstimate(s){
 const a=s.answers||{},p=new Set(Array.isArray(a.pages)?a.pages:[]),groups=[];
 const row=(id,label,min,max,description)=>groups.push({id,label,min,max,description});
 const informational=['首頁','關於我們','產品／服務','作品／案例','常見問題','聯絡我們'].filter(x=>p.has(x));
 const form=need(s,'forms'),forms=val(s,'forms','channels'),hasForm=form&&(!filled(forms)||has(forms,'聯絡表單')||has(forms,'附件上傳')||has(forms,'待討論'));
 if(form&&!p.has('聯絡我們'))informational.push(hasForm?'聯絡表單':'聯絡方式');
 if(informational.length){const separate=a.screenReview==='以獨立頁面呈現為主';row('info',informational.join('、'),separate?informational.length:1,informational.length,separate?'依你選的獨立頁面方向，先按各項內容分頁估算。':'可放在同一頁不同區塊，也可分成獨立頁面。');}
 const articles=['最新消息','文章'].filter(x=>p.has(x));
 const content=val(s,'content','functions');
 if(need(s,'content')&&has(content,'文章／最新消息')&&!articles.length)articles.push('文章／最新消息');
 if(articles.length)row('articles',articles.join('、'),1,articles.length*2,'可共用列表及內容版型；分開設計時，可能有各自的列表與詳情。');
 const commerce=need(s,'commerce'),external=val(s,'commerce','checkoutMode')==='外部商城／付款連結';
 if(p.has('商品詳情')||commerce)row('product','商品介紹／詳情',1,p.has('產品／服務')?1:2,'同樣版面的多個商品只算一種設計；商品列表可放首頁或另做一頁。');
 if(commerce||p.has('購物車／結帳')){
  const cart=p.has('購物車／結帳')||has(val(s,'commerce','features'),'購物車');
  if(external&&!cart)row('checkout','外部商城／付款連結',0,1,'可使用現有畫面的外部連結；是否另做轉接畫面待確認。');
  else if(external)row('checkout','購物車／外部結帳',1,2,'購物車及轉接畫面可合併；外部商城畫面不計入本網站。');
  else row('checkout',cart?'購物車與結帳':'下單與確認',1,cart?3:2,'可合併下單與確認流程；分開時包括購物車、結帳及訂單結果等畫面。');
 }
 if(need(s,'members')||p.has('會員中心')){
  const ver=val(s,'members','verification');
  if(a.memberPresentation==='使用既有會員平台（需確認整合方式）')row('members','會員外部平台入口',0,1,'既有外部平台的畫面不計入本網站；整合仍需確認。');
  else if(a.memberPresentation==='放在其他頁面的區塊或彈窗'&&!p.has('會員中心'))row('members','會員區塊／彈窗',0,2,'不獨立製作會員中心頁；登入及會員資料可能仍需設計共用畫面。');
  else row('members','登入／註冊與會員中心',1,has(ver,'忘記密碼')?4:3,'登入與註冊可共用或用彈窗，會員資料可在同一頁管理；分開設計則增加版型。');
 }
 if(need(s,'booking')||p.has('預約／報名'))row('booking','預約或報名',1,3,'時段、填表及結果可共用一頁，或拆成多個畫面。');
 if(commerce&&has(val(s,'commerce','features'),'訂單查詢')&&!(has(val(s,'commerce','features'),'訪客結帳')&&val(s,'commerce','guestLookup')==='聯絡店家人工查詢'&&!need(s,'members')))row('orders','訂單查詢與詳情',0,2,'可放在會員中心或結帳結果；若分開可獨立做訂單列表與詳情。');
 if(commerce&&has(val(s,'commerce','features'),'退換貨')&&!['顧客聯絡店家人工處理','僅顯示退換貨規則','不適用'].includes(val(s,'commerce','order_return')))row('returns','退換貨申請',0,1,'可以放在訂單畫面或提供人工聯絡方式，不一定另設一頁。');
 if(need(s,'payment'))row('pay','付款結果',0,1,'可與結帳共用結果畫面；若需另設付款狀態頁則增加版型。');
 if(need(s,'shipping'))row('delivery','配送／查詢出貨',0,1,'可整合到結帳及訂單頁，或另設查詢畫面。');
 if(p.has('政策及條款'))row('policy','政策及條款',0,2,'可以彈窗或共用文字版型呈現；亦可分開設計隱私及服務條款。');
 if(p.has('404／特殊狀態頁'))row('status','找不到頁面／錯誤提示',0,1,'可用網站共用提示或獨立錯誤頁。');
 const sum=groups.reduce((t,g)=>({min:t.min+g.min,max:t.max+g.max}),{min:0,max:0});
 // A sole selected visible content still needs at least one host view.
 const front={min:sum.max&&sum.min===0&&p.size&&[...p].some(x=>!x.includes('待討論'))?1:sum.min,max:sum.max};
 const adminGroups=[];
 if(need(s,'admin')){
  adminGroups.push('登入／管理首頁');
  if(commerce)adminGroups.push('商品','訂單');
  if(need(s,'members'))adminGroups.push('會員');
  if(hasForm)adminGroups.push('詢問資料');
  if(need(s,'booking'))adminGroups.push('預約');
  if(need(s,'content'))adminGroups.push('內容');
  if(need(s,'invoice'))adminGroups.push('發票');
  if(need(s,'report'))adminGroups.push('報表');
 }
 // Management operations may use shared list/edit templates; this is not task effort.
 const admin=adminGroups.length?{min:1,max:adminGroups.length+1,labels:adminGroups}:{min:0,max:0,labels:[]};
 const unresolved=p.has('其他／待討論')||need(s,'custom')||Object.values(s.scope||{}).includes('unsure');
 return {version:1,front,admin,groups,unresolved,manual:p.has('其他／待討論')||need(s,'custom')};
}
function checks(s){
 const a=s.answers, out=[], estimate=layoutEstimate(s);
 const add=(id,label,why,suggest,step=2,priority='報價前')=>out.push({id,label,why,suggest,step,priority});
 if(s.type==='landing'&&a.landingArrangement!=='一頁式首頁＋其他功能畫面'&&(need(s,'commerce')||need(s,'members')||need(s,'booking')||need(s,'admin')))add('landing-system','一頁式網站含系統功能','選擇一頁式，但另有需獨立流程或後台的模組。','確認是否為一頁式入口＋其他操作頁面，或調整網站類型；不要只按一頁版型估價。',0);
 if(Number(a.uniquePages)===1&&estimate.front.min>1&&has(a.pages,'商品詳情')&&has(a.pages,'購物車／結帳'))add('page-count','版型與購物頁面','只填 1 種獨立版型，但選擇商品詳情與購物車／結帳。','確認共用版型、獨立頁面、彈窗及成功／失敗狀態是否另計。',1);
 if(filled(a.uniquePages)&&Number(a.uniquePages)<estimate.front.min&&!out.some(x=>x.id==='page-count')&&a.screenReview!=='已與開發方確認各功能畫面範圍')add('screen-review','網站畫面可能需要再確認','目前希望 '+a.uniquePages+' 種前台版型，依已選內容初步建議至少 '+estimate.front.min+' 種。','請確認可合併的畫面，或保留你的期望給開發方討論；不會自動改變選擇。',1);
 if(need(s,'members')&&!has(a.pages,'會員中心')&&![memberModes.inline,memberModes.external].includes(a.memberPresentation))add('member-screen','會員功能要放在哪裡？','你需要會員功能，但還沒決定會員使用的畫面。','直接選下面其中一個方式；不需要返回上一頁猜要修改什麼。',1);
 if(need(s,'commerce')&&val(s,'commerce','stock_deduct')==='不需要庫存管理'&&has(val(s,'commerce','stock_fields'),'庫存數量'))add('stock-choice','庫存管理方式','選擇商品需有庫存數量，但不需要庫存管理。','確認是只顯示庫存數量（人工更新），還是需要扣除與回補庫存；可保留供訪談確認。',3);
 if(has(a.goals,'線上銷售')&&!need(s,'commerce')&&a.salesArrangement!=='外部購物連結或人工接單')add('sales','線上銷售方式','網站目的包含線上銷售，但商品與訂單模組不在本期。','確認為外部購物連結、人工接單，或本期增加商品訂單模組。');
 if(has(a.pages,'會員中心')&&!need(s,'members')&&a.memberPresentation!==memberModes.external)add('member-page','會員中心未有會員模組','頁面包含會員中心，但會員系統不在本期。','確認是否只是外部連結，或本期增加會員／移除該頁。');
 if(has(a.pages,'購物車／結帳')&&!need(s,'commerce'))add('cart-page','購物車／結帳未有訂單模組','頁面包含購物流程，但商品、購物車與訂單不在本期。','確認是否使用外部購物平台、人工接單或本期開發。');
 if(has(a.pages,'預約／報名')&&!need(s,'booking'))add('booking-page','預約頁面與功能','預計有預約／報名頁，但預約模組不在本期。','確認外部表單、人工處理或本期建置預約系統。');
 if(need(s,'commerce')){
  if(has(val(s,'commerce','features'),'會員價')&&!need(s,'members'))add('member-price','會員價的識別方式','選擇會員價，但會員系統不在本期。','確認增加會員、使用其他優惠識別方式，或延後會員價。',3);
  if(!need(s,'payment')&&!manualPay(s))add('order-payment','訂單的收款方式','商品／訂單本期需要，金流未列入本期。','是否人工轉帳、貨到付款、外部付款，或增加金流？確認付款狀態如何更新。',3);
  if(has(val(s,'commerce','products'),'實體商品')&&!need(s,'shipping')&&!manualShip(s))add('physical-shipping','實體商品的交付方式','有實體商品，但物流模組不在本期。','確認自行出貨、門市自取、人工填地址或串接物流，並確認運費。',3);
  if(val(s,'commerce','paymentStatusHandling')==='網站後台人工核帳與更新'&&!need(s,'admin'))add('manual-pay-admin','人工核帳的後台','選擇由網站後台人工核帳，但後台不在本期。','可改為網站外紀錄，或將管理後台納入本期。',3);
  if(val(s,'commerce','paymentStatusHandling')==='網站自動同步金流'&&!need(s,'payment'))add('auto-pay-state','付款狀態自動同步','選擇自動同步金流，但金流模組不在本期。','確認是否更改為人工紀錄，或增加金流串接。',3);
  if(val(s,'commerce','shippingStatusHandling')==='網站後台人工輸入地址／門市與單號、更新狀態'&&!need(s,'admin'))add('manual-ship-admin','人工出貨的後台','選擇於網站後台人工輸入出貨資料，但管理後台不在本期。','確認網站外人工處理或增加管理後台。',3);
  if(val(s,'commerce','shippingStatusHandling')==='網站自動串接物流'&&!need(s,'shipping'))add('auto-ship-state','出貨資料自動串接','選擇網站自動串接物流，但物流模組不在本期。','確認改為人工處理，或增加物流串接。',3);
  if(filled(val(s,'commerce','management'))&&!need(s,'admin'))add('order-admin','商品／訂單管理方式','選了後台商品或訂單管理操作，但管理後台不在本期。','確認由誰執行管理、是否使用既有平台或增加後台。',3);
 }
 if(need(s,'notify')){
  const events=val(s,'notify','events');
  if(has(events,'付款成功／失敗')&&!need(s,'payment')&&!payNotifyResolved(s))add('payment-notify','付款通知來源','選擇付款成功／失敗通知，但金流不在本期。','確認由人工標記、外部金流事件觸發，或延後通知。',3);
  if(has(events,'付款成功／失敗')&&val(s,'notify','paymentSource')==='網站後台人工確認後自動通知'&&!need(s,'admin')&&need(s,'payment'))add('pay-notify-admin','人工付款通知的後台','通知需由後台人工確認觸發，但後台不在本期。','確認改成網站外人工通知或納入後台。',3);
  if(has(events,'出貨')&&val(s,'notify','shippingSource')==='網站後台人工更新出貨後自動通知'&&!need(s,'admin')&&need(s,'shipping'))add('ship-notify-admin','人工出貨通知的後台','通知需由後台人工更新觸發，但後台不在本期。','確認改成網站外人工通知或納入後台。',3);
  if(has(events,'帳號驗證')&&!need(s,'members'))add('member-notify','帳號驗證通知','有帳號驗證通知，但會員模組不在本期。','確認是否使用其他既有帳號系統或延後。',3);
  if(has(events,'出貨')&&!need(s,'shipping')&&!shipNotifyResolved(s))add('ship-notify','出貨通知來源','有出貨通知，但物流不在本期。','確認由人工更新出貨狀態或外部物流通知。',3);
  if(has(events,'表單送出')&&!need(s,'forms'))add('form-notify','表單通知來源','有表單送出通知，但聯絡表單模組不在本期。','確認外部表單或增加本期表單。',3);
  if(has(events,'訂單成立')&&!need(s,'commerce'))add('order-notify','訂單通知來源','有訂單成立通知，但訂單模組不在本期。','確認外部訂單事件或增加本期訂單。',3);
 }
 if(need(s,'booking')&&has(val(s,'booking','features'),'預付訂金')&&!need(s,'payment')&&val(s,'booking','depositArrangement')!=='人工收款與核對')add('booking-payment','預約訂金收款','選擇預付訂金，但金流不在本期。','確認人工收款與核對，或需要金流串接。',3);
 if(need(s,'payment')&&!need(s,'commerce')&&!need(s,'booking'))add('payment-purpose','付款對應的業務','本期有金流，但沒有本期訂單或預約模組。','確認付款用途、唯一識別編號及交易狀態來源。');
 if(need(s,'content')&&!need(s,'admin'))add('cms-admin','內容管理介面','需要內容管理功能，但管理後台不在本期。','確認是否使用既有 CMS、第三方服務或新增後台。');
 if(a.build==='全新建置'&&a.migration==='需要'&&a.migrationArrangement!=='全新網站但搬移舊資料')add('new-migration','新建與移轉範圍','全新建置同時要求舊資料移轉。','確認來源資料、筆數、格式及是否包含舊網址。',4);
 if(a.date&&a.assetsDue&&a.date<a.assetsDue)add('dates','素材與上線日期','素材提供日期晚於希望上線日期。','調整素材交付或上線日期，確認製作與驗收時間。',5);
 if(!filled(a.email)&&!filled(a.phone)&&!filled(a.line))add('contact','尚無聯絡方式','未提供 Email、電話或 LINE。','至少提供一種可聯絡方式。',0);
 if(need(s,'commerce')){
  const d=s.details.commerce||{},f=d.stock_fields||[],features=d.features||[];
  if(has(d.products,'多規格商品')&&filled(f)&&!has(f,'規格（尺寸／顏色）')&&!has(f,'希望開發方建議（待確認）')&&!has(f,'尚未決定'))add('variant-field','多規格商品需要規格資料','已選多規格商品，但商品欄位未選規格。','可直接加入規格欄位，或取消多規格商品。',3);
  if(['訂單成立時','確認收到款項時'].includes(d.stock_deduct)&&filled(f)&&!has(f,'庫存數量')&&!has(f,'希望開發方建議（待確認）')&&!has(f,'尚未決定'))add('stock-field','自動扣庫存需要庫存數量','已選自動扣除庫存，但商品欄位沒有庫存數量。','可加入庫存數量，或改為人工處理／不管理庫存。',3);
  if(has(features,'訪客結帳')&&has(features,'訂單查詢')&&!filled(d.guestLookup))add('guest-lookup','訪客如何查訂單？','顧客不用登入也能下單，仍需要決定如何查詢訂單。','直接選擇驗證、專屬連結或人工查詢。',3);
  if(d.checkoutMode==='人工確認訂單與收款'&&!filled(d.manualPayMethods))add('manual-pay-method','人工收款時如何付款？','店家人工核帳，但尚未指定顧客的付款方式。','可直接選擇轉帳、貨到付款或其他人工方式。',3);
  if(has(d.products,'實體商品')&&visible({id:'manualShippingRules'},d,'commerce',s)&&has(d.manualShippingRules_recipient,'宅配地址')&&has(d.manualShippingRules_recipient,'超商門市')&&(!filled(d.deliverySelection)||!filled(d.deliveryFeeMode)))add('delivery-choice','宅配和超商如何選擇及收費？','收件資料同時包含宅配地址及超商門市，需確認配送選擇與運費。','直接選擇配送方式及運費安排，不需先填金額。',3);
 }
 if(need(s,'admin')){const d=s.details.admin||{};if(d.matrix_mode==='只有最高管理員'&&(d.multiBranch==='是'||(d.multiBranch!=='否'&&['不同分店只能看到自己的資料','主管可以看全部資料','可跨分店協作'].some(x=>has(d.stores_actions,x)))||(d.roles||[]).some(x=>!['最高管理員','待討論'].includes(x))))add('admin-roles','單一管理員與分店／其他角色不一致','已選只有最高管理員，但另有其他角色或分店管理需求。','確認只需單一管理員，或保留多角色／分店權限。',3);}
 if(need(s,'forms')){const d=s.details.forms||{};if(has(d.channels,'聯絡表單')&&filled(d.fields_items)&&!['訊息內容','詢問類型','尚未決定','希望開發方建議（待確認）','其他（補充）'].some(x=>has(d.fields_items,x))&&!filled(d.formPurpose))add('form-purpose','聯絡表單沒有詢問內容','已選聯絡表單，但沒有訊息內容或詢問類型。','加入詢問內容，或確認只是收集聯絡／收件資料。',3);}
 if(need(s,'notify')){const d=s.details.notify||{};if(visible({id:'eventRouting'},d,'notify',s)&&(!filled(d.eventRouting)||(d.eventRouting==='所有事件使用相同設定'&&has(d.rules_actions,'事件發生立即通知')&&has(d.rules_actions,'由店家確認後自動通知'))))add('notify-routing','各通知事件的管道與時間','已選多種通知管道與事件，尚未指定哪些事件使用哪個管道。','選相同設定，或由開發方共同確認各事件規則。',3);}
 return out.map(c=>({...c,deferred:Boolean(s.deferredChecks?.[c.id])}));
}
/* Explicit user-approved changes, never automatic. Deferred reminders remain
   unresolved in the report; they are only moved out of the active prompt list. */
const memberModes={page:'獨立會員中心頁',inline:'放在其他頁面的區塊或彈窗',external:'使用既有會員平台（需確認整合方式）'};
const set=(path,value)=>({path,value,op:'set'}),addValue=(path,value)=>({path,value,op:'add'}),removeValue=(path,value)=>({path,value,op:'remove'});
const A=(id,title,desc,...ops)=>({id,title,desc,ops});
const scope=(mod,label)=>A('add-'+mod,'本期加入'+label,'將「'+label+'」改為本期需要；開發費用仍需另行估算。',set(['scope',mod],'need'));
const removePage=(page)=>A('remove-page','不需要「'+page+'」頁面','取消該頁面勾選；不會刪除其他功能。',removeValue(['answers','pages'],page));
const removeDetail=(mod,key,value,title)=>A('remove-feature',title,'取消「'+value+'」選項，其他選項保留。',removeValue(['details',mod,key],value));
const detail=(id,mod,key,value,title,desc)=>A(id,title||value,desc||'將原欄位改為「'+value+'」。',set(['details',mod,key],value));
const aSet=(id,key,value,title,desc)=>A(id,title,desc,set(['answers',key],value));
const input=(id,key,title,desc,type)=>({id,title,desc,ops:[],input:{path:['answers',key],type}});
function resolutionActions(s,id){
 const e=layoutEstimate(s), member=memberModes;
 const keepEstimate=aSet('use-estimate','uniquePages','','不用指定數字，採用系統建議區間','清除自行填寫的版型數，保留系統的建議區間；不是接受正式報價。');
 const directPay=()=>[detail('transfer','commerce','checkoutMode','人工轉帳／核帳','人工轉帳，店家查帳','不新增金流串接；仍需確認付款狀態管理。'),detail('manual','commerce','checkoutMode','人工確認訂單與收款'),detail('cod','commerce','checkoutMode','貨到付款'),detail('external','commerce','checkoutMode','外部商城／付款連結'),scope('payment','金流與退款')];
 const notifyPay=()=>[detail('manual','notify','paymentSource','網站外人工發送','店家自行通知顧客（網站外）'),detail('external','notify','paymentSource','外部平台自行通知'),A('admin-notify','後台確認付款後自動通知','將付款通知改由後台確認觸發，並將管理後台列為本期需要。',set(['details','notify','paymentSource'],'網站後台人工確認後自動通知'),set(['scope','admin'],'need')),A('gateway-notify','金流自動通知','將金流列入本期，付款事件自動觸發通知。',set(['details','notify','paymentSource'],'金流事件自動觸發'),set(['scope','payment'],'need')),removeDetail('notify','events','付款成功／失敗','不需要付款通知')];
 const notifyShip=()=>[detail('manual','notify','shippingSource','網站外人工發送','店家自行通知顧客（網站外）'),detail('external','notify','shippingSource','外部平台自行通知'),A('admin-notify','後台更新出貨後自動通知','將出貨通知改由後台觸發，並將管理後台列為本期需要。',set(['details','notify','shippingSource'],'網站後台人工更新出貨後自動通知'),set(['scope','admin'],'need')),A('logistics-notify','物流自動通知','將物流串接列為本期需要，物流事件自動觸發通知。',set(['details','notify','shippingSource'],'物流事件自動觸發'),set(['scope','shipping'],'need')),removeDetail('notify','events','出貨','不需要出貨通知')];
 const map={
 'variant-field':()=>[A('add-variant','加入商品規格欄位','每款商品可以保存顏色、尺寸等規格。',addValue(['details','commerce','stock_fields'],'規格（尺寸／顏色）')),removeDetail('commerce','products','多規格商品','不需要多規格商品')],
 'stock-field':()=>[A('add-stock','加入庫存數量欄位','保留自動扣除庫存，並加入庫存數量欄位。',addValue(['details','commerce','stock_fields'],'庫存數量')),detail('manual-stock','commerce','stock_deduct','店家手動調整'),detail('no-stock','commerce','stock_deduct','不需要庫存管理')],
 'guest-lookup':()=>['訂單編號搭配 Email 或手機驗證','專屬安全訂單查詢連結','聯絡店家人工查詢','僅會員可線上查詢','希望開發方建議（待確認）'].map((v,i)=>detail('lookup-'+i,'commerce','guestLookup',v)),
 'manual-pay-method':()=>[{id:'pay-methods',title:'確認付款方式',desc:'可複選所有店家接受的付款方式，確認後一次儲存。',ops:[],input:{type:'multi',path:['details','commerce','manualPayMethods'],options:['銀行轉帳','貨到付款','門市付款','店家另行聯絡付款','外部付款連結','希望開發方建議（待確認）'],exclusive:['希望開發方建議（待確認）']}}],
 'delivery-choice':()=>[['顧客自行選宅配／超商／自取','宅配／超商／自取各自設定運費規則'],['顧客自行選宅配／超商／自取','所有方式同一運費規則'],['固定一種配送方式','所有方式同一運費規則'],['店家人工確認配送方式','店家人工確認運費']].map(([v,fee],i)=>A('delivery-'+i,v+'；'+fee,'儲存配送與運費方式，實際費率另行確認。',set(['details','commerce','deliverySelection'],v),set(['details','commerce','deliveryFeeMode'],fee))),
 'admin-roles':()=>[A('single','只保留最高管理員','設為單一管理角色及不需分店分權；舊分店細節留在草稿但不納入文件。',set(['details','admin','roles'],['最高管理員']),set(['details','admin','multiBranch'],'否')),A('multi','保留多角色／分店管理','改為依角色及分店限制資料和操作；細節需共同確認。',set(['details','admin','matrix_mode'],'依分店／部門隔離資料'),set(['details','admin','multiBranch'],'是'))],
 'form-purpose':()=>[A('message','加入詢問內容','讓顧客填寫想詢問的問題。',addValue(['details','forms','fields_items'],'訊息內容')),...['只收集聯絡資料，店家後續回覆','收集收件資料，店家人工確認','希望開發方建議（待確認）'].map((v,i)=>detail('purpose-'+i,'forms','formPurpose',v))],
 'notify-routing':()=>[A('immediate','全部事件即時通知','統一為事件發生立即通知，取消店家確認後才發送的共用規則；保留重寄等設定。',set(['details','notify','eventRouting'],'所有事件使用相同設定'),removeValue(['details','notify','rules_actions'],'由店家確認後自動通知'),addValue(['details','notify','rules_actions'],'事件發生立即通知')),A('confirmed','全部事件由店家確認後通知','統一為店家確認後發送，取消共用立即通知設定。',set(['details','notify','eventRouting'],'所有事件使用相同設定'),removeValue(['details','notify','rules_actions'],'事件發生立即通知'),addValue(['details','notify','rules_actions'],'由店家確認後自動通知')),detail('per-event','notify','eventRouting','各事件分別設定（細節待確認）'),detail('suggest','notify','eventRouting','希望開發方建議（待確認）')],
 'member-screen':()=>[
 A('member-page','需要獨立會員中心頁','勾選「會員中心」，保留會員系統，更新建議版型數。',set(['answers','memberPresentation'],member.page),addValue(['answers','pages'],'會員中心')),
 A('member-inline','放在其他頁面的區塊或彈窗','保留會員系統，不另勾獨立會員中心頁；登入及資料管理仍需設計。',set(['answers','memberPresentation'],member.inline),removeValue(['answers','pages'],'會員中心')),
 A('member-external','使用既有的會員平台','保留會員模組，使用外部會員平台；整合方式將列為待確認。',set(['answers','memberPresentation'],member.external),removeValue(['answers','pages'],'會員中心'))],
 'landing-system':()=>[A('custom','保留一頁式首頁，但另外做功能畫面','明確記錄一頁式入口＋其他功能畫面；網站類型不變，功能仍另估。',set(['answers','landingArrangement'],'一頁式首頁＋其他功能畫面')),A('change-type','改為客製化系統','網站類型改為客製化系統；保留原本所有功能與頁面。',set(['type'],'custom'))],
 'page-count':()=>[keepEstimate,aSet('lower-bound','uniquePages',String(e.front.min),'採用目前建議下限 '+e.front.min+' 種','將自行填寫的期望版型數改為 '+e.front.min+'；實際數量仍需確認。')],
 'screen-review':()=>[keepEstimate,aSet('lower-bound','uniquePages',String(e.front.min),'採用目前建議下限 '+e.front.min+' 種','將期望版型數改為 '+e.front.min+'；不修改功能。')],
 'sales':()=>[scope('commerce','商品、購物車與訂單'),A('manual-sales','只提供外部購物連結或人工接單','保留線上銷售目的，不新增網站內訂單系統；記錄採外部／人工處理。',set(['answers','salesArrangement'],'外部購物連結或人工接單')),A('remove-goal','不需要線上銷售','取消「線上銷售」目的。',removeValue(['answers','goals'],'線上銷售'))],
 'member-page':()=>[scope('members','會員系統'),A('external-member','會員中心只連到外部平台','保留會員入口，不新增本期會員系統；外部連結及整合仍需確認。',set(['answers','memberPresentation'],member.external)),removePage('會員中心')],
 'cart-page':()=>[scope('commerce','商品、購物車與訂單'),removePage('購物車／結帳')],
 'booking-page':()=>[scope('booking','預約／報名'),removePage('預約／報名')],
 'member-price':()=>[scope('members','會員系統'),removeDetail('commerce','features','會員價','取消會員價')],
 'stock-choice':()=>[detail('manual','commerce','stock_deduct','店家手動調整','保留庫存數量，由店家手動調整'),detail('deduct','commerce','stock_deduct','訂單成立時'),detail('paid','commerce','stock_deduct','確認收到款項時'),removeDetail('commerce','stock_fields','庫存數量','不顯示庫存數量')],
 'order-payment':directPay,
 'physical-shipping':()=>[...manualShipChoices.map((v,i)=>A('ship-'+i,v,'改用「'+v+'」，保留已選的其他人工配送方式；取消物流串接及待討論選項。',set(['details','commerce','shippingChoice'],Array.from(new Set([...(Array.isArray(val(s,'commerce','shippingChoice'))?val(s,'commerce','shippingChoice'):[]).filter(x=>manualShipChoices.includes(x)),v]))))),scope('shipping','物流與配送')],
 'manual-pay-admin':()=>[scope('admin','管理後台'),detail('outside','commerce','paymentStatusHandling','網站外人工記錄'),detail('external','commerce','paymentStatusHandling','外部系統自行記錄')],
 'auto-pay-state':()=>[scope('payment','金流與退款'),detail('outside','commerce','paymentStatusHandling','網站外人工記錄'),A('admin-manual','改成後台人工核帳','由店家在後台手動核帳；若後台未納入本期，另將後台列入。',set(['details','commerce','paymentStatusHandling'],'網站後台人工核帳與更新'),set(['scope','admin'],'need'))],
 'manual-ship-admin':()=>[scope('admin','管理後台'),detail('outside','commerce','shippingStatusHandling','網站外人工處理與記錄'),detail('external','commerce','shippingStatusHandling','外部物流平台自行管理')],
 'auto-ship-state':()=>[scope('shipping','物流與配送'),detail('outside','commerce','shippingStatusHandling','網站外人工處理與記錄'),A('admin-manual','改成後台人工出貨','由店家在後台人工記錄出貨；後台列為本期需要。',set(['details','commerce','shippingStatusHandling'],'網站後台人工輸入地址／門市與單號、更新狀態'),set(['scope','admin'],'need'))],
 'order-admin':()=>[scope('admin','管理後台'),A('remove-management','不需要網站內的商品／訂單管理','清除商品與訂單管理操作的勾選，其他商品與訂單需求保留。',set(['details','commerce','management'],[]))],
 'payment-notify':notifyPay,'pay-notify-admin':notifyPay,
 'ship-notify':notifyShip,'ship-notify-admin':notifyShip,
 'member-notify':()=>[scope('members','會員系統'),removeDetail('notify','events','帳號驗證','不需要帳號驗證通知')],
 'form-notify':()=>[scope('forms','聯絡表單'),removeDetail('notify','events','表單送出','不需要表單送出通知')],
 'order-notify':()=>[scope('commerce','商品、購物車與訂單'),removeDetail('notify','events','訂單成立','不需要訂單成立通知')],
 'booking-payment':()=>[scope('payment','金流與退款'),A('manual-deposit','訂金由店家人工收取','保留預付訂金功能，不新增金流串接；紀錄店家人工收款與核對。',set(['details','booking','depositArrangement'],'人工收款與核對')),removeDetail('booking','features','預付訂金','不需要預付訂金')],
 'payment-purpose':()=>[scope('commerce','商品、購物車與訂單'),scope('booking','預約／報名'),A('later-payment','金流延後開發','將金流改為後續考慮，不刪除既有細節。',set(['scope','payment'],'later'))],
 'cms-admin':()=>[scope('admin','管理後台'),A('later-cms','內容管理延後開發','將內容管理改為後續考慮，保留已填的細節。',set(['scope','content'],'later'))],
 'new-migration':()=>[aSet('no-migration','migration','不需要','全新網站，不搬移舊資料','把舊資料移轉改為不需要。'),aSet('retain-migration','migrationArrangement','全新網站但搬移舊資料','新網站，但要搬移舊資料','保留全新建置及資料移轉；來源與搬移內容仍需確認。')],
 'dates':()=>[input('date','date','更改希望上線日期','請選擇不早於素材提供日的日期。','date'),input('assetsDue','assetsDue','更改素材提供日期','請選擇不晚於上線日的日期。','date'),aSet('clear-date','date','','上線日期未定','清除上線日期，仍列為待確認。')],
 'contact':()=>[input('email','email','填寫聯絡 Email','填寫可接收郵件的地址。','email'),input('phone','phone','填寫聯絡電話','填寫聯絡用電話。','tel'),input('line','line','填寫 LINE ID','填寫聯絡用 LINE ID。','text')]
 };
 return map[id]?map[id]():[];
}
function applyResolution(s,id,choice,value){
 if(!checks(s).some(c=>c.id===id))return null;
 const action=resolutionActions(s,id).find(x=>x.id===choice);if(!action)return null;
 const ops=action.ops.slice();
 if(action.input){
  if(action.input.type==='multi'){
   if(!Array.isArray(value)||!value.length||value.some(v=>!action.input.options.includes(v)))return null;
   const v=[...new Set(value)];
   if(v.length>1&&v.some(x=>action.input.exclusive?.includes(x)))return null;
   ops.push(set(action.input.path,v));
  }else{
   const v=String(value??'').trim();if(!v)return null;
   if(action.input.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))return null;
   if(action.input.type==='date'&&!/^\d{4}-\d{2}-\d{2}$/.test(v))return null;
   ops.push(set(action.input.path,v));
  }
 }
 const undo=[];
 for(const op of ops){
  let obj=s;for(const key of op.path.slice(0,-1))obj=obj[key]||(obj[key]={});
  const key=op.path.at(-1),hasKey=Object.hasOwn(obj,key),old=obj[key];undo.push({path:op.path,hasKey,value:old});
  if(op.op==='set')obj[key]=op.value;
  else if(op.op==='add')obj[key]=Array.from(new Set([...(Array.isArray(old)?old:[]),op.value]));
  else if(op.op==='remove')obj[key]=(Array.isArray(old)?old:[]).filter(x=>x!==op.value);
 }
 return {title:action.title,desc:action.desc,undo};
}
function undoResolution(s,undo){for(const op of [...undo].reverse()){let obj=s;for(const key of op.path.slice(0,-1))obj=obj[key]||(obj[key]={});const key=op.path.at(-1);if(op.hasKey)obj[key]=op.value;else delete obj[key];}}
function visible(q,data,prefix,s){
 const v=k=>data[k], selected=(k,x)=>has(v(k),x);
 if(q.parent&&!visible({id:q.parent},data,prefix,s))return false;
 if(q.when){const [key,values,keepUnanswered]=q.when;const value=v(key);if(!filled(value)&&keepUnanswered)return false;if(filled(value)&&!values.some(x=>has(value,x)))return false;}
 if(prefix==='main'&&q.id==='memberPresentation'&&!need(s,'members')&&!has(s.answers.pages,'會員中心'))return false;
 if(prefix==='main'&&q.id==='landingArrangement'&&s.type!=='landing')return false;
 if(prefix==='main'&&q.id==='salesArrangement'&&(!has(s.answers.goals,'線上銷售')||need(s,'commerce')))return false;
 if(prefix==='main'&&q.id==='migrationArrangement'&&(s.answers.build!=='全新建置'||s.answers.migration!=='需要'))return false;
 if(prefix==='booking'&&q.id==='depositArrangement'&&!selected('features','預付訂金'))return false;
 if(prefix==='main'&&q.id==='screenReview'&&!['commerce','members','booking','admin','content'].some(id=>need(s,id)))return false;

 if(prefix==='main'){
  if(q.id==='current'&&s.answers.build==='全新建置'&&!filled(v(q.id)))return false;
  if(q.id==='migrationScope'&&s.answers.migration==='不需要')return false;
  if(q.id==='existingAccess'&&s.answers.build==='全新建置'&&!filled(v(q.id))&&!['已有網域','已有主機','已有版本庫','已有資料庫'].some(x=>has(v('domain'),x)))return false;
  if(q.id==='translations'&&Array.isArray(v('languages'))&&v('languages').length===1&&v('languages')[0]==='繁體中文')return false;
 }
 if(prefix==='forms'&&q.id==='attachmentRules'&&filled(v('channels'))&&!selected('channels','附件上傳')&&!selected('channels','待討論'))return false;
 if(prefix==='forms'&&['fields','flow','spam','attachmentRules','failureFlow'].includes(q.id)&&filled(v('channels'))&&!selected('channels','聯絡表單')&&!selected('channels','附件上傳')&&!selected('channels','待討論'))return false;
 if(prefix==='commerce'&&q.id==='variantComplexity'&&filled(v('products'))&&!selected('products','多規格商品')&&!selected('products','待討論'))return false;
 if(prefix==='commerce'&&q.id==='discount'&&filled(v('features'))&&!['優惠券','會員價','滿額折扣','待討論'].some(x=>selected('features',x)))return false;
 if(prefix==='commerce'&&['shippingChoice','shippingStatusHandling','manualShippingRules'].includes(q.id)&&filled(v('products'))&&!selected('products','實體商品')&&!selected('products','待討論'))return false;
 if(prefix==='commerce'&&q.id==='manualShippingRules'&&filled(v('shippingChoice'))&&!manualShipChoices.some(x=>selected('shippingChoice',x))&&!selected('shippingChoice','待討論'))return false;
 if(prefix==='notify'&&q.id==='paymentSource'&&!selected('events','付款成功／失敗'))return false;
 if(prefix==='notify'&&q.id==='shippingSource'&&!selected('events','出貨'))return false;
 if(prefix==='admin'&&q.id==='stores'&&(v('multiBranch')==='否'||v('matrix_mode')==='只有最高管理員'))return false;
 if(prefix==='forms'&&q.id==='formPurpose'&&(!selected('channels','聯絡表單')||!filled(v('fields_items'))||['訊息內容','詢問類型','尚未決定','希望開發方建議（待確認）','其他（補充）'].some(x=>selected('fields_items',x))))return false;
 if(prefix==='commerce'&&q.id==='guestLookup'&&(!selected('features','訪客結帳')||!selected('features','訂單查詢')))return false;
 if(prefix==='commerce'&&q.id==='manualPayMethods'&&v('checkoutMode')!=='人工確認訂單與收款')return false;
 if(prefix==='commerce'&&['deliverySelection','deliveryFeeMode'].includes(q.id)&&(!visible({id:'manualShippingRules'},data,prefix,s)||!selected('products','實體商品')||!selected('manualShippingRules_recipient','宅配地址')||!selected('manualShippingRules_recipient','超商門市')))return false;
 if(prefix==='notify'&&q.id==='eventRouting'&&((v('events')||[]).length<2||((v('channels')||[]).filter(x=>x!=='待討論').length<2&&!(selected('rules_actions','事件發生立即通知')&&selected('rules_actions','由店家確認後自動通知')))))return false;
 if(prefix==='notify'&&q.id==='accountReady'&&filled(v('channels'))&&!['Email','簡訊','LINE','待討論'].some(x=>selected('channels',x)))return false;
 return true;
}
const optional=new Set(['line','current','refs','stack','budgetNote','excluded']);
const designLater=new Set(['style','refs','motion','translations','pageMap','brandAssets','assetsDue']);
const developmentLater=new Set(['targets','capacity','verification','media','exceptions','acceptanceScenario','failureFlow','audit']);
function priority(q,prefix){if(designLater.has(q.id)&&prefix==='main')return '設計前';if(developmentLater.has(q.id))return '開發前';return '報價前';}
function pending(D,s){
 const rows=[];
 const add=(qs,data,prefix,group,step)=>qs.filter(q=>visible(q,data,prefix,s)).forEach(q=>{
   const value=data[q.id];
   const isUnsure=x=>/待討論|待確認|還不確定|尚未申請|尚未決定|其他（補充）|希望協議|另行討論|希望另訂/.test(String(x));
   const unsure=filled(value)&&(Array.isArray(value)?value.some(isUnsure):isUnsure(value));
   const delegated=(Array.isArray(value)?value:[value]).some(x=>/希望開發方/.test(String(x)));
   if(q.optional||(!filled(value)&&q.legacyKey&&filled(data[q.legacyKey])))return;

   if((!filled(value)&&!optional.has(q.id)&&!(prefix==='main'&&['email','phone'].includes(q.id)&&(filled(s.answers.email)||filled(s.answers.phone)||filled(s.answers.line))))||unsure)rows.push({id:prefix+':'+q.id,group,label:q.label,priority:priority({id:q.parent||q.id},prefix),owner:delegated?'開發方建議':q.owner||(['targets','stack','acceptanceScenario','failureFlow','audit','capacity'].includes(q.id)?'開發方建議':'客戶確認'),step,reason:delegated?'希望開發方提出方案（尚未確認）':unsure&&prefix==='commerce'&&q.id==='productCountRange'?'可由雙方依現有商品清單或系統匯出資料估算，不需客戶逐項清點。':unsure&&prefix==='commerce'&&q.id==='variantComplexity'?'可由開發方查看代表性商品確認規格複雜度，不需逐一計算。':q.expert?'可由開發方提出方案，不需客戶事先決定':unsure?'內容尚未決定':'尚未填寫'});
 });
 add(D.base,s.answers,'main','基本資料',0);add(D.design,s.answers,'main','頁面與設計',1);
 if((need(s,'members')||has(s.answers.pages,'會員中心'))&&s.answers.memberPresentation===memberModes.external)rows.push({id:'main:memberPresentation',group:'頁面與設計',label:'外部會員平台與整合方式',priority:'報價前',owner:'共同確認',step:1,reason:'需確認既有會員平台及整合方式'});
 for(const m of D.modules){
  const status=s.scope[m.id];
  if(!status||status==='unsure')rows.push({id:'scope:'+m.id,group:'功能範圍',label:m.name,priority:'報價前',owner:'共同確認',step:2,reason:status==='unsure'?'待討論':'尚未選擇'});
  if(status==='need')add(m.questions,s.details[m.id]||{},m.id,m.name,3);
 }
 add(D.technical,s.answers,'main','技術與上線',4);add(D.planning,s.answers,'main','預算與合作',5);
 return rows;
}
function recommendations(s){const d=s.details.commerce||{};if(!need(s,'commerce')||!['501–1,000 款','1,001–5,000 款','5,001 款以上','商品很多，尚未統計（待確認）'].includes(d.productCountRange)||has(d.management,'批次匯入／更新'))return [];return [{label:'大量商品建議評估批次匯入',description:'商品較多，逐筆上架可能費時。可評估先整理 Excel／CSV 再匯入，或由開發方協助；不會自動加入功能或報價。'}];}
const api={recommendations,checks,visible,pending,moduleCode,filled,screens,layoutEstimate,resolutionActions,applyResolution,undoResolution};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BLACKSHOP_CHECKS=api;
})(typeof window!=='undefined'?window:globalThis);
