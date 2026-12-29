/* 首頁「今天」：讀取案件與新需求，排序交給 today-queue.js。
   自己加的事、改天、先做這件都存在 settings/today，換電腦也看得到。 */
(() => {
'use strict';
firebase.initializeApp({
  apiKey: 'AIzaSyD7LyLGlpY-FiSnEIzfwolg0aJCfDmlHwY', authDomain: 'webproject-3914c.firebaseapp.com', projectId: 'webproject-3914c',
  storageBucket: 'webproject-3914c.firebasestorage.app', messagingSenderId: '266695680346', appId: '1:266695680346:web:022b22dfa5d12f61df9363'
});
const db = firebase.firestore(), auth = firebase.auth(), ALLOWED_EMAILS = ['nicoliu930226@gmail.com'], T = window.NicocoToday;
const FV = firebase.firestore.FieldValue, stamp = () => FV.serverTimestamp(), nowTs = () => firebase.firestore.Timestamp.now();
const $ = id => document.getElementById(id), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const settings = () => db.collection('settings').doc('today'), quote = id => db.collection('quotes').doc(id);
const money = n => 'NT$ ' + (Number(n) || 0).toLocaleString();
let cases = [], inbox = [], state = {}, warn = [], busy = false, timer;

auth.onAuthStateChanged(user => {
  if (!user) { location.replace('admin-login.html?next=' + encodeURIComponent(location.href)); return; }
  if (!ALLOWED_EMAILS.includes(user.email)) { auth.signOut(); location.replace('admin-login.html'); return; }
  $('headerEmail').textContent = user.email;
  load();
});
$('signOut').onclick = async () => { await auth.signOut(); location.replace('admin-login.html'); };

const rows = s => s.docs.map(d => ({ ...d.data(), id: d.id }));
async function load() {
  warn = [];
  try {
    cases = rows(await db.collection('quotes').orderBy('createdAt', 'desc').get());
    await NicocoQuotation.reconcileAll(db, cases);   // 把客戶在報價頁的接受／拒絕同步回來
    // 只有進行中的案件需要讀細項；單一案件讀取失敗要明講，不能當成沒事
    await Promise.all(cases.filter(q => q.status !== 'done' && q.status !== 'cancelled' && (q.project || q.quotationStatus === 'accepted')).map(async q => {
      const sub = n => quote(q.id).collection(n).get().then(rows);
      try {
        [q._tasks, q._scopes, q._paymentMilestones, q._agreements] = await Promise.all(['tasks', 'scopes', 'paymentMilestones', 'agreements'].map(sub));
      } catch (err) { console.error(err); q._failed = true; warn.push((q.company || q.name || q.id) + '的進度讀取失敗，下面沒有列出這個案件'); }
    }));
    await Promise.all([
      db.collection('requirementInbox').where('status', '==', 'new').get().then(s => { inbox = T.latestOnly(s.docs.map(d => ({ ...d.data(), docId: d.id }))).sort((a, b) => T.ms(b.createdAt) - T.ms(a.createdAt)); })
        .catch(err => { console.error(err); warn.push('新需求讀取失敗'); }),
      settings().get().then(s => { state = s.exists ? s.data() : {}; }).catch(err => { console.error(err); warn.push('自己加的事讀取失敗'); })
    ]);
    draw(); prune();
  } catch (err) { console.error(err); $('main').innerHTML = `<p class="red">讀取失敗：${esc(err.message || err)}</p><p><button type="button" class="btn" onclick="location.reload()">重新整理</button></p>`; }
}
/* 清掉過期的改天、先做這件，以及以前完成的自己的事，避免越存越多 */
function prune() {
  const today = T.dateStr(new Date()), patch = {};
  const drop = (field, old) => Object.entries(state[field] || {}).forEach(([k, v]) => { if (old(v)) (patch[field] ||= {})[k] = FV.delete(); });
  drop('later', v => !(v > today)); drop('pin', v => v !== today); drop('mine', v => v?.done && v.done < today);
  if (Object.keys(patch).length) settings().set(patch, { merge: true }).catch(err => console.error('清理舊資料失敗：', err));
}
const when = at => { const d = new Date(at), t = d.toLocaleTimeString('zh-TW', { hour: 'numeric', minute: '2-digit' }); return (T.dateStr(d) === T.dateStr(new Date()) ? '今天 ' : d.toLocaleDateString('zh-TW', { month: 'numeric', day: 'numeric' }) + ' ') + t; };

function draw() {
  const now = new Date(), ok = cases.filter(q => !q._failed), q = T.build(ok, inbox, state, now, window.NicocoWorkflow), top = q.list.slice(0, 3), rest = q.list.slice(3), last = T.lastDone(ok), fin = T.doneToday(ok, state, now);
  $('navInbox').textContent = inbox.length ? `新需求（${inbox.length}）` : '新需求';
  const task = x => `<li>${x.check ? `<input type="checkbox" data-check="${esc(x.key)}" aria-label="完成：${esc(x.title)}">` : '<span class="dot" aria-hidden="true"></span>'}
    <div><b>${esc(x.title)}</b><span class="small ${x.urgent && !x.pinned ? 'red' : 'soft'}">${esc(x.why)}</span>${x.noDate ? ` <button type="button" class="link small" data-date="${esc(x.noDate)}">填上線日期</button>` : ''}</div>
    ${x.href ? `<a class="btn" href="${esc(x.href)}">開始</a>` : ''}<button type="button" class="link small soft" data-later="${esc(x.group)}" aria-label="改天：${esc(x.title)}">改天</button></li>`;
  const side = (title, list, none) => list.length ? `<section class="card"><h2>${title}</h2><ul class="rows">${list.join('')}</ul></section>` : none ? `<section class="card"><h2>${title}</h2><p class="empty">${none}</p></section>` : '';
  const line = (t, w, end) => `<li><div><b>${esc(t)}</b><span class="soft small">${esc(w)}</span></div>${end}</li>`;
  $('main').innerHTML = `<h1>${now.toLocaleDateString('zh-TW', { month: 'numeric', day: 'numeric', weekday: 'long' })}</h1>
  ${warn.length ? `<p class="red">${warn.map(esc).join('；')}。請重新整理再試。</p>` : ''}
  <div class="home"><div>
    ${last ? `<section class="card last"><div><span class="soft">上次做到</span><strong>${esc(last.who)}</strong><p>${esc(last.text)}</p><p class="soft small">${when(last.at)}</p></div><a class="btn go" href="${esc(last.href)}">繼續</a></section>` : ''}
    <section class="card"><h2>現在要做的事</h2><p class="soft">${top.length ? `最急的在最上面${rest.length ? `，後面還有 ${rest.length} 件` : ''}。` : '目前沒有要做的事。'}</p>
      <ul class="rows">${top.map(task).join('')}</ul>
      <form class="add" id="add"><input type="text" id="newTodo" maxlength="60" placeholder="加一件自己的事" aria-label="加一件自己的事"><button class="btn">加入</button></form>
      ${fin.length ? `<details><summary>今天完成了 ${fin.length} 件</summary><ul>${fin.map(t => `<li class="soft">✓ ${esc(t)}</li>`).join('')}</ul></details>` : ''}
      ${q.hidden ? `<p class="soft small" style="margin-top:12px">改天的 ${q.hidden} 件明天會再出現。<button type="button" class="link small" data-back>現在放回來</button></p>` : ''}</section></div>
  <div>${side('新需求', inbox.slice(0, 5).map(r => line(r.name + (r.company ? '／' + r.company : ''), r.typeLabel + (r.createdAt ? '，' + when(T.ms(r.createdAt)) : ''), `<a class="btn" href="requirement-inbox.html?id=${encodeURIComponent(r.docId)}">查看</a>`)), '目前沒有新的需求。')}
    ${side('接下來', [...rest.slice(0, 5).map(x => line(x.title, x.why, `<button type="button" class="btn" data-pin="${esc(x.key)}">先做這件</button>`)), ...(rest.length > 5 ? [`<li class="soft small">後面還有 ${rest.length - 5} 件，做完會自動補上。</li>`] : [])], '後面沒有排隊的事。')}
    ${side('等客戶回覆', q.waiting.map(x => line(x.title, x.why, `<a class="btn" href="${esc(x.href)}">查看</a>`)))}</div></div>
  <p class="foot"><a class="link soft" href="overview.html">看營收數字與收款追蹤</a></p>`;
  draw.items = q.list;
}
function say(text, undo) {
  $('toast').textContent = text; clearTimeout(timer);
  if (undo) { const b = Object.assign(document.createElement('button'), { type: 'button', textContent: '復原', onclick: () => { $('toast').textContent = ''; run(undo); } }); $('toast').append(b); }
  timer = setTimeout(() => { $('toast').textContent = ''; }, undo ? 8000 : 3200);
}
/* 先寫入成功，畫面才改變；失敗時畫面維持原樣並說明 */
async function run(fn, text, undo) {
  if (busy) return; busy = true;
  document.querySelectorAll('[data-check]').forEach(b => { b.disabled = true; });
  try { await fn(); busy = false; draw(); if (text) say(text, undo); }
  catch (err) { console.error(err); busy = false; draw(); say('沒有存成功，請再試一次：' + (err.message || err)); }
}
function merge(a, b) { for (const k in b) { if (b[k] && typeof b[k] === 'object') a[k] = merge({ ...(a[k] || {}) }, b[k]); else a[k] = b[k]; } return a; }
const saveState = async patch => { await settings().set(patch, { merge: true }); state = merge({ ...state }, patch); };
const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); return T.dateStr(d); };

