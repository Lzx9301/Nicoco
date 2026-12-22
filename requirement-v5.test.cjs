const assert=require('node:assert/strict'), fs=require('fs'), vm=require('vm'), path=require('path');
const base=path.resolve(__dirname,'..');
const draft={version:2,id:'TEST-DEMO',createdAt:'2026-12-22T00:00:00Z',type:'landing',step:6,maxStep:6,answers:{project:'示範測試',email:'demo@example.test',uniquePages:'1',pages:['商品詳情','購物車／結帳'],goals:['線上銷售'],build:'全新建置',migration:'不需要',languages:['繁體中文']},scope:{commerce:'need',admin:'need',notify:'need',members:'later',payment:'later',shipping:'later',content:'no'},details:{commerce:{features:['會員價','購物車'],products:['實體商品']},notify:{events:['付款成功／失敗']}}};
const els=new Map(),downloads=[];
class El {constructor(){this.style={};this.innerHTML='';this.textContent='';this.dataset={};}addEventListener(){}querySelectorAll(){return []}append(){}click(){}remove(){}}
const el=id=>{if(!els.has(id))els.set(id,new El);return els.get(id)};
let raw=JSON.stringify(draft);
const ctx={window:{scrollTo(){},print(){}},document:{getElementById:el,createElement:()=>new El,body:new El},localStorage:{getItem:()=>raw,setItem:(k,v)=>raw=v,removeItem:()=>raw=null},location:{search:''},URLSearchParams,URL:{createObjectURL(b){downloads.push(b);return 'blob:test'},revokeObjectURL(){}},Blob,TextEncoder,Date,Math,console,setTimeout:()=>0,navigator:{}};
vm.createContext(ctx);
for(const f of ['requirement-form-data.js','requirement-checks.js','requirement-docx.js','requirement-help.js','requirement-form.js'])vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});
let restored=JSON.parse(raw);assert.equal(restored.revision,1);assert.equal(restored.id,'TEST-DEMO');assert.ok(el('stepContent').innerHTML.includes('會員價的識別方式'));assert.ok(el('stepContent').innerHTML.includes('待訪談事項｜報價前'));
const C=ctx.window.BLACKSHOP_CHECKS,D=ctx.window.NICOCO_FORM;
const ids=C.checks(restored).map(x=>x.id);
for(const id of ['landing-system','page-count','member-price','order-payment','physical-shipping','payment-notify'])assert.ok(ids.includes(id),id);
for(const id of ['main:current','main:migrationScope','main:translations','main:phone'])assert.ok(!C.pending(D,restored).some(x=>x.id===id),id);
el('exportWord').onclick();el('exportHtml').onclick();el('exportJson').onclick();
assert.equal(downloads.length,3);
(async()=>{const [word,html,json]=downloads;const bytes=Buffer.from(await word.arrayBuffer());assert.equal(bytes.subarray(0,2).toString(),'PK');assert.ok((await html.text()).includes('R1'));const j=JSON.parse(await json.text());assert.equal(j.documentRevision,1);assert.equal(j.requestId,draft.id);assert.ok(j.checks.length>=6);assert.ok(j.sections.some(x=>x.title.includes('確認及變更紀錄')));if(process.argv[2])fs.writeFileSync(process.argv[2],bytes);console.log('PASS: V4 draft restored, 6 conflicts detected, inactive questions omitted, HTML/DOCX/JSON export invoked.');})().catch(e=>{console.error(e);process.exitCode=1;});
