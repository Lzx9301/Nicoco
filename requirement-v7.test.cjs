const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const base=path.resolve(__dirname,'..');
const draft={version:2,id:'TEST-V7',createdAt:'2026-12-22T00:00:00Z',type:'ecom',step:6,maxStep:6,answers:{project:'測試',email:'demo@example.test',pages:['會員中心'],uniquePages:2},scope:{commerce:'need',admin:'no',notify:'need',payment:'no',shipping:'no'},details:{commerce:{products:['實體商品'],features:['會員價'],paymentStatusHandling:'網站後台人工核帳與更新'},notify:{events:['付款成功／失敗','出貨']}},revision:2,revisionHistory:[]};
let scrolled='',focused=false;const domEvents={};
class El{
 constructor(){this.style={};this.dataset={};this.innerHTML='';this.textContent='';this.events={};this.attributes={};}
 addEventListener(n,fn){this.events[n]=fn}
 querySelectorAll(){return []}
 querySelector(q){if(q.startsWith('[data-field-target=')&&this.innerHTML.includes(q.slice(1,-1)))return {scrollIntoView(){scrolled=q},querySelector(){return {focus(){focused=true}}}};return null}
 setAttribute(n,v){this.attributes[n]=v}removeAttribute(n){delete this.attributes[n]}
 getBoundingClientRect(){return {left:5,top:10,bottom:34,width:24,height:24}}
 contains(){return false}matches(){return true}append(child){this.child=child}
}
const els=new Map(),el=id=>{if(!els.has(id))els.set(id,new El());return els.get(id)};
let raw=JSON.stringify(draft);
const ctx={window:{scrollTo(){},print(){},addEventListener(){},innerWidth:375,innerHeight:700},document:{getElementById:el,createElement:()=>new El,body:new El,addEventListener(n,f){domEvents[n]=f},querySelector(){return null}},localStorage:{getItem:()=>raw,setItem:(k,v)=>raw=v,removeItem:()=>raw=null},location:{search:''},URLSearchParams,URL,Blob,TextEncoder,Date,Math,console,setTimeout:()=>0,navigator:{}};
vm.createContext(ctx);
for(const f of ['requirement-form-data.js','requirement-checks.js','requirement-docx.js','requirement-help.js','requirement-form.js'])vm.runInContext(fs.readFileSync(path.join(base,f),'utf8'),ctx,{filename:f});
const H=ctx.window.BLACKSHOP_HELP,D=ctx.window.NICOCO_FORM,C=ctx.window.BLACKSHOP_CHECKS;
const get=()=>JSON.parse(raw),html=()=>el('stepContent').innerHTML;
const ids=[...fs.readFileSync(path.join(base,'requirement-checks.js'),'utf8').split('function checks(s)')[1].split('function visible(')[0].matchAll(/add\('([^']+)'/g)].map(x=>x[1]);
assert.equal(ids.length,Object.keys(H.targets).length);
for(const id of ids){assert.ok(H.targets[id]?.length,id);
 for(const [step,target] of H.targets[id]){
  if(target==='type'){assert.equal(step,0);continue}
  const [prefix,key]=target.split(':');
  if(prefix==='scope'){assert.equal(step,2);assert.ok(D.modules.some(m=>m.id===key));}
  else if(prefix==='main'){assert.ok(({0:D.base,1:D.design,4:D.technical,5:D.planning})[step].some(q=>q.id===key),id+':'+key)}
  else {assert.equal(step,3);assert.ok(D.modules.find(m=>m.id===prefix).questions.some(q=>q.id===key));}
 }
}
assert.ok(html().includes('data-check-id="member-price"'));
assert.ok(html().includes('data-quick-check="manual-pay-admin"'));
function click(selector,data={}){el('stepContent').events.click({target:{closest:s=>s===selector?{dataset:data}:null}})}
click('[data-check-id]',{checkId:'member-price',checkTarget:'0'});
assert.equal(get().step,3);assert.ok(html().includes('class="field full guided-field" data-field-target="commerce:features"'));assert.ok(html().includes('請確認這個欄位：確認會員價選項'));assert.ok(html().includes('data-help="依會員資格'));
assert.equal(scrolled,'[data-field-target="commerce:features"]');assert.ok(focused);
click('[data-return-guidance]');assert.equal(get().step,6);
click('[data-check-id]',{checkId:'member-price',checkTarget:'1'});assert.equal(get().step,2);assert.ok(html().includes('class="scope-card guided-field" data-field-target="scope:members"'));
el('stepContent').events.change({target:{dataset:{scope:'members'},value:'need',matches:s=>s==='[data-scope]'}});
assert.equal(get().scope.members,'need');click('[data-return-guidance]');assert.equal(get().step,6);assert.ok(!C.checks(get()).some(x=>x.id==='member-price'));
const quick={type:'select-one',value:'網站外人工記錄',dataset:{quickCheck:'manual-pay-admin'},matches:s=>s==='[data-quick-check]'};
el('stepContent').events.change({target:quick});assert.equal(get().details.commerce.paymentStatusHandling,quick.value);assert.ok(!C.checks(get()).some(x=>x.id==='manual-pay-admin'));
const b=new El();b.dataset.help='人工方式說明';b.closest=s=>s==='.req-help'?b:null;
// Mouse hover and leave.
domEvents.pointerover({target:b,pointerType:'mouse'});assert.equal(ctx.document.body.child.hidden,false);assert.equal(ctx.document.body.child.textContent,b.dataset.help);assert.equal(b.attributes['aria-expanded'],'true');
domEvents.pointerout({target:b,pointerType:'mouse',relatedTarget:null});assert.equal(ctx.document.body.child.hidden,true);
// Touch/click toggles; Escape closes.
domEvents.click({target:b,preventDefault(){}});assert.equal(b.attributes['aria-expanded'],'true');
domEvents.click({target:b,preventDefault(){}});assert.equal(b.attributes['aria-expanded'],'false');
domEvents.focusin({target:b});assert.equal(b.attributes['aria-expanded'],'true');domEvents.keydown({key:'Escape'});assert.equal(b.attributes['aria-expanded'],'false');
console.log('PASS V7: all '+ids.length+' reminder rules map to actual fields, guidance/return/scroll/focus, scope change, quick radio, draft and mouse/tap/keyboard help handlers.');
