const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),C=require('../requirement-checks.js');
const base=path.resolve(__dirname,'..'),make=()=>({type:'brand',answers:{email:'demo@example.test',pages:['首頁']},scope:{},details:{},deferredChecks:{}});
const ids=[...fs.readFileSync(path.join(base,'requirement-checks.js'),'utf8').split('function checks(s)')[1].split('/* Explicit user-approved')[0].matchAll(/add\('([^']+)'/g)].map(x=>x[1]);
for(const id of ids){const a=C.resolutionActions(make(),id);assert.ok(a.length>0,id);assert.ok(a.every(x=>x.title&&x.desc&&(x.ops.length||x.input)),id);}
assert.equal(ids.length,30);
let s=make();s.scope.members='need';
assert.ok(C.checks(s).some(c=>c.id==='member-screen'));
let r=C.applyResolution(s,'member-screen','member-inline');
assert.equal(s.answers.memberPresentation,'放在其他頁面的區塊或彈窗');assert.ok(!s.answers.pages.includes('會員中心'));assert.ok(!C.checks(s).some(c=>c.id==='member-screen'));assert.equal(s.scope.members,'need');
assert.ok(C.layoutEstimate(s).groups.find(x=>x.id==='members').label.includes('彈窗'));
C.undoResolution(s,r.undo);assert.ok(C.checks(s).some(c=>c.id==='member-screen'));
r=C.applyResolution(s,'member-screen','member-page');assert.ok(s.answers.pages.includes('會員中心'));assert.ok(!C.checks(s).some(c=>c.id==='member-screen'));C.undoResolution(s,r.undo);
r=C.applyResolution(s,'member-screen','member-external');assert.ok(!C.checks(s).some(c=>c.id==='member-screen'));assert.ok(C.layoutEstimate(s).groups.find(x=>x.id==='members').label.includes('外部'));C.undoResolution(s,r.undo);
s=make();s.scope.commerce='need';s.details.commerce={products:['實體商品'],shippingChoice:['門市自取','物流串接','待討論']};
r=C.applyResolution(s,'physical-shipping','ship-0');assert.deepEqual(s.details.commerce.shippingChoice,['門市自取','自行出貨']);assert.ok(!C.checks(s).some(c=>c.id==='physical-shipping'));
s=make();s.answers.email='';assert.equal(C.applyResolution(s,'contact','email','not-email'),null);assert.ok(C.applyResolution(s,'contact','email','customer@example.com'));assert.ok(!C.checks(s).some(c=>c.id==='contact'));
s=make();s.scope.booking='need';s.details.booking={features:['預付訂金']};assert.ok(C.applyResolution(s,'booking-payment','manual-deposit'));assert.ok(!C.checks(s).some(c=>c.id==='booking-payment'));assert.equal(s.scope.payment,undefined);
// Live form and persistence, using the same browserless VM harness as previous releases.
const draft={...make(),version:2,id:'MEMBER-TEST',step:6,maxStep:6,scope:{members:'need'},revision:1};
let raw=JSON.stringify(draft),downloads=[];
class El{constructor(){this.style={};this.dataset={};this.innerHTML='';this.textContent='';this.events={}}addEventListener(n,f){this.events[n]=f}querySelectorAll(){return []}append(){}click(){}remove(){}}
const els=new Map(),el=id=>{if(!els.has(id))els.set(id,new El);return els.get(id)};
const ctx={window:{scrollTo(){},print(){}},document:{getElementById:el,createElement:()=>new El,body:new El},localStorage:{getItem:()=>raw,setItem:(k,v)=>raw=v,removeItem:()=>raw=null},location:{search:''},URLSearchParams,URL:{createObjectURL(b){downloads.push(b);return 'blob:test'},revokeObjectURL(){}},Blob,TextEncoder,Date,Math,console,setTimeout:()=>0,navigator:{}};
vm.createContext(ctx);
for(const f of ['requirement-form-data.js','requirement-checks.js','requirement-docx.js','requirement-help.js','requirement-form.js'])vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});
const get=()=>JSON.parse(raw),html=()=>el('stepContent').innerHTML;
function click(selector,data){el('stepContent').events.click({target:{closest:x=>x===selector?{dataset:data||{}}:null}})}
assert.ok(html().includes('需要獨立會員中心頁'));assert.ok(html().includes('放在其他頁面的區塊或彈窗'));
click('[data-resolve-check]',{resolveCheck:'member-screen',resolveAction:'member-inline'});assert.ok(!C.checks(get()).some(c=>c.id==='member-screen'));assert.ok(html().includes('這項提醒已解除'));
click('[data-undo-resolution]');assert.ok(C.checks(get()).some(c=>c.id==='member-screen'));
click('[data-defer-check]',{deferCheck:'member-screen'});assert.ok(get().deferredChecks['member-screen']);assert.ok(C.checks(get()).find(c=>c.id==='member-screen').deferred);assert.ok(html().includes('已留待開發方確認 1 項（尚未解決）'));
el('exportJson').onclick();el('exportWord').onclick();
(async()=>{const j=JSON.parse(await downloads[0].text());assert.equal(j.definitionVersion,'universal-v12.0.0');assert.ok(j.checks.find(c=>c.id==='member-screen').deferred);assert.ok(j.sections.some(x=>x.rows.some(r=>String(r[1]).includes('已留待開發方確認（尚未解決）'))));assert.equal(Buffer.from(await downloads[1].arrayBuffer()).subarray(0,2).toString(),'PK');click('[data-reopen-check]',{reopenCheck:'member-screen'});assert.ok(!get().deferredChecks['member-screen']);click('[data-resolve-check]',{resolveCheck:'member-screen',resolveAction:'member-page'});assert.ok(get().answers.pages.includes('會員中心'));assert.ok(!C.checks(get()).some(c=>c.id==='member-screen'));console.log('PASS V11: all 30 rules have explicit actions, membership options/undo/defer/reopen, live form persistence and exports.');})().catch(e=>{console.error(e);process.exitCode=1});
