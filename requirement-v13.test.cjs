const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path'),C=require('../requirement-checks.js');
const context={window:{}};vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(__dirname,'../requirement-form-data.js'),'utf8'),context);const D=context.window.NICOCO_FORM;
const s={type:'brand',answers:{email:'test@example.test',goals:['線上銷售'],salesArrangement:'外部購物連結或人工接單',pages:['首頁','產品／服務','聯絡我們','商品詳情','購物車／結帳','會員中心'],screenReview:'以獨立頁面呈現為主',uniquePages:'4',contentPages:'3',revisionRounds:'希望協議',warrantyPeriod:'另行討論',changes:'希望另訂維護／追加方案'},scope:{commerce:'need',members:'need',forms:'need',admin:'need',notify:'need',payment:'later',shipping:'later'},details:{
commerce:{products:['實體商品','服務','多規格商品'],productCountRange:'501–1,000 款',features:['購物車','訂單查詢','退換貨','訪客結帳'],stock_fields:['名稱與圖片','售價','上下架狀態'],stock_deduct:'確認收到款項時',stock_restore:'自動回補',checkoutMode:'人工確認訂單與收款',shippingChoice:['自行出貨'],paymentStatusHandling:'網站後台人工核帳與更新',shippingStatusHandling:'網站後台人工輸入地址／門市與單號、更新狀態',manualShippingRules_recipient:['收件人姓名','收件電話','宅配地址','超商門市'],manualShippingRules_fee:['固定運費','滿額免運'],order_return:'顧客聯絡店家人工處理',management:['單筆新增／修改','訂單匯出']},
members:{count:'300'},forms:{channels:['聯絡表單','Email'],fields_items:['姓名','電話','Email','地址／門市']},admin:{roles:['最高管理員'],matrix_mode:'只有最高管理員',multiBranch:'待討論',stores_actions:['不同分店只能看到自己的資料','主管可以看全部資料','可跨分店協作']},notify:{channels:['Email','LINE'],events:['表單送出','訂單成立','付款成功／失敗'],rules_actions:['失敗時可人工重寄','事件發生立即通知','由店家確認後自動通知'],paymentSource:'網站後台人工確認後自動通知'}}};
const ids=()=>C.checks(s).map(x=>x.id);
const actions={'variant-field':'add-variant','stock-field':'add-stock','guest-lookup':'lookup-0','manual-pay-method':'pay-methods','delivery-choice':'delivery-0','admin-roles':'single','form-purpose':'message','notify-routing':'per-event'};
for(const [id,action] of Object.entries(actions)){assert.ok(ids().includes(id),id);const before=JSON.stringify(s),r=C.applyResolution(s,id,action,id==='manual-pay-method'?['銀行轉帳','貨到付款']:undefined);assert.ok(r,id);assert.ok(!ids().includes(id),id);C.undoResolution(s,r.undo);assert.equal(JSON.stringify(s),before);C.applyResolution(s,id,action,id==='manual-pay-method'?['銀行轉帳','貨到付款']:undefined);}
assert.ok(s.details.commerce.stock_fields.includes('庫存數量'));assert.ok(s.details.commerce.stock_fields.includes('規格（尺寸／顏色）'));
assert.ok(!ids().includes('order-payment'));assert.ok(!ids().includes('physical-shipping'));assert.equal(s.scope.payment,'later');assert.equal(s.scope.shipping,'later');
assert.equal(C.layoutEstimate(s).groups.find(g=>g.id==='info').min,3);assert.ok(!C.layoutEstimate(s).groups.some(g=>g.id==='returns'));
assert.ok(C.recommendations(s).length);assert.ok(!s.details.commerce.management.includes('批次匯入／更新'));
const q=(m,id)=>D.modules.find(x=>x.id===m).questions.find(x=>x.id===id);
assert.ok(!C.visible(D.base.find(q=>q.id==='salesArrangement'),s.answers,'main',s));
assert.ok(!C.visible(q('admin','stores_actions'),s.details.admin,'admin',s));
assert.ok(!C.visible(q('forms','formPurpose'),s.details.forms,'forms',s));
const pending=C.pending(D,s);
for(const k of ['main:revisionRounds','main:warrantyPeriod','main:changes','notify:eventRouting','notify:volumeRange','notify:accountReady'])assert.ok(pending.some(x=>x.id===k),k);
assert.ok(!pending.some(x=>['members:countRange','members:count','main:contentPagesRange','main:contentPages','main:salesArrangement','admin:stores_actions'].includes(x.id)));
assert.equal(s.details.members.count,'300');assert.equal(s.answers.contentPages,'3');
s.details.notify.eventRouting='所有事件使用相同設定';assert.ok(ids().includes('notify-routing'));C.applyResolution(s,'notify-routing','immediate');assert.ok(!ids().includes('notify-routing'));assert.ok(!s.details.notify.rules_actions.includes('由店家確認後自動通知'));
s.details.commerce.management.push('批次匯入／更新');assert.equal(C.recommendations(s).length,0);
console.log('PASS V13: anonymized R10 regression; 8 new rules, direct resolutions and undo, no forced payment/shipping, legacy counts, conditional fields, commercial pending and recommendations.');
