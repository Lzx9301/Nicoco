const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const base=path.resolve(__dirname,'..');
const oldText='舊版填寫：轉帳後人工核帳，已付款不可刪除。';
const state={version:2,id:'OLD-V7',createdAt:'2026-12-22T00:00:00Z',type:'brand',step:6,maxStep:6,answers:{project:'測試',email:'demo@example.test',uniquePages:'2',pages:['首頁','商品詳情','購物車／結帳'],success:'以前的品牌說明'},scope:{commerce:'need',members:'need',admin:'need',notify:'need',payment:'later',shipping:'later',booking:'no'},details:{commerce:{order:oldText,products:['實體商品'],features:['購物車','訂單查詢'],checkoutMode:'人工轉帳／核帳',shippingChoice:['自行出貨'],stock_deduct:'不需要庫存管理',stock_fields:['庫存數量']},notify:{events:['付款成功／失敗'],paymentSource:'網站後台人工確認後自動通知'}},revision:7};
let raw=JSON.stringify(state),downloads=[];
class El{constructor(){this.style={};this.dataset={};this.innerHTML='';this.textContent='';this.events={}}addEventListener(n,f){this.events[n]=f}querySelectorAll(){return []}append(){}click(){}remove(){}}
const els=new Map(),el=id=>{if(!els.has(id))els.set(id,new El);return els.get(id)};
const ctx={window:{scrollTo(){},print(){}},document:{getElementById:el,createElement:()=>new El,body:new El},localStorage:{getItem:()=>raw,setItem:(k,v)=>raw=v,removeItem:()=>raw=null},location:{search:''},URLSearchParams,URL:{createObjectURL(b){downloads.push(b);return 'blob:test'},revokeObjectURL(){}},Blob,TextEncoder,Date,Math,console,setTimeout:()=>0,navigator:{}};
vm.createContext(ctx);
for(const f of ['requirement-form-data.js','requirement-checks.js','requirement-docx.js','requirement-help.js','requirement-form.js'])vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});
const D=ctx.window.NICOCO_FORM,C=ctx.window.BLACKSHOP_CHECKS,get=()=>JSON.parse(raw),html=()=>el('stepContent').innerHTML;
assert.equal(get().id,'OLD-V7');assert.equal(get().details.commerce.order,oldText);assert.equal(get().answers.success,'以前的品牌說明');
assert.ok(html().includes(oldText));assert.ok(html().includes('報價前待確認'));assert.ok(html().includes('建議頁面與操作流程'));assert.ok(html().includes('會員資料／帳號管理'));
for(const id of ['screen-review','member-screen','stock-choice'])assert.ok(C.checks(get()).some(x=>x.id===id),id);
assert.ok(!C.screens(get()).some(x=>x.source==='shipping'||x.source==='payment'));
assert.ok(C.screens(get()).some(x=>x.source==='admin'));
assert.ok(!C.pending(D,get()).some(x=>x.id==='commerce:order'));
assert.ok(C.pending(D,get()).some(x=>x.id==='commerce:order_states'));
assert.ok(!C.pending(D,get()).some(x=>x.id==='commerce:stock_restore'));
function click(selector,data){el('stepContent').events.click({target:{closest:s=>s===selector?{dataset:data||{}}:null}})}
click('[data-pending-id]',{pendingId:'commerce:order_states'});assert.equal(get().step,3);assert.ok(html().includes('guided-field" data-field-target="commerce:order_states"'));assert.ok(html().includes('已有補充內容'));assert.ok(html().includes(oldText));
function select(field,value,type='checkbox'){el('stepContent').events.change({target:{matches:s=>s==='[data-field]',dataset:{prefix:'commerce',field},type,name:'commerce-'+field,value,checked:true}})}
select('order_states','已付款');select('order_states','待付款');assert.deepEqual(get().details.commerce.order_states,['已付款','待付款']);
select('order_states','希望開發方建議（待確認）');assert.deepEqual(get().details.commerce.order_states,['希望開發方建議（待確認）']);assert.ok(C.pending(D,get()).some(x=>x.id==='commerce:order_states'&&x.owner==='開發方建議'));
select('order_states','已付款');assert.deepEqual(get().details.commerce.order_states,['已付款']);
select('stock_deduct','訂單成立時','radio');assert.ok(C.pending(D,get()).some(x=>x.id==='commerce:stock_restore'));assert.ok(!C.checks(get()).some(x=>x.id==='stock-choice'));
click('[data-return-guidance]');assert.equal(get().step,6);el('exportJson').onclick();el('exportWord').onclick();el('exportHtml').onclick();
(async()=>{const j=JSON.parse(await downloads[0].text());assert.equal(j.definitionVersion,'universal-v8.0.0');assert.ok(j.suggestedScreens.some(x=>x.source==='members'));const commerce=j.scope.find(x=>x.id==='commerce');assert.equal(commerce.answers.order,oldText);assert.deepEqual(commerce.answers.order_states,['已付款']);assert.ok(j.pendingItems.every(p=>p.owner));assert.equal(Buffer.from(await downloads[1].arrayBuffer()).subarray(0,2).toString(),'PK');assert.ok((await downloads[2].text()).includes(oldText));let qs=[...D.base,...D.design,...D.technical,...D.planning,...D.modules.flatMap(m=>m.questions)];console.log('PASS V8: old notes, '+qs.filter(q=>q.structured).length+' structured choices, exclusive options, conditions, screen suggestions, pending ownership/navigation and all exports. Optional note fields: '+qs.filter(q=>q.note).length);})().catch(e=>{console.error(e);process.exitCode=1});
