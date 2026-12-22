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
function checks(s){
 const a=s.answers, out=[];
 const add=(id,label,why,suggest,step=2,priority='報價前')=>out.push({id,label,why,suggest,step,priority});
 if(s.type==='landing'&&(need(s,'commerce')||need(s,'members')||need(s,'booking')||need(s,'admin')))add('landing-system','一頁式網站含系統功能','選擇一頁式，但另有需獨立流程或後台的模組。','確認是否為一頁式入口＋其他操作頁面，或調整網站類型；不要只按一頁版型估價。',0);
 if(Number(a.uniquePages)===1&&has(a.pages,'商品詳情')&&has(a.pages,'購物車／結帳'))add('page-count','版型與購物頁面','只填 1 種獨立版型，但選擇商品詳情與購物車／結帳。','確認共用版型、獨立頁面、彈窗及成功／失敗狀態是否另計。',1);
 if(has(a.goals,'線上銷售')&&!need(s,'commerce'))add('sales','線上銷售方式','網站目的包含線上銷售，但商品與訂單模組不在本期。','確認為外部購物連結、人工接單，或本期增加商品訂單模組。');
 if(has(a.pages,'會員中心')&&!need(s,'members'))add('member-page','會員中心未有會員模組','頁面包含會員中心，但會員系統不在本期。','確認是否只是外部連結，或本期增加會員／移除該頁。');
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
 if(need(s,'booking')&&has(val(s,'booking','features'),'預付訂金')&&!need(s,'payment'))add('booking-payment','預約訂金收款','選擇預付訂金，但金流不在本期。','確認人工收款與核對，或需要金流串接。',3);
 if(need(s,'payment')&&!need(s,'commerce')&&!need(s,'booking'))add('payment-purpose','付款對應的業務','本期有金流，但沒有本期訂單或預約模組。','確認付款用途、唯一識別編號及交易狀態來源。');
 if(need(s,'content')&&!need(s,'admin'))add('cms-admin','內容管理介面','需要內容管理功能，但管理後台不在本期。','確認是否使用既有 CMS、第三方服務或新增後台。');
 if(a.build==='全新建置'&&a.migration==='需要')add('new-migration','新建與移轉範圍','全新建置同時要求舊資料移轉。','確認來源資料、筆數、格式及是否包含舊網址。',4);
 if(a.date&&a.assetsDue&&a.date<a.assetsDue)add('dates','素材與上線日期','素材提供日期晚於希望上線日期。','調整素材交付或上線日期，確認製作與驗收時間。',5);
 if(!filled(a.email)&&!filled(a.phone)&&!filled(a.line))add('contact','尚無聯絡方式','未提供 Email、電話或 LINE。','至少提供一種可聯絡方式。',0);
 return out;
}
function visible(q,data,prefix,s){
 const v=k=>data[k], selected=(k,x)=>has(v(k),x);
 if(prefix==='main'){
  if(q.id==='current'&&s.answers.build==='全新建置'&&!filled(v(q.id)))return false;
  if(q.id==='migrationScope'&&s.answers.migration==='不需要')return false;
  if(q.id==='existingAccess'&&s.answers.build==='全新建置'&&!filled(v(q.id))&&!['已有網域','已有主機','已有版本庫','已有資料庫'].some(x=>has(v('domain'),x)))return false;
  if(q.id==='translations'&&Array.isArray(v('languages'))&&v('languages').length===1&&v('languages')[0]==='繁體中文')return false;
 }
 if(prefix==='forms'&&q.id==='attachmentRules'&&filled(v('channels'))&&!selected('channels','附件上傳')&&!selected('channels','待討論'))return false;
 if(prefix==='forms'&&['fields','flow','spam','attachmentRules','failureFlow'].includes(q.id)&&filled(v('channels'))&&!selected('channels','聯絡表單')&&!selected('channels','附件上傳')&&!selected('channels','待討論'))return false;
 if(prefix==='commerce'&&q.id==='discount'&&filled(v('features'))&&!['優惠券','會員價','滿額折扣','待討論'].some(x=>selected('features',x)))return false;
 if(prefix==='commerce'&&['shippingChoice','shippingStatusHandling','manualShippingRules'].includes(q.id)&&filled(v('products'))&&!selected('products','實體商品')&&!selected('products','待討論'))return false;
 if(prefix==='commerce'&&q.id==='manualShippingRules'&&filled(v('shippingChoice'))&&!manualShipChoices.some(x=>selected('shippingChoice',x))&&!selected('shippingChoice','待討論'))return false;
 if(prefix==='notify'&&q.id==='paymentSource'&&!selected('events','付款成功／失敗'))return false;
 if(prefix==='notify'&&q.id==='shippingSource'&&!selected('events','出貨'))return false;
 if(prefix==='admin'&&q.id==='stores'&&v('multiBranch')==='否')return false;
 return true;
}
const optional=new Set(['line','current','refs','stack','budgetNote','excluded']);
const designLater=new Set(['style','refs','motion','translations','pageMap','brandAssets','assetsDue']);
const developmentLater=new Set(['targets','capacity','verification','media','volume','exceptions','acceptanceScenario','failureFlow','stores','audit']);
function priority(q,prefix){if(designLater.has(q.id)&&prefix==='main')return '設計前';if(developmentLater.has(q.id))return '開發前';return '報價前';}
function pending(D,s){
 const rows=[];
 const add=(qs,data,prefix,group,step)=>qs.filter(q=>visible(q,data,prefix,s)).forEach(q=>{
   const value=data[q.id];
   const unsure=filled(value)&&(Array.isArray(value)?value.some(x=>/待討論|待確認|還不確定|尚未申請|尚未決定/.test(x)):/待討論|待確認|還不確定|尚未申請|尚未決定/.test(String(value)));
   if((!filled(value)&&!optional.has(q.id)&&!(prefix==='main'&&['email','phone'].includes(q.id)&&(filled(s.answers.email)||filled(s.answers.phone)||filled(s.answers.line))))||unsure)rows.push({id:prefix+':'+q.id,group,label:q.label,priority:priority(q,prefix),step,reason:unsure?'內容尚未決定':'尚未填寫'});
 });
 add(D.base,s.answers,'main','基本資料',0);add(D.design,s.answers,'main','頁面與設計',1);
 for(const m of D.modules){
  const status=s.scope[m.id];
  if(!status||status==='unsure')rows.push({id:'scope:'+m.id,group:'功能範圍',label:m.name,priority:'報價前',step:2,reason:status==='unsure'?'待討論':'尚未選擇'});
  if(status==='need')add(m.questions,s.details[m.id]||{},m.id,m.name,3);
 }
 add(D.technical,s.answers,'main','技術與上線',4);add(D.planning,s.answers,'main','預算與合作',5);
 return rows;
}
const api={checks,visible,pending,moduleCode,filled};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.BLACKSHOP_CHECKS=api;
})(typeof window!=='undefined'?window:globalThis);