function ask(html, onYes) {
  $('dlg').innerHTML = html; $('dlg').showModal();
  $('no').onclick = () => $('dlg').close(); $('yes').onclick = () => { if (onYes() !== false) $('dlg').close(); };
}
function complete(x) {
  const c = x.check, q = cases.find(v => v.id === c.caseId);
  if (c.type === 'mine') return run(() => saveState({ mine: { [c.id]: { done: T.dateStr(new Date()) } } }), '完成。', () => saveState({ mine: { [c.id]: { done: '' } } }));
  if (c.type === 'task') {
    const t = q._tasks.find(v => v.id === c.id), before = { status: t.status || 'not_started', progress: Number(t.progress) || 0 };
    const set = async v => { await quote(q.id).collection('tasks').doc(t.id).update({ ...v, updatedAt: stamp() }); Object.assign(t, v, { updatedAt: nowTs() }); };
    return run(() => set({ status: 'completed', progress: 100 }), '完成，案件進度也更新了。', () => set(before));
  }
  const p = q._paymentMilestones.find(v => v.id === c.id);
  ask(`<h2 id="dlgTitle">確定已經收到這筆錢？</h2><p>${esc(q.company || q.name)}的${esc(p.title)}，${money(p.amount)}</p><div class="acts"><button type="button" class="btn go" id="yes">已經收到</button><button type="button" class="btn" id="no">還沒</button></div>`, () => {
    run(async () => {   // 與案件頁 markPaymentPaid() 相同的寫入內容
      const log = { id: 'act_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7), type: 'payment', content: `付款完成：${p.title} NT$${(Number(p.amount) || 0).toLocaleString()}`, createdAt: nowTs(), createdBy: 'me' };
      const batch = db.batch();
      batch.update(quote(q.id).collection('paymentMilestones').doc(p.id), { status: 'paid', paidAt: stamp(), updatedAt: stamp() });
      batch.update(quote(q.id), { activityLogs: FV.arrayUnion(log) });
      await batch.commit();
      Object.assign(p, { status: 'paid', paidAt: nowTs() }); q.activityLogs = [...(q.activityLogs || []), log];
    }, '已記錄收款。');
  });
  $('dlg').addEventListener('close', draw, { once: true });   // 按「還沒」或 Esc 時，勾選要回到未勾
}
$('main').addEventListener('change', e => { const x = draw.items.find(v => v.key === e.target.dataset.check); if (x) complete(x); });
$('main').addEventListener('submit', e => {
  e.preventDefault(); const text = $('newTodo').value.trim(); if (!text) return;
  run(() => saveState({ mine: { ['m' + Date.now()]: { text, at: Date.now() } } })).then(() => $('newTodo')?.focus());
});
$('main').addEventListener('click', e => {
  const d = e.target.closest('button')?.dataset; if (!d) return;
  if (d.later) run(() => saveState({ later: { [d.later]: tomorrow() } }), '好，明天再提醒你。');
  if (d.pin) run(() => saveState({ pin: { [d.pin]: T.dateStr(new Date()) } }));
  if ('back' in d) run(() => saveState({ later: Object.fromEntries(Object.keys(state.later || {}).map(k => [k, ''])) }));
  if (d.date) {
    const q = cases.find(v => v.id === d.date);
    ask(`<h2 id="dlgTitle">${esc(q.company || q.name)}什麼時候上線？</h2><p class="soft">客戶原本填：${esc(q.launchDate) || '沒有填'}</p><label>上線日期<input type="date" id="launch"></label><div class="acts"><button type="button" class="btn go" id="yes">儲存</button><button type="button" class="btn" id="no">取消</button></div>`, () => {
      const v = $('launch').value; if (!v) { $('launch').focus(); return false; }
      run(async () => { await quote(q.id).update({ launchDate: v }); q.launchDate = v; }, '已更新上線日期，順序重新排過了。');
    });
  }
});
})();
