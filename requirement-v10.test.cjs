const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const base=path.resolve(__dirname,'..'),C=require('../requirement-checks.js');
const draft={version:2,id:'RANGE-TEST',type:'brand',step:1,maxStep:6,answers:{project:'測試',email:'demo@example.test',pages:['首頁'],uniquePages:'2'},scope:{commerce:'later',members:'no',admin:'no',payment:'later'},details:{}};
let raw=JSON.stringify(draft),downloads=[];
class El{constructor(){this.style={};this.dataset={};this.innerHTML='';this.textContent='';this.events={}}addEventListener(n,f){this.events[n]=f}querySelectorAll(){return []}append(){}click(){}remove(){}}
const els=new Map(),el=id=>{if(!els.has(id))els.set(id,new El);return els.get(id)};
const ctx={window:{scrollTo(){},print(){}},document:{getElementById:el,createElement:()=>new El,body:new El},localStorage:{getItem:()=>raw,setItem:(k,v)=>raw=v,removeItem:()=>raw=null},location:{search:''},URLSearchParams,URL:{createObjectURL(b){downloads.push(b);return 'blob:test'},revokeObjectURL(){}},Blob,TextEncoder,Date,Math,console,setTimeout:()=>0,navigator:{}};
vm.createContext(ctx);
for(const f of ['requirement-form-data.js','requirement-checks.js','requirement-docx.js','requirement-help.js','requirement-form.js'])vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});
const get=()=>JSON.parse(raw),range=()=>C.layoutEstimate(get()),html=()=>el('stepContent').innerHTML;
assert.deepEqual(range().front,{min:1,max:1});
assert.ok(html().includes('目前建議前台版型'));
assert.ok(html().indexOf('目前建議前台版型')<html().indexOf('如果已經知道想做幾種不同的頁面設計'));
function page(value,checked=true){el('stepContent').events.change({target:{matches:s=>s==='[data-field]',dataset:{prefix:'main',field:'pages'},type:'checkbox',name:'main-pages',value,checked}})}
page('關於我們');page('產品／服務');page('聯絡我們');
assert.deepEqual(range().front,{min:1,max:4});assert.ok(html().includes('1–4 <small>種'));
page('聯絡我們',false);assert.deepEqual(range().front,{min:1,max:3});page('聯絡我們');
assert.equal(get().answers.uniquePages,'2'); // manual preference unchanged
el('wizardForm').events.submit({preventDefault(){}});assert.equal(get().step,2);
function scope(id,value){el('stepContent').events.change({target:{matches:s=>s==='[data-scope]',dataset:{scope:id},value}})}
scope('commerce','need');assert.deepEqual(range().front,{min:3,max:7});
assert.ok(el('layoutLive').innerHTML.includes('3–7 <small>種'));
scope('members','need');assert.deepEqual(range().front,{min:4,max:10});
const before=range().front;scope('admin','need');assert.deepEqual(range().front,before);assert.ok(range().admin.max>range().admin.min);assert.ok(el('layoutLive').innerHTML.includes('店家管理後台（另計）'));
scope('payment','later');assert.deepEqual(range().front,before);
scope('payment','need');assert.equal(range().front.max,before.max+1);
scope('payment','later');assert.deepEqual(range().front,before);
const saved=JSON.stringify(get());C.layoutEstimate(get());assert.equal(JSON.stringify(get()),saved);
const external={...get(),details:{commerce:{checkoutMode:'外部商城／付款連結'}}};
assert.ok(C.layoutEstimate(external).front.min<range().front.min);
const empty=C.layoutEstimate({answers:{pages:[]},scope:{},details:{}});assert.deepEqual(empty.front,{min:0,max:0});
const unknown=C.layoutEstimate({answers:{pages:['其他／待討論']},scope:{custom:'need'},details:{}});assert.ok(unknown.unresolved);assert.equal(unknown.front.max,0);
for(let i=2;i<6;i++)el('wizardForm').events.submit({preventDefault(){}});
assert.equal(get().step,6);assert.ok(html().includes('建議版型數量與估算依據'));el('exportJson').onclick();
(async()=>{const j=JSON.parse(await downloads[0].text());assert.deepEqual(j.layoutEstimate.front,before);assert.equal(j.definitionVersion,'universal-v15.0.0');assert.equal(j.answers.uniquePages,'2');console.log('PASS V10: live page tick/untick, live function choices, separate back office, external and future scopes, original preference, report and JSON.');})().catch(e=>{console.error(e);process.exitCode=1});
