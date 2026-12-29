(() => {
'use strict';
const D=window.NICOCO_FORM, C=window.BLACKSHOP_CHECKS, H=window.BLACKSHOP_HELP||{options:{},fields:{},modules:{},targets:{}}, KEY='nicoco-requirement-draft-v2';
const names=['基本需求','頁面與設計','功能範圍','功能細節','技術與上線','預算與合作','預覽需求書'];
const subtitles=[
'選擇最接近你的網站類型，留下基本資訊。還不確定也可以先填寫。',
'告訴我們網站內容、風格及素材現況；不需要預先懂網站設計。',
'逐項決定本期是否需要。推薦項目僅供參考，不會自動納入報價。',
'先選你希望顧客或店家能做到什麼。看不懂的進階設定可以先跳過，我們會協助確認。',
'告訴我們你目前有沒有網站，以及希望網站如何上線。不需要懂程式或伺服器。',
'說明預算、期望時程、交付與後續維護方式。',
'檢查系統依你所填內容整理的需求單。你可以下載、列印或繼續修改。'
];
const fresh=()=>({version:2,id:'NC-'+new Date().toISOString().slice(0,10).replaceAll('-','')+'-'+Math.random().toString(36).slice(2,8).toUpperCase(),createdAt:new Date().toISOString(),type:'',step:0,maxStep:0,answers:{},scope:{},details:{},deferredChecks:{},revision:0,revisionHistory:[],lastFingerprint:''});
let state=fresh(), storageOk=true;
try{const raw=localStorage.getItem(KEY);if(raw){const s=JSON.parse(raw);if(s.version===2 && s.answers && s.scope && s.details && typeof s.id==='string'){state={...fresh(),...s,step:Math.max(0,Math.min(6,Number(s.step)||0)),maxStep:Math.max(0,Math.min(6,Number(s.maxStep)||0))};}}}catch{storageOk=false;}
const initial=new URLSearchParams(location.search).get('type');
if(!state.type && D.types.some(x=>x.id===initial))state.type=initial;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const typeName=()=>D.types.find(t=>t.id===state.type)?.label||'待確認';
const statusName=v=>D.statuses.find(x=>x[0]===v)?.[1]||'尚未選擇';
const filled=v=>Array.isArray(v)?v.length>0:v!==undefined&&v!==null&&String(v).trim()!=='';
const display=v=>Array.isArray(v)?v.join('、'):String(v??'').trim();
const plain=v=>D.plainOptions?.[v]||v;
const answerText=(q,v)=>['multi','radio'].includes(q.type)?(Array.isArray(v)?v.map(plain).join('、'):plain(v)):display(v);
const plainReminder=v=>plain(v).replaceAll('金流事件自動觸發','線上付款服務回報結果後自動通知').replaceAll('物流事件自動觸發','物流服務回報進度後自動通知').replaceAll('人工核帳','店家確認收到款項').replaceAll('外部平台自行通知','由既有付款／商城／物流平台通知').replaceAll('付款通知來源','付款結果由誰通知').replaceAll('出貨通知來源','出貨進度由誰通知').replaceAll('自動同步金流','讓付款服務自動更新結果').replaceAll('資料隔離','限制各分店可查看的資料');
const makeId=(scope,id)=>scope+'-'+id;
function save(){
  try{if(state.deferredChecks){const ids=new Set(C.checks(state).map(c=>c.id));for(const id of Object.keys(state.deferredChecks))if(!ids.has(id))delete state.deferredChecks[id];}localStorage.setItem(KEY,JSON.stringify(state));storageOk=true;$('draftStatus').textContent='草稿已儲存在此裝置';}
  catch{storageOk=false;$('draftStatus').textContent='本裝置無法儲存草稿，離開前請下載';}
}
let advancedOpen=new Set();
let lastResolution=null, resolutionMessage='', expandedModules=null, guidance=null, helpButton=null, helpBubble=null, helpPinned=false;
function help(label,desc){return desc?'<button type="button" class="req-help" data-help="'+esc(desc)+'" aria-label="'+esc(label+'：'+desc)+'" aria-expanded="false">?</button>':'';}
function hideHelp(){if(helpButton){helpButton.setAttribute('aria-expanded','false');helpButton.removeAttribute('aria-describedby');}if(helpBubble)helpBubble.hidden=true;helpButton=null;helpPinned=false;}
function showHelp(btn,pinned=false){
 if(!btn||!document.body)return;
 if(!helpBubble){helpBubble=document.createElement('div');helpBubble.className='req-tooltip';helpBubble.id='req-tooltip';helpBubble.setAttribute('role','tooltip');document.body.append(helpBubble);}
 if(helpButton&&helpButton!==btn)hideHelp();
 helpButton=btn;helpPinned=pinned;helpBubble.textContent=btn.dataset.help;helpBubble.hidden=false;btn.setAttribute('aria-expanded','true');btn.setAttribute('aria-describedby','req-tooltip');
 const r=btn.getBoundingClientRect(), b=helpBubble.getBoundingClientRect();
 helpBubble.style.left=Math.max(12,Math.min(r.left+(r.width-b.width)/2,window.innerWidth-b.width-12))+'px';
 helpBubble.style.top=Math.max(8,r.bottom+b.height+10<=window.innerHeight?r.bottom+8:r.top-b.height-8)+'px';
}
if(document.addEventListener){
 document.addEventListener('pointerover',e=>{const b=e.target.closest?.('.req-help');if(b&&e.pointerType==='mouse'&&!helpPinned)showHelp(b);});
 document.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&!helpPinned&&helpButton===e.target.closest?.('.req-help')&&!helpButton?.contains(e.relatedTarget))hideHelp();});
 document.addEventListener('focusin',e=>{const b=e.target.closest?.('.req-help');if(b&&b.matches(':focus-visible'))showHelp(b);else if(helpButton&&!helpPinned)hideHelp();});
 document.addEventListener('focusout',e=>{if(!helpPinned&&helpButton===e.target)hideHelp();});
 document.addEventListener('click',e=>{const b=e.target.closest?.('.req-help');if(b){e.preventDefault();if(helpButton===b&&helpPinned)hideHelp();else showHelp(b,true);}else if(!e.target.closest?.('.req-tooltip'))hideHelp();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hideHelp();});
 window.addEventListener('resize',hideHelp);window.addEventListener('scroll',hideHelp,{passive:true});
}
function guideMarkup(target){
 if(!guidance||guidance.target!==target||guidance.step!==state.step)return '';
 const c=guidance.check;
 return '<div class="field-guidance" role="status"><strong>請確認這個欄位：'+esc(guidance.label)+'</strong><p>'+esc(plainReminder(c.why))+'</p><p>'+esc(plainReminder(c.suggest))+'</p><p class="guide-status" id="guideStatus">'+((guidance.pending?C.pending(D,state).some(x=>x.id===c.id):C.checks(state).some(x=>x.id===c.id))?'修改後，系統會重新檢查需求關聯。':'此項目前已填寫或已解除提醒，請再確認是否符合實際需求。')+'</p><button type="button" class="button secondary small" data-return-guidance>返回'+(guidance.returnStep===6?'需求書預覽':'原本步驟')+'</button></div>';
}
function guidedClass(target){return guidance&&guidance.target===target&&guidance.step===state.step?' guided-field':'';}
function targetAttrs(target){return ' data-field-target="'+esc(target)+'"';}
function updateGuide(){if(guidance&&document.querySelector){const el=document.querySelector('#guideStatus');if(el)el.textContent=(guidance.pending?C.pending(D,state).some(x=>x.id===guidance.check.id):C.checks(state).some(x=>x.id===guidance.check.id))?'修改後，系統會重新檢查需求關聯。':'此項目前已填寫或已解除提醒，請再確認是否符合實際需求。';}}
function field(q, data, prefix='main'){
 const target=prefix+':'+q.id,id=makeId(prefix,q.id),v=data[q.id], attrs='data-field="'+esc(q.id)+'" data-prefix="'+esc(prefix)+'"';
 const hint=(q.help?'<small>'+esc(q.help)+'</small>':'')+(q.type==='multi'&&q.structured?'<small>可複選；選擇尚未決定／希望開發方建議／不適用時，會清除同題其他選擇。</small>':'');
 let input='';
 if(q.type==='multi'||q.type==='radio'){
  const isMulti=q.type==='multi';
  input='<div class="choice-chips" role="group" aria-label="'+esc(q.label)+'">'+q.options.map((o,i)=>{
    const checked=isMulti?Array.isArray(v)&&v.includes(o):v===o;
    return (H.options[o]?'<span class="choice-help-item">':'')+'<label class="choice-chip"><input type="'+(isMulti?'checkbox':'radio')+'" name="'+esc(id)+'" value="'+esc(o)+'" '+attrs+(checked?' checked':'')+'> '+esc(plain(o))+'</label>'+(H.options[o]?help(plain(o),H.options[o])+'</span>':'');
  }).join('')+'</div>';
 }else if(q.type==='textarea') input='<textarea id="'+esc(id)+'" '+attrs+' placeholder="'+esc(q.placeholder||'可留空，待討論')+'">'+esc(v||'')+'</textarea>';
 else input='<input id="'+esc(id)+'" '+attrs+' type="'+esc(q.type)+'" '+(q.type==='number'?'min="0" step="1" ':'')+'value="'+esc(v??'')+'" placeholder="'+esc(q.placeholder||'')+'">';
 if(q.note){
  const label=esc(q.label),isOpen=filled(v)?' open':'';
  return '<details class="field full optional-note'+guidedClass(target)+'"'+targetAttrs(target)+isOpen+'><summary>'+label+(filled(v)?' <span class="small-note">已有補充內容</span>':'')+'</summary>'+guideMarkup(target)+'<label class="sr-only" for="'+esc(id)+'">'+label+'</label>'+input+hint+'</details>';
 }
 if(prefix==='main'&&q.id==='pages')input+=layoutUI();
 const full=['multi','radio','textarea'].includes(q.type);
 return '<div class="field '+(full?'full':'')+guidedClass(target)+'"'+targetAttrs(target)+'>'+guideMarkup(target)+'<div class="field-heading"><label '+(['multi','radio'].includes(q.type)?'':'for="'+esc(id)+'"')+'>'+esc(q.label)+'</label>'+help(q.label,H.fields[q.id])+'</div>'+hint+input+'</div>';
}
function fields(qs,data,prefix='main'){
 const applicable=qs.filter(q=>C.visible(q,data,prefix,state)),basic=applicable.filter(q=>!q.expert),advanced=applicable.filter(q=>q.expert),key=state.step+':'+prefix;
 const grid=list=>'<div class="field-grid">'+list.map(q=>field(q,data,prefix)).join('')+'</div>';
 return grid(basic)+(advanced.length?'<details class="advanced-fields" data-advanced-group="'+esc(key)+'"'+(advancedOpen.has(key)||advanced.some(q=>guidance?.target===prefix+':'+q.id)?' open':'')+'><summary>進階設定（不確定可以跳過）</summary><p>以下是較細的設定，沒有特別要求可以交給我們規劃；未確認的會列為待討論，不影響完成需求書。</p>'+grid(advanced)+'</details>':'');
}
function typeCards(){return '<div class="field full'+guidedClass('type')+'"'+targetAttrs('type')+'>'+guideMarkup('type')+'<div class="field-label">網站類型（必選）</div><div class="choice-grid">'+D.types.map(t=>'<label class="choice-card"><input type="radio" name="project-type" data-type-choice value="'+esc(t.id)+'"'+(state.type===t.id?' checked':'')+'><span><b>'+esc(t.label)+'</b><small>'+esc(t.desc)+'</small></span></label>').join('')+'</div></div>';}
const activeModules=()=>D.modules.filter(m=>state.scope[m.id]==='need'||state.scope[m.id]==='unsure');
const scopeModules=()=>[...D.modules].sort((a,b)=>Number(b.for.includes(state.type))-Number(a.for.includes(state.type)));
function scopeUI(){
 return '<div class="hint">建議依實際營運需要選擇。未選擇的項目會保留「尚未選擇」，不等於已排除。</div><div class="scope-list">'+scopeModules().map(m=>{
 const value=state.scope[m.id]||'';
 const target='scope:'+m.id;return '<div class="scope-card'+guidedClass(target)+'"'+targetAttrs(target)+'>'+guideMarkup(target)+'<div><h3>'+esc(m.name)+help(m.name,H.modules[m.id])+(m.for.includes(state.type)?' <span class="small-note">（建議確認）</span>':'')+'</h3><p>'+esc(m.desc)+'</p></div><select aria-label="'+esc(m.name)+'範圍" data-scope="'+m.id+'" data-status="'+esc(value)+'">'+D.statuses.map(([k,l])=>'<option value="'+esc(k)+'"'+(value===k?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select></div>';
 }).join('')+'</div>';
}
function recommendationUI(){const rows=C.recommendations(state);return rows.length?'<aside class="hint">'+rows.map(r=>'<strong>'+esc(r.label)+'</strong><p>'+esc(r.description)+'</p>').join('')+'</aside>':'';}
function detailsUI(){
 const mods=activeModules();if(!mods.length)return '<div class="hint">目前沒有本期需要或待討論的功能模組。你可以返回上一步選取功能，也可以先繼續填寫技術與合作資訊。</div>';
 if(!expandedModules)expandedModules=new Set([mods.find(m=>state.scope[m.id]==='need')?.id||mods[0].id]);
 if(guidance?.step===3)expandedModules.add(guidance.target.split(':')[0]);
 const pending=C.pending(D,state);
 return '<p class="small-note">按功能名稱展開填寫；完成後可收合，再選下一個功能。尚未決定的內容可留待訪談。</p>'+mods.map(m=>'<details class="detail-panel module-panel" data-module-panel="'+esc(m.id)+'"'+(expandedModules.has(m.id)?' open':'')+'><summary><span>'+esc(m.name)+'</span><small>'+esc(statusName(state.scope[m.id]))+' · '+pending.filter(p=>p.id.startsWith(m.id+':')).length+' 項待確認</small></summary><div class="module-fields">'+fields(m.questions,state.details[m.id]||{},m.id)+'</div></details>').join('');
}
function tableRows(qs,data,prefix='main'){return qs.filter(q=>C.visible(q,data,prefix,state)&&(!q.note||filled(data[q.id]))&&(!q.legacyKey||filled(data[q.id])||!filled(data[q.legacyKey]))).map(q=>{const pending=C.pending(D,state).some(x=>x.id===prefix+':'+q.id);return [q.label,filled(data[q.id])?answerText(q,data[q.id]):pending?'待確認':'未提供（選填）',pending];});}
const spanRange=r=>r.min===r.max?String(r.min):r.min+'–'+r.max;
function layoutUI(){
 const e=C.layoutEstimate(state),f=e.front,ad=e.admin;
 const empty=f.max===0;
 const groups=e.groups.map(g=>'<div class="layout-range-row"><div><strong>'+esc(g.label)+'</strong><small>'+esc(g.description)+'</small></div><span>'+esc(spanRange(g))+' 種</span></div>').join('');
 return '<section class="layout-estimate" aria-label="即時建議版型"><div class="layout-estimate-top"><div><span class="layout-estimate-label">目前建議前台版型</span><div class="layout-estimate-number" role="status" aria-live="polite">'+(empty?'待選擇':esc(spanRange(f))+' <small>種</small>')+'</div></div><p>'+(empty?'先勾選網站會有的內容。':(state.answers.screenReview==='以獨立頁面呈現為主'?'依獨立頁面偏好估算介紹內容；功能操作仍可共用畫面。':'能放同一頁的內容採合併估算；若分成不同頁面，數量可能增加。'))+'</p></div>'
 +(ad.max?'<div class="layout-admin"><span>店家管理後台（另計）</span><strong>'+esc(spanRange(ad))+' 種</strong></div>':'')
 +(e.unresolved?'<p class="layout-unresolved">待討論及特殊功能未列入區間，確認後可能增加。</p>':'')
 +(!empty||ad.max?'<details class="layout-breakdown"><summary>查看區間怎麼算</summary>'+groups+(ad.max?'<div class="layout-range-row"><div><strong>店家管理後台</strong><small>'+esc(ad.labels.join('、'))+'；共用管理版型或分開設計，工作量另外確認。</small></div><span>'+esc(spanRange(ad))+' 種</span></div>':'')+'</details>':'')
 +'<p class="layout-note">依目前勾選內容與本期功能估算，後續選擇功能還會更新。同一種版型可用在多個商品或文章；不是正式報價。</p></section>';
}
function rangeRows(){
 const e=C.layoutEstimate(state);
 const rows=[['建議前台版型',e.front.max?spanRange(e.front)+' 種（初步估算）':'待選擇'],['店家管理後台',e.admin.max?spanRange(e.admin)+' 種（另行估算，不含於前台）':'未納入建議版型']];
 for(const g of e.groups)rows.push([g.label,spanRange(g)+' 種；'+g.description]);
 if(e.admin.max)rows.push(['管理工具',e.admin.labels.join('、')+'；共用或分開設計待確認']);
 if(e.unresolved)rows.push(['待討論範圍','待確認或特殊功能未納入區間，確認後可能增加。']);
 rows.push(['說明','數量為初步規劃參考；共用版型與功能工時、報價分開計算，需雙方確認。']);
 return rows;
}
function reportSections(){
 const sections=[
 {title:'一、基本資料與網站目的',rows:[['網站類型',typeName(),!state.type],...tableRows(D.base,state.answers)]},
 {title:'二、頁面、設計與內容',rows:tableRows(D.design,state.answers)},
 {title:'建議版型數量與估算依據（非正式報價）',rows:rangeRows()},
 {title:'三、功能範圍初步確認',rows:D.modules.map(m=>[m.name,statusName(state.scope[m.id]),!state.scope[m.id]||state.scope[m.id]==='unsure'])}
 ];
 activeModules().forEach(m=>sections.push({title:'功能細節：'+C.moduleCode(m.id)+' '+m.name,rows:[['範圍',statusName(state.scope[m.id]),state.scope[m.id]==='unsure'],...tableRows(m.questions,state.details[m.id]||{},m.id)]}));
 sections.push({title:'四、技術、第三方服務與上線',rows:tableRows(D.technical,state.answers)},
 {title:'五、預算、時程與合作方式',rows:tableRows(D.planning,state.answers)});
 return sections;
}
const activeAnswers=(qs,source,prefix='main')=>Object.fromEntries(qs.filter(q=>C.visible(q,source,prefix,state)&&Object.hasOwn(source,q.id)).map(q=>[q.id,source[q.id]]));
const notice='本文件為客戶初步需求紀錄，非正式開發規格、報價或合約。未決定項目需經訪談與雙方確認；未勾選或待討論的功能不視為已承諾。';
function snapshotFingerprint(){const data=JSON.stringify({type:state.type,answers:state.answers,scope:state.scope,details:state.details,deferredChecks:state.deferredChecks||{}});let h=2166136261;for(let i=0;i<data.length;i++){h^=data.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16)+':'+data.length;}
function recordRevision(){const fp=snapshotFingerprint();if(state.lastFingerprint!==fp){state.revision=(Number(state.revision)||0)+1;state.lastFingerprint=fp;state.revisionHistory=Array.isArray(state.revisionHistory)?state.revisionHistory:[];state.revisionHistory.push({revision:state.revision,at:new Date().toISOString()});}}
function listStatus(k){return D.modules.filter(m=>(state.scope[m.id]||'')===k).map(m=>C.moduleCode(m.id)+' '+m.name).join('、')||'無';}
function reportModel(){
 const checks=C.checks(state), pending=C.pending(D,state);
 const sections=[{title:'專案摘要',rows:[['專案名稱',state.answers.project||'待確認'],['網站類型',typeName()],['預算意向',display(state.answers.budget||'待確認')],['希望上線日期',state.answers.date||'待確認'],['本期功能',listStatus('need')],['後續考慮',listStatus('later')],['本期不需要',listStatus('no')],['待討論／未選擇',listStatus('unsure')+'；未選擇：'+listStatus('')],['需求檢查',checks.length+' 項關聯提醒；'+pending.length+' 項待確認']]},...reportSections()];
 sections.push({title:'六、需求關聯與矛盾提醒（須人工確認）',rows:checks.length?checks.map(c=>[plainReminder(c.label),(c.deferred?'已留待開發方確認（尚未解決）\n':'尚待選擇處理方式\n')+plainReminder(c.why)+'\n建議：'+plainReminder(c.suggest),true]):[['檢查結果','尚未發現已設定規則的提醒（並非完整性保證）。']]});
 const recs=C.recommendations(state);if(recs.length)sections.push({title:'營運建議（未納入本期功能）',rows:recs.map(r=>[r.label,r.description])});
 const groups=['報價前','設計前','開發前'];
 for(const g of groups){const rows=pending.filter(p=>p.priority===g).map(p=>[p.group+'｜'+p.label,(p.owner||'共同確認')+'：'+p.reason,true]);sections.push({title:'七、待訪談事項｜'+g,rows:rows.length?rows:[['目前無此類待確認項目','以實際訪談結果為準。']]});}
 sections.push({title:'八、確認及變更紀錄',rows:[['文件狀態','客戶初步需求／尚未經雙方確認'],['目前版本','R'+(state.revision||1)],...((state.revisionHistory||[]).map(r=>['R'+r.revision,new Date(r.at).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'})])),['正式規格確認','待開發方訪談、確認範圍與驗收條件'],['變更規則','新增或調整需求先評估費用及工期；實際條件由雙方另行確認。']]});
 return {meta:'需求編號：'+state.id+' ｜ 版本 R'+(state.revision||1)+' ｜ 產生日期：'+new Date().toLocaleDateString('zh-TW',{timeZone:'Asia/Taipei'}),notice,sections};
}
/* 預覽、Word、HTML 用精簡版；JSON 與線上送出仍保存完整內容 */
const outputModel=()=>window.BLACKSHOP_BRIEF?window.BLACKSHOP_BRIEF.briefModel(reportModel()):reportModel();
function reportHTML(){
 const model=outputModel();
 return '<div class="report-cover"><div class="report-brand">black <i>shop.</i> <small>白拉克夏</small></div><h2>網站建置初步需求書</h2><p class="report-meta">'+esc(model.meta)+'</p><p>'+esc(model.notice)+'</p></div>'+
 model.sections.map(s=>'<section><h3>'+esc(s.title)+'</h3><table><tbody>'+s.rows.map(([l,v,pending])=>'<tr><th scope="row">'+esc(l)+'</th><td class="'+(pending?'pending':'')+'">'+esc(v)+'</td></tr>').join('')+'</tbody></table></section>').join('');
}
function pendingCount(){return C.pending(D,state).length;}
const quickFields={'order-payment':['commerce','checkoutMode'],'physical-shipping':['commerce','shippingChoice'],'payment-notify':['notify','paymentSource'],'ship-notify':['notify','shippingSource'],'manual-pay-admin':['commerce','paymentStatusHandling'],'auto-pay-state':['commerce','paymentStatusHandling'],'manual-ship-admin':['commerce','shippingStatusHandling'],'auto-ship-state':['commerce','shippingStatusHandling'],'pay-notify-admin':['notify','paymentSource'],'ship-notify-admin':['notify','shippingSource']};
function quickUI(c){
 const map=quickFields[c.id];if(!map)return '';
 const [module,key]=map,q=D.modules.find(m=>m.id===module)?.questions.find(x=>x.id===key);if(!q)return '';
 const current=state.details[module]?.[key],value=Array.isArray(current)?(current.length===1?current[0]:''):current||'';
 return '<div class="quick-resolution"><div class="field-heading"><label for="quick-'+esc(c.id)+'">'+esc(q.label)+'</label>'+help(q.label,'可直接修改處理方式。若需要比較各項差異，請使用下方「修改」按鈕，查看每個選項旁的說明。')+'</div><select id="quick-'+esc(c.id)+'" data-quick-check="'+esc(c.id)+'"><option value="">尚未指定（選擇處理方式）</option>'+q.options.map(o=>'<option value="'+esc(o)+'"'+(o===value?' selected':'')+'>'+esc(plain(o))+'</option>').join('')+'</select>'+(q.type==='multi'?'<small>此選單會將配送方式改為一種；若需保留多種，請使用下方「修改交付方式」。</small>':'')+'</div>';
}
function checkLinks(c){const targets=H.targets[c.id]||[];return targets.length?'<div class="check-links">'+targets.map((t,i)=>'<button type="button" class="button secondary small" data-check-id="'+esc(c.id)+'" data-check-target="'+i+'">'+esc(t[2])+' →</button>').join('')+'</div>':'<button type="button" class="button secondary small" data-go-step="'+c.step+'">查看相關步驟</button>';}
function multiResolutionUI(c,a){
 const input=a.input, current=input.path.reduce((obj,key)=>obj?.[key],state),selected=Array.isArray(current)?current:[];
 const group=c.id+'-'+a.id;
 return '<div class="resolution-multi" data-resolution-multi="'+esc(group)+'"><fieldset><legend>'+esc(plainReminder(a.desc))+'</legend><div class="choice-chips">'+input.options.map(v=>'<label class="choice-chip"><input type="checkbox" name="'+esc(group)+'" data-action-multi="'+esc(a.id)+'" value="'+esc(v)+'"'+(selected.includes(v)?' checked':'')+(input.exclusive?.includes(v)?' data-exclusive="true"':'')+'> '+esc(plain(v))+'</label>').join('')+'</div></fieldset><p class="resolution-multi-error" data-multi-error role="status"></p><button type="button" class="button small" data-resolve-check="'+esc(c.id)+'" data-resolve-action="'+esc(a.id)+'">確認所選付款方式</button></div>';
}
function resolutionUI(c,index){
 const actions=C.resolutionActions(state,c.id);
 const options=actions.map(a=>a.input?.type==='multi'?multiResolutionUI(c,a):a.input?'<div class="resolution-option resolution-input"><label for="resolve-'+esc(c.id+'-'+a.id)+'"><strong>'+esc(plainReminder(a.title))+'</strong><small>'+esc(plainReminder(a.desc))+'</small></label><div class="resolution-input-row"><input id="resolve-'+esc(c.id+'-'+a.id)+'" type="'+esc(a.input.type)+'" data-action-input="'+esc(a.id)+'" value="'+esc(state.answers[a.input.path[1]]||'')+'"><button type="button" class="button secondary small" data-resolve-check="'+esc(c.id)+'" data-resolve-action="'+esc(a.id)+'">儲存</button></div></div>':'<button type="button" class="resolution-option" data-resolve-check="'+esc(c.id)+'" data-resolve-action="'+esc(a.id)+'"><span><strong>'+esc(plainReminder(a.title))+'</strong><small>'+esc(plainReminder(a.desc))+'</small></span><span class="resolution-arrow" aria-hidden="true">→</span></button>').join('');
 return '<details class="resolution-card" data-resolution-card="'+esc(c.id)+'"'+(index===0?' open':'')+'><summary><strong>'+esc(plainReminder(c.label))+'</strong></summary><p>'+esc(plainReminder(c.why))+'</p><div class="resolution-choices"><h5>你希望怎麼處理？</h5>'+options+'<button type="button" class="resolution-option defer-option" data-defer-check="'+esc(c.id)+'"><span><strong>還沒決定，請開發方協助</strong><small>保留原需求，這一項會寫入需求書的待確認清單，不視為已解決。</small></span><span aria-hidden="true">→</span></button></div><details class="manual-check-edit"><summary>想自己修改原本的欄位</summary><p>'+esc(plainReminder(c.suggest))+'</p>'+quickUI(c)+checkLinks(c)+'</details></details>';
}
function checksUI(){
 const checks=C.checks(state),active=checks.filter(c=>!c.deferred),deferred=checks.filter(c=>c.deferred);
 const feedback=resolutionMessage?'<div class="resolution-feedback" id="resolutionFeedback" tabindex="-1" role="status">'+esc(resolutionMessage)+(lastResolution?'<button type="button" class="resolution-undo" data-undo-resolution>復原上一次修改</button>':'')+'</div>':'';
 const later=deferred.length?'<details class="deferred-checks"><summary>已留待開發方確認 '+deferred.length+' 項（尚未解決）</summary><p>這些問題仍會列入需求書，可隨時重新確認。</p>'+deferred.map(c=>'<div><strong>'+esc(plainReminder(c.label))+'</strong><button type="button" class="button secondary small" data-reopen-check="'+esc(c.id)+'">現在處理</button></div>').join('')+'</details>':'';
 if(!active.length)return feedback+'<p class="requirement-ok">'+(deferred.length?'暫無其他需要立即處理的提醒；仍有 '+deferred.length+' 項留待開發方確認。':'目前沒有觸發已設定的需求提醒。')+'</p>'+later;
 return feedback+'<div class="requirement-checks"><h3>有 '+active.length+' 個需求需要確認</h3><p>直接選擇適合的做法，系統會套用對應欄位並重新檢查。沒有確定的答案也可以留待開發方確認。</p>'+active.map(resolutionUI).join('')+'</div>'+later;
}
function pendingOverview(){const rows=C.pending(D,state),quote=rows.filter(p=>p.priority==='報價前'),groups=[['客戶確認','客戶需確認'],['開發方建議','開發方提出方案'],['共同確認','雙方確認']];return '<details class="pending-overview"><summary>報價前待確認 '+quote.length+' 項</summary><p>依預設分工整理，客戶選擇開發方建議仍需共同確認。以下不代表已承諾功能。</p>'+groups.map(([id,label])=>{const items=quote.filter(p=>(p.owner||'共同確認')===id);return '<h4>'+label+'（'+items.length+'）</h4>'+(items.length?'<ul>'+items.map(p=>'<li>'+esc(p.group+'｜'+p.label)+'<small style="display:block">'+esc(p.reason)+'</small> <button type="button" class="pending-link" data-pending-id="'+esc(p.id)+'">前往確認 →</button></li>').join('')+'</ul>':'<p>目前無</p>');}).join('')+'</details>';}
function reviewUI(){
 return '<div class="hint">本期需要：'+D.modules.filter(m=>state.scope[m.id]==='need').length+' 個模組　｜　待確認：'+pendingCount()+' 項。未決事項可於訪談時補足。</div>'+layoutUI()+recommendationUI()+checksUI()+pendingOverview()+'<div class="submit-panel" id="submitPanel"></div><div class="review-actions"><button type="button" class="button secondary" id="exportWord">下載 Word（DOCX）</button><button type="button" class="button secondary" id="printReport">列印／儲存 PDF</button><button type="button" class="button secondary" id="exportHtml">下載 HTML</button><button type="button" class="button secondary" id="exportJson">下載需求資料（JSON）</button><button type="button" class="button secondary" id="copySummary">複製摘要</button><a class="button secondary" id="emailLink">Email 聯絡</a></div><p class="export-note" id="exportStatus" role="status">可另外下載一份留存。尚未按「送出需求書」前，內容只保存在此瀏覽器。</p><div class="preview" id="report">'+reportHTML()+'</div>';
}
const summaries=()=>['網站需求：'+state.id,'專案：'+(state.answers.project||'待確認'),'類型：'+typeName(),'公司／品牌：'+(state.answers.company||'待確認'),'聯絡人：'+(state.answers.contact||'待確認'),'Email：'+(state.answers.email||'待確認'),'本期需要：'+(D.modules.filter(m=>state.scope[m.id]==='need').map(m=>m.name).join('、')||'尚未指定'),'待討論：'+(D.modules.filter(m=>state.scope[m.id]==='unsure'||!state.scope[m.id]).map(m=>m.name).join('、')||'無'),'預算：'+display(state.answers.budget||'待確認'),'上線日期：'+(state.answers.date||'待確認'),'需求細節請參考所附需求書。'].join('\n');
function download(filename,content,type){const b=new Blob([content],{type});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=filename;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);}
function reportDocument(){return '<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(state.id)+' 網站需求書</title><style>body{font-family:system-ui,"Microsoft JhengHei",sans-serif;max-width:900px;margin:30px auto;padding:20px;color:#32312f;line-height:1.6}h2{font-size:28px}h3{font-size:18px;border-bottom:2px solid #b3c1c8;padding-bottom:6px;margin-top:24px;break-after:avoid}table{border-collapse:collapse;width:100%;table-layout:fixed;font-size:14px}th,td{border-bottom:1px solid #dad6cc;padding:8px;text-align:left;vertical-align:top;overflow-wrap:anywhere;white-space:pre-wrap}th{width:33%;background:#f0ece4}.pending{color:#a46a25}p{font-size:14px}.report-cover{padding:26px 0;border-bottom:1px solid #bdb6ab}.report-brand{font:30px Georgia,serif}.report-brand small{font:13px system-ui}.report-meta{color:#666}tr{break-inside:avoid}@media print{body{margin:0;max-width:none;padding:0}}</style><body>'+reportHTML()+'</body></html>';}
function bindReview(){
 window.BLACKSHOP_SUBMIT?.mount({
  panel:$('submitPanel'),
  get:id=>display(state.answers[id]),
  set:(id,v)=>{state.answers[id]=v;save();$('report').innerHTML=reportHTML();},
  fingerprint:snapshotFingerprint,
  snapshot:()=>{recordRevision();save();return {id:state.id,revision:state.revision,type:state.type,typeLabel:typeName(),need:D.modules.filter(m=>state.scope[m.id]==='need').map(m=>m.name),summary:summaries(),report:reportModel()};}
 });
 const basename=state.id+'-R'+(state.revision||1);
 $('exportWord').onclick=()=>{try{download(basename+'-網站需求書.docx',window.BLACKSHOP_DOCX.build(outputModel()),'application/vnd.openxmlformats-officedocument.wordprocessingml.document');$('exportStatus').textContent='Word 需求書下載已開始。';}catch(err){$('exportStatus').textContent='Word 匯出失敗，請使用 HTML 或列印 PDF。';console.error(err);}};
 $('exportHtml').onclick=()=>{download(basename+'-網站需求書.html',reportDocument(),'text/html;charset=utf-8');$('exportStatus').textContent='需求書下載已開始。請將檔案附於 Email 寄出。';};
 $('printReport').onclick=()=>window.print();
 $('exportJson').onclick=()=>{const snapshot={schemaVersion:2,definitionVersion:'universal-v15.0.0',recommendations:C.recommendations(state),layoutEstimate:C.layoutEstimate(state),suggestedScreens:C.screens(state),documentRevision:state.revision,status:'initial-intake',revisionHistory:state.revisionHistory,checks:C.checks(state),pendingItems:C.pending(D,state),requestId:state.id,createdAt:state.createdAt,generatedAt:new Date().toISOString(),projectType:state.type,projectTypeLabel:typeName(),answers:activeAnswers([...D.base,...D.design,...D.technical,...D.planning],state.answers),scope:D.modules.map(m=>({id:m.id,label:m.name,status:state.scope[m.id]||'unselected',statusLabel:statusName(state.scope[m.id]),...((state.scope[m.id]==='need'||state.scope[m.id]==='unsure')?{answers:activeAnswers(m.questions,state.details[m.id]||{},m.id)}:{})})),sections:reportModel().sections};download(basename+'-需求資料.json',JSON.stringify(snapshot,null,2),'application/json;charset=utf-8');};
 $('copySummary').onclick=async()=>{try{await navigator.clipboard.writeText(summaries());$('exportStatus').textContent='已複製摘要。請記得附上完整需求書。';}catch{$('exportStatus').textContent='剪貼簿無法使用，請下載需求書或手動複製下方內容。';}};
 $('emailLink').href='mailto:nicoliu930226@gmail.com?subject='+encodeURIComponent('網站需求 '+state.id)+'&body='+encodeURIComponent(summaries()+'\n\n（請附上已下載的完整需求書）');
}
function render(){
 hideHelp();const s=state.step;
 $('heading').innerHTML='<p class="eyebrow">STEP '+String(s+1).padStart(2,'0')+' / 07</p><h1>'+esc(names[s])+'</h1><p>'+esc(subtitles[s])+'</p>';
 $('stepNav').innerHTML=names.map((n,i)=>'<button type="button" class="step-link '+(i===s?'active':i<s?'done':'')+'" data-step="'+i+'" '+(i>state.maxStep?'disabled':'')+(i===s?' aria-current="step"':'')+'><span class="step-num">'+(i<s?'✓':i+1)+'</span>'+esc(n)+'</button>').join('');
 const percent=Math.round(s/6*100);
 $('sideProgress').style.width=percent+'%';$('mobileProgress').style.width=percent+'%';
 $('sideProgressText').textContent='目前第 '+(s+1)+' 步，共 7 步';$('mobileProgressText').textContent='第 '+(s+1)+'／7 步　'+names[s];
 let content='';
 if(s===0)content=typeCards()+'<h2 class="subheading">專案與聯絡資料</h2>'+fields(D.base,state.answers)+'<p class="small-note">請勿填寫密碼、金流金鑰或其他敏感憑證。聯絡資訊可先留空。</p>';
 if(s===1)content=fields(D.design,state.answers)+(state.maxStep>=2?'<div id="liveChecks">'+checksUI()+'</div>':'');
 if(s===2)content='<div id="layoutLive">'+layoutUI()+'</div>'+scopeUI()+'<div id="liveChecks">'+checksUI()+'</div>';
 if(s===3)content='<div id="layoutLive">'+layoutUI()+'</div>'+detailsUI()+recommendationUI()+'<div id="liveChecks">'+checksUI()+'</div>';
 if(s===4)content=fields(D.technical,state.answers);
 if(s===5)content=fields(D.planning,state.answers);
 if(s===6){recordRevision();content=reviewUI();}
 $('stepContent').innerHTML=content;
 $('prev').disabled=s===0;$('next').textContent=s===5?'生成需求書 →':'下一步 →';$('next').hidden=s===6;$('error').textContent='';
 $('mobileClear').hidden=s!==0;
 if(s===6)bindReview();
 $('stepNav').querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>go(Number(b.dataset.step)));
 save();
}
function valid(){
 if(state.step===0&&!state.type){$('error').textContent='請選擇網站類型，若不確定可選「還不確定」。';return false;}
 const bad=[...$('wizardForm').querySelectorAll('input')].find(el=>el.value&&el.validity&&!el.validity.valid);
 if(bad){bad.focus();$('error').textContent='請檢查欄位格式（例如 Email、網址或非負整數）。';return false;}
 return true;
}
function go(s,keepGuide=false){if(s>state.step&&!valid())return;resolutionMessage='';lastResolution=null;if(!keepGuide)guidance=null;state.step=Math.max(0,Math.min(6,s));state.maxStep=Math.max(state.maxStep,state.step);render();window.scrollTo({top:0,behavior:'instant'});}
$('wizardForm').addEventListener('submit',e=>{e.preventDefault();if(state.step<6)go(state.step+1);});
$('prev').onclick=()=>go(state.step-1);
function refreshChecks(){for(const el of $('stepContent').querySelectorAll('[data-module-panel]')){const m=el.dataset.modulePanel,p=C.pending(D,state).filter(x=>x.id.startsWith(m+':')).length;const counter=el.querySelector('summary small');if(counter)counter.textContent=statusName(state.scope[m])+' · '+p+' 項待確認';}const layout=$('layoutLive');if(layout)layout.innerHTML=layoutUI();const live=$('liveChecks');if(live)live.innerHTML=checksUI();updateGuide();}
function change(e){const el=e.target;
 if(el.matches('[data-action-multi]')){
  const group=el.closest('[data-resolution-multi]');if(!group)return;
  if(el.checked){for(const other of group.querySelectorAll('[data-action-multi]')){if(other!==el&&(el.dataset.exclusive==='true'||other.dataset.exclusive==='true'))other.checked=false;}}
  const error=group.querySelector('[data-multi-error]');if(error)error.textContent='';return;
 }
 if(el.matches('[data-action-input]'))return;
 if(el.matches('[data-field]')||el.matches('[data-scope]')||el.matches('[data-type-choice]')||el.matches('[data-quick-check]')){resolutionMessage='';lastResolution=null;}
 if(el.matches('[data-quick-check]')){
  const map=quickFields[el.dataset.quickCheck];if(!map||!el.value)return;
  const [module,key]=map,q=D.modules.find(m=>m.id===module)?.questions.find(x=>x.id===key);
  if(!q||!q.options.includes(el.value))return;
  const store=state.details[module]||(state.details[module]={});store[key]=q.type==='multi'?[el.value]:el.value;
  save();render();return;
 }

 if(el.matches('[data-type-choice]')){state.type=el.value;save();updateGuide();return;}
 if(el.matches('[data-scope]')){state.scope[el.dataset.scope]=el.value;el.dataset.status=el.value;save();refreshChecks();return;}
 if(!el.matches('[data-field]'))return;
 const prefix=el.dataset.prefix,id=el.dataset.field;const store=prefix==='main'?state.answers:(state.details[prefix]||(state.details[prefix]={}));
 if(el.type==='checkbox'){
  const selected=new Set(Array.isArray(store[id])?store[id]:[]);
  const qs=prefix==='main'?[...D.base,...D.design,...D.technical,...D.planning]:D.modules.find(m=>m.id===prefix)?.questions||[];
  const q=qs.find(q=>q.id===id);
  if(el.checked){if(q?.exclusive?.includes(el.value))selected.clear();else for(const x of q?.exclusive||[])selected.delete(x);selected.add(el.value);}
  else selected.delete(el.value);
  store[id]=[...selected];
  if(prefix==='main'&&id==='pages'&&el.value==='會員中心'&&el.checked&&state.answers.memberPresentation!=='使用既有會員平台（需確認整合方式）')state.answers.memberPresentation='獨立會員中心頁';
 }
 else if(el.type==='radio'){if(el.checked){store[id]=el.value;if(prefix==='main'&&id==='memberPresentation'){const pages=new Set(Array.isArray(state.answers.pages)?state.answers.pages:[]);if(el.value==='獨立會員中心頁')pages.add('會員中心');else if(el.value==='放在其他頁面的區塊或彈窗')pages.delete('會員中心');state.answers.pages=[...pages];}}}
 else store[id]=el.value;
 save();
 if(['checkbox','radio'].includes(el.type)){const value=el.value;const key=el.name;render();Array.from($('stepContent').querySelectorAll('input')).find(x=>x.name===key&&x.value===value)?.focus({preventScroll:true});}else refreshChecks();
}
function goCheck(id,index){
 const c=C.checks(state).find(x=>x.id===id),t=H.targets[id]?.[index];if(!c||!t)return;
 const [step,target,label]=t;if(step>state.step&&!valid())return;
 guidance={check:c,step,target,label,returnStep:state.step};go(step,true);
 const container=$('stepContent');const field=container.querySelector?.('[data-field-target="'+target+'"]');
 if(field){field.scrollIntoView({block:'center',behavior:window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});field.querySelector('input,select,textarea')?.focus({preventScroll:true});}
 else if(container.querySelector){const alt=H.targets[id].find(x=>x[1].startsWith('scope:'));if(alt&&alt[1]!==target){guidance.target=alt[1];guidance.step=alt[0];guidance.label=alt[2];go(alt[0],true);const f=container.querySelector('[data-field-target="'+alt[1]+'"]');f?.scrollIntoView({block:'center'});f?.querySelector('select')?.focus({preventScroll:true});}else{const original=guidance.returnStep;go(original);$('error').textContent='此欄位目前不適用，請嘗試另一個確認選項。';}}
}
function goPending(id){
 const p=C.pending(D,state).find(x=>x.id===id);if(!p)return;
 guidance={pending:true,check:{id:p.id,why:p.reason,suggest:'可依實際狀況選擇，或請開發方提出方案；未確認內容仍會列入需求書。'},step:p.step,target:id,label:p.label,returnStep:state.step};
 go(p.step,true);const f=$('stepContent').querySelector?.('[data-field-target="'+id+'"]');f?.scrollIntoView({block:'center'});f?.querySelector('input,select,textarea')?.focus({preventScroll:true});
}
function showResolution(message){resolutionMessage=message;render();const f=document.getElementById('resolutionFeedback');f?.focus?.({preventScroll:true});f?.scrollIntoView?.({block:'nearest'});}
function resolveCheck(button){
 const id=button.dataset.resolveCheck,choice=button.dataset.resolveAction;
 const a=C.resolutionActions(state,id).find(x=>x.id===choice);if(!a)return;
 let value;
 if(a.input?.type==='multi'){
  const group=button.closest('[data-resolution-multi]');
  if(!group)return;
  value=Array.from(group.querySelectorAll('[data-action-multi]:checked'),x=>x.value);
  if(!value.length){const error=group.querySelector('[data-multi-error]');if(error)error.textContent='請至少選擇一種付款方式，或選擇留待開發方確認。';return;}
 }else if(a.input){
  const field=button.closest('[data-resolution-card]')?.querySelector('[data-action-input="'+choice+'"]');
  if(!field||!field.value||field.checkValidity?.()===false){field?.reportValidity?.();field?.focus?.();$('error').textContent='請先填寫有效的資料再儲存。';return;}
  value=field.value;
 }
 const result=C.applyResolution(state,id,choice,value);
 if(!result){$('error').textContent='無法套用，請檢查填寫內容。';return;}
 lastResolution={kind:'action',undo:result.undo};
 const remains=C.checks(state).some(c=>c.id===id);
 showResolution('已套用：'+plainReminder(result.title)+(a.input?.type==='multi'?'（'+value.map(plain).join('、')+'）':'')+'。'+(remains?'這項仍須確認，請查看更新後的提醒。':'這項提醒已解除。'));
}
function deferCheck(id){
 if(!C.checks(state).some(c=>c.id===id))return;
 state.deferredChecks=state.deferredChecks||{};
 state.deferredChecks[id]=true;lastResolution={kind:'defer',id};
 showResolution('已留待開發方確認，原有需求不變，這項仍會列入需求書。');
}
function undoLast(){
 if(!lastResolution)return;
 if(lastResolution.kind==='action')C.undoResolution(state,lastResolution.undo);
 else if(lastResolution.kind==='defer')delete state.deferredChecks[lastResolution.id];
 lastResolution=null;showResolution('已復原上一次修改。');
}
$('stepContent').addEventListener('click',e=>{
 const r=e.target.closest('[data-resolve-check]');if(r){resolveCheck(r);return;}
 const d=e.target.closest('[data-defer-check]');if(d){deferCheck(d.dataset.deferCheck);return;}
 const o=e.target.closest('[data-reopen-check]');if(o){if(state.deferredChecks)delete state.deferredChecks[o.dataset.reopenCheck];lastResolution=null;showResolution('已重新開啟這項提醒。');return;}
 if(e.target.closest('[data-undo-resolution]')){undoLast();return;}

 const p=e.target.closest('[data-pending-id]');if(p){goPending(p.dataset.pendingId);return;}
 const b=e.target.closest('[data-check-id]');if(b){goCheck(b.dataset.checkId,Number(b.dataset.checkTarget));return;}
 if(e.target.closest('[data-return-guidance]')&&guidance){go(guidance.returnStep);return;}
 const step=e.target.closest('[data-go-step]');if(step)go(Number(step.dataset.goStep));
});
$('stepContent').addEventListener('toggle',e=>{const el=e.target;if(el.matches?.('[data-advanced-group]')&&el.isConnected!==false){if(el.open)advancedOpen.add(el.dataset.advancedGroup);else advancedOpen.delete(el.dataset.advancedGroup);}if(el.matches?.('[data-module-panel]')&&expandedModules&&el.isConnected!==false){if(el.open)expandedModules.add(el.dataset.modulePanel);else expandedModules.delete(el.dataset.modulePanel);}},true);
$('stepContent').addEventListener('input',e=>{if(!['checkbox','radio','select-one'].includes(e.target.type))change(e);});
$('stepContent').addEventListener('change',change);
function reset(){if(!confirm('確定要清除目前需求草稿？已下載的檔案不受影響。'))return;try{localStorage.removeItem(KEY)}catch{}guidance=null;expandedModules=null;advancedOpen.clear();lastResolution=null;resolutionMessage='';state=fresh();render();window.scrollTo(0,0);}
$('clearDraft').onclick=reset;$('mobileClear').onclick=reset;
render();
})();
