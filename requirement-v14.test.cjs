const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),C=require('../requirement-checks.js');
const base=path.resolve(__dirname,'..'),draft={type:'brand',version:2,id:'PAY-MULTI-TEST',step:6,maxStep:6,answers:{email:'demo@example.test',pages:['首頁']},scope:{commerce:'need',payment:'later'},details:{commerce:{checkoutMode:'人工確認訂單與收款'}},revision:1};
let raw=JSON.stringify(draft),downloads=[];
class El{constructor(){this.style={};this.dataset={};this.innerHTML='';this.textContent='';this.events={}}addEventListener(n,f){this.events[n]=f}querySelectorAll(){return []}append(){}click(){}remove(){}}
const els=new Map(),el=id=>{if(!els.has(id))els.set(id,new El);return els.get(id)};
const ctx={window:{scrollTo(){},print(){}},document:{getElementById:el,createElement:()=>new El,body:new El},localStorage:{getItem:()=>raw,setItem:(k,v)=>raw=v,removeItem:()=>raw=null},location:{search:''},URLSearchParams,URL:{createObjectURL(b){downloads.push(b);return 'blob:test'},revokeObjectURL(){}},Blob,TextEncoder,Date,Math,console,setTimeout:()=>0,navigator:{}};
vm.createContext(ctx);
for(const f of ['requirement-form-data.js','requirement-checks.js','requirement-docx.js','requirement-help.js','requirement-form.js'])vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});
const get=()=>JSON.parse(raw),html=()=>el('stepContent').innerHTML;
const action=C.resolutionActions(get(),'manual-pay-method')[0];assert.equal(action.input.type,'multi');
assert.ok(html().includes('確認所選付款方式'));assert.equal((html().match(/data-action-multi="pay-methods"/g)||[]).length,6);
const error={textContent:''},inputs=action.input.options.map(v=>({value:v,checked:false,dataset:{exclusive:action.input.exclusive.includes(v)?'true':undefined},matches:s=>s==='[data-action-multi]',closest:()=>group}));
const group={querySelectorAll:s=>s.includes(':checked')?inputs.filter(x=>x.checked):inputs,querySelector:()=>error};
function toggle(i){inputs[i].checked=!inputs[i].checked;el('stepContent').events.change({target:inputs[i]});}
function confirm(){el('stepContent').events.click({target:{closest:x=>x==='[data-resolve-check]'?{dataset:{resolveCheck:'manual-pay-method',resolveAction:'pay-methods'},closest:()=>group}:null}})}
function undo(){el('stepContent').events.click({target:{closest:x=>x==='[data-undo-resolution]'?{}:null}})}
confirm();assert.ok(error.textContent.includes('至少'));assert.ok(!get().details.commerce.manualPayMethods);
toggle(0);toggle(1);assert.ok(inputs[0].checked&&inputs[1].checked);assert.ok(!get().details.commerce.manualPayMethods);
toggle(5);assert.ok(!inputs[0].checked&&!inputs[1].checked&&inputs[5].checked);toggle(0);assert.ok(!inputs[5].checked&&inputs[0].checked);toggle(1);
assert.equal(C.applyResolution(get(),'manual-pay-method','pay-methods',[]),null);assert.equal(C.applyResolution(get(),'manual-pay-method','pay-methods',['invalid']),null);assert.equal(C.applyResolution(get(),'manual-pay-method','pay-methods',['銀行轉帳','希望開發方建議（待確認）']),null);
confirm();assert.deepEqual(get().details.commerce.manualPayMethods,['銀行轉帳','貨到付款']);assert.ok(!C.checks(get()).some(x=>x.id==='manual-pay-method'));assert.equal(get().scope.payment,'later');assert.ok(html().includes('銀行轉帳、貨到付款'));
undo();assert.ok(C.checks(get()).some(x=>x.id==='manual-pay-method'));confirm();
el('exportJson').onclick();el('exportWord').onclick();
(async()=>{const j=JSON.parse(await downloads[0].text());assert.equal(j.definitionVersion,'universal-v15.0.0');assert.deepEqual(j.scope.find(x=>x.id==='commerce').answers.manualPayMethods,['銀行轉帳','貨到付款']);assert.ok(j.sections.some(x=>x.rows.some(r=>String(r[1]).includes('銀行轉帳、貨到付款'))));assert.equal(Buffer.from(await downloads[1].arrayBuffer()).subarray(0,2).toString(),'PK');console.log('PASS V14: checkbox multi-select before confirmation, atomic save, empty/invalid/mixed validation, exclusive suggestion, undo, local draft and exports.');})().catch(e=>{console.error(e);process.exitCode=1});
