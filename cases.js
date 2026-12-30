/* 案件列表：每一列只回答「走到哪、下一步是什麼」。下一步與首頁「今天」用同一套規則（today-queue.js）。 */
(() => {
'use strict';
firebase.initializeApp({
  apiKey: 'AIzaSyD7LyLGlpY-FiSnEIzfwolg0aJCfDmlHwY', authDomain: 'webproject-3914c.firebaseapp.com', projectId: 'webproject-3914c',
  storageBucket: 'webproject-3914c.firebasestorage.app', messagingSenderId: '266695680346', appId: '1:266695680346:web:022b22dfa5d12f61df9363'
});
const db = firebase.firestore(), auth = firebase.auth(), ALLOWED_EMAILS = ['nicoliu930226@gmail.com'], T = window.NicocoToday;
const $ = id => document.getElementById(id), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const FILTERS = [['all', '全部'], ['mine', '輪到我'], ['wait', '等客戶'], ['end', '已結束']];
let list = [], filter = 'all';

auth.onAuthStateChanged(user => {
  if (!user) { location.replace('admin-login.html?next=' + encodeURIComponent(location.href)); return; }
  if (!ALLOWED_EMAILS.includes(user.email)) { auth.signOut(); location.replace('admin-login.html'); return; }
  $('headerEmail').textContent = user.email;
  load();
});
$('signOut').onclick = async () => { await auth.signOut(); location.replace('admin-login.html'); };

/* 階段、分組與下一步，全部由案件現況推算，不另外存 */
function describe(q, now) {
  const acc = ((q.project || {}).acceptance || {}).status, at = (group, stage, cls, next) => ({ q, group, stage, cls, next });
  if (q.status === 'done') return at('end', '已完成', 'done', '');
  if (q.status === 'cancelled') return at('end', q.quotationStatus === 'rejected' ? '沒有接受' : '取消', 'wait', '');
  if (q._failed) return at('mine', '讀取失敗', '', '這個案件的進度讀不到，請重新整理');
  const r = T.build([q], [], {}, now, window.NicocoWorkflow), x = r.list[0], name = q.company || q.name || q.id;
  const next = x ? x.title.replace(name + '：', '') + (x.check && x.check.type === 'pay' ? '，' + x.why : '') : r.waiting.length ? '等客戶：' + r.waiting[0].why : '目前沒有要做的事';
  if (!q.project && q.quotationStatus === 'sent') return at('wait', '等客戶回覆', 'wait', r.waiting.length ? r.waiting[0].why : next);
  if (q.project) return at(acc === 'in_review' || (!x && r.waiting.length) ? 'wait' : 'mine', acc === 'in_review' ? '驗收中' : acc === 'accepted' ? '已驗收' : '製作中', acc === 'accepted' ? 'done' : 'work', next);
  return at('mine', q.quotationStatus === 'accepted' ? '準備簽約' : '準備報價', '', next);
}
async function load() {
  try {
    const cases = (await db.collection('quotes').orderBy('createdAt', 'desc').get()).docs.map(d => ({ ...d.data(), id: d.id }));
    await NicocoQuotation.reconcileAll(db, cases);   // 把客戶在報價頁的接受／拒絕同步回來
    await Promise.all(cases.filter(q => q.status !== 'done' && q.status !== 'cancelled' && (q.project || q.quotationStatus === 'accepted')).map(async q => {
      try { [q._tasks, q._scopes, q._paymentMilestones, q._agreements] = await Promise.all(['tasks', 'scopes', 'paymentMilestones', 'agreements'].map(n => db.collection('quotes').doc(q.id).collection(n).get().then(s => s.docs.map(d => ({ ...d.data(), id: d.id }))))); }
      catch (err) { console.error(err); q._failed = true; }
    }));
    const now = new Date(), order = ['mine', 'wait', 'end'];
    list = cases.map(q => describe(q, now)).sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
    $('main').innerHTML = `<h1>案件</h1><div class="bar" id="bar"><input type="text" id="find" placeholder="找姓名、公司、Email、編號" aria-label="搜尋案件"></div><div class="card list" id="list"></div>`;
    $('find').insertAdjacentHTML('beforebegin', FILTERS.map(([k, n]) => `<button type="button" class="btn" data-filter="${k}">${n} ${list.filter(x => k === 'all' || x.group === k).length}</button>`).join(''));
    $('bar').onclick = e => { const k = e.target.dataset.filter; if (k) { filter = k; draw(); } };
    $('find').oninput = draw;
    draw();
  } catch (err) { console.error(err); $('main').innerHTML = `<p class="red">讀取失敗：${esc(err.message || err)}</p><p><button type="button" class="btn" onclick="location.reload()">重新整理</button></p>`; }
  db.collection('requirementInbox').where('status', '==', 'new').get().then(s => { const n = T.latestOnly(s.docs.map(d => d.data())).length; if (n) $('navInbox').textContent = `新需求（${n}）`; }).catch(err => console.error(err));
}
function draw() {
  const key = $('find').value.trim().toLowerCase();
  document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === filter));
  const hit = list.filter(({ q, group }) => (filter === 'all' || group === filter) && (!key || [q.id, q.quoteId, q.name, q.company, q.email].join(' ').toLowerCase().includes(key)));
  $('list').innerHTML = hit.map(({ q, stage, cls, next }) => `<a href="quote-detail.html?id=${encodeURIComponent(q.id)}"><b>${esc([q.name, q.company].filter(Boolean).join('／') || q.id)}</b><span class="tag ${cls}">${stage}</span><span>${esc(next)}</span><span class="soft small">${esc(q.projectType || '')}</span></a>`).join('')
    || `<p class="empty">${list.length ? '沒有符合的案件。' : '還沒有案件。到「新需求」把需求轉成案件，就會出現在這裡。'}</p>`;
}
})();
