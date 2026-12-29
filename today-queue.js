/* 今天要做什麼：依案件現況排出待辦。純函式，不讀寫資料庫。
   每次都從現有案件重新計算，所以在案件裡完成的事，首頁一定跟著變。

   排序：先比急迫程度 pri（數字小的在前），同級再比「該案件的第幾件工作」，最後比緩衝天數。
   緩衝天數 = 離上線還有幾天 − 剩下的工作約需幾天；越少越急。 */
(function (root) {
'use strict';
const DAYS_PER_WEIGHT = 0.5;   // 工作項目的「權重」換算天數：權重 2 約 1 天。想調整速度改這個數字。
const REMIND_AFTER = 3;        // 報價送出超過幾天沒回覆，提醒去問客戶
const PAY_AHEAD = 7;           // 幾天內到期的款項先列出來
const TELL_REJECTED = 7;       // 客戶拒絕後，提醒幾天
const DAY = 86400000;

const ms = ts => { if (!ts) return 0; if (typeof ts.toMillis === 'function') return ts.toMillis(); const n = new Date(ts).getTime(); return isNaN(n) ? 0 : n; };
const dateStr = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const money = n => 'NT$ ' + (Number(n) || 0).toLocaleString();
const who = q => q.company || q.name || q.id;

/* YYYY-MM-DD（或 YYYY/M/D）離今天幾天；其他寫法如「越快越好」回傳 null */
function daysUntil(text, now) {
  const m = String(text ?? '').trim().match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (!m) return null;
  const t = Date.UTC(+m[1], m[2] - 1, +m[3]);
  if (new Date(t).getUTCMonth() !== m[2] - 1) return null;
  return Math.round((t - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / DAY);
}
/* 與 quote-detail.html computeProjectMetrics() 相同的有效工作判斷 */
function activeTasks(q) {
  const scopes = Object.fromEntries((q._scopes || []).map(s => [s.id, s]));
  return (q._tasks || []).filter(t => { const s = scopes[t.scopeId]; return t.active !== false && !(s && (s.active === false || s.includeInProgress === false)); })
    .sort((a, b) => (Number(a.phase) || 9) - (Number(b.phase) || 9) || (a.order || 0) - (b.order || 0));
}
function daysOf(t) {
  const w = Number(t.weight), p = Math.max(0, Math.min(100, Number(t.progress) || 0));
  return (w > 0 ? w : 2) * DAYS_PER_WEIGHT * (1 - p / 100);
}
function workload(q, now) {
  const open = activeTasks(q).filter(t => t.status !== 'completed');
  const need = Math.ceil(open.reduce((n, t) => n + daysOf(t), 0)), left = daysUntil(q.launchDate, now);
  return { open, need, left, slack: left === null ? null : left - need };
}
function pace(w) {
  if (w.left === null) return `剩 ${w.open.length} 件約 ${w.need} 天。還沒有上線日期，不能判斷急不急`;
  const head = w.left < 0 ? `已經超過上線日 ${-w.left} 天` : w.left === 0 ? '今天上線' : `還有 ${w.left} 天上線`;
  const tail = w.slack < 0 ? `來不及，少 ${-w.slack} 天` : w.slack <= 5 ? `有點趕，只多 ${w.slack} 天` : `來得及，多 ${w.slack} 天`;
  return `${head}，剩 ${w.open.length} 件約 ${w.need} 天。${tail}`;
}
function paySummary(q, now) {
  const pms = q._paymentMilestones || [], proj = q.project || {}, today = dateStr(now);
  const total = Number(proj.currentContractValue) > 0 ? Number(proj.currentContractValue) : Number(proj.contractAmount) || 0;
  const sum = a => a.reduce((n, p) => n + (Number(p.amount) || 0), 0), paid = sum(pms.filter(p => p.status === 'paid'));
  return { paid, remaining: Math.max(total - paid, 0), overdue: sum(pms.filter(p => p.status === 'pending' && p.dueDate && p.dueDate < today)), allPaid: pms.length > 0 && pms.every(p => p.status === 'paid') };
}

/* cases：quotes 文件，另帶 _tasks、_scopes、_paymentMilestones、_agreements
   inbox：requirementInbox 文件（只看 status 為 new 的）；state：settings/today */
function build(cases, inbox, state, now, workflow) {
  const items = [], waiting = [], today = dateStr(now), later = state.later || {}, pin = state.pin || {};
  const add = (pri, key, x) => items.push({ key, group: key, pri, nth: 0, slack: Infinity, urgent: pri <= 1, ...x });

  inbox.forEach(r => add(2, 'inbox:' + r.requirementId, { title: `看${r.company || r.name}的新需求`, why: '新需求，盡量當天回覆', href: 'requirement-inbox.html?id=' + encodeURIComponent(r.docId) }));

  cases.forEach(q => {
    const name = who(q), url = 'quote-detail.html?id=' + encodeURIComponent(q.id);
    // 客戶拒絕報價時，案件會自動變成取消；頭幾天仍要讓你知道
    if (q.status === 'cancelled' && q.quotationStatus === 'rejected' && now.getTime() - ms(q.quotationUpdatedAt) < TELL_REJECTED * DAY)
      add(4, q.id + ':rejected', { title: `${name}沒有接受報價`, why: '看要不要調整後再談，或就此結束。幾天後會自動消失', href: url + '#quotationSection' });
    if (q.status === 'done' || q.status === 'cancelled') return;
    const sum = paySummary(q, now);
    const wf = workflow.compute(q, { quoteId: q.id, now: now.getTime(), agreementsLoaded: true, agreements: q._agreements || [], projectLoaded: true, paymentMilestones: q._paymentMilestones || [], paymentSummary: sum });
    const n = wf.next, at = n && n.action ? (n.action.type === 'link' ? n.action.href : url + '#' + n.action.target) : url;
    const w = workload(q, now), due = w.slack === null ? Infinity : w.slack;

    if (!q.project) {
      if (wf.facts.status === 'sent' && !wf.facts.expired) {
        const days = Math.floor((now.getTime() - ms(q.quotationUpdatedAt || q.updatedAt || q.createdAt)) / DAY);
        waiting.push({ title: name, why: days < 1 ? '今天送出報價' : `報價送出 ${days} 天了`, href: url + '#quotationSection' });
        if (days > REMIND_AFTER) add(4, q.id + ':remind', { title: `問${name}報價看得如何`, why: `報價送出 ${days} 天還沒回覆`, href: url + '#quotationSection' });
      } else if (n) {
        const pri = wf.facts.status === 'accepted' ? 3 : wf.facts.status === 'rejected' ? 5 : 4;
        add(pri, q.id + ':step:' + n.stage, { title: `${name}：${n.title}`, why: pri === 3 ? '客戶已經接受報價，不要讓他等' : n.stage === 'quotation' && !wf.facts.hasQuote ? '需求看完了，可以開始報價' : n.desc, href: at, slack: due });
      }
      return;
    }

    const acc = (q.project.acceptance || {}).status || 'not_started', pms = (q._paymentMilestones || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
    // 收款：到期、快到期；第一筆還沒收且沒填日期時也要提醒，因為通常是訂金
    pms.forEach((p, i) => {
      if (p.status === 'paid') return;
      const d = daysUntil(p.dueDate, now), base = { title: `確認${name}的${p.title}`, href: url + '#sec-payment', check: { type: 'pay', caseId: q.id, id: p.id } };
      if (d === null) { if (i === 0 || acc === 'accepted') add(3, q.id + ':pay:' + p.id, { ...base, why: `${money(p.amount)}，還沒填到期日` }); return; }
      if (d <= PAY_AHEAD) add(d <= 0 ? 1 : 6, q.id + ':pay:' + p.id, { ...base, slack: d, why: `${money(p.amount)}，${d < 0 ? '逾期 ' + -d + ' 天' : d === 0 ? '今天到期' : d + ' 天後到期'}` });
    });
    if (!pms.length && acc !== 'accepted') add(4, q.id + ':plan', { title: `${name}：設定分期付款`, why: '專案已經開始，還沒有收款計畫', href: url + '#sec-payment' });

    if (acc === 'in_review') { add(3, q.id + ':accept', { title: `請${name}驗收`, why: '做完了，等客戶確認', href: url + '#sec-closing' }); return; }
    if (acc === 'accepted') {
      if (n && n.action && !sum.remaining && ((q.project.warranty || {}).status !== 'active')) add(6, q.id + ':close', { title: `${name}：${n.title}`, why: n.desc, href: at });
      return;
    }
    const tasks = activeTasks(q);
    if (!tasks.length) { add(4, q.id + ':expand', { title: `${name}：排出開發工作`, why: '專案還沒有工作項目，請把工作範圍展開成開發任務', href: url + '#sec-execution' }); return; }
    if (!w.open.length) { add(3, q.id + ':submit', { title: `${name}：送出驗收`, why: '工作都完成了，可以請客戶看成果', href: url + '#sec-closing' }); return; }
    const stuck = w.open.filter(t => t.status === 'waiting_client' || t.status === 'blocked');
    if (stuck.length) waiting.push({ title: name, why: stuck.map(t => t.name + (t.status === 'blocked' ? '（受阻）' : '')).slice(0, 2).join('、') + (stuck.length > 2 ? `等 ${stuck.length} 件` : ''), href: url + '#sec-execution' });
    w.open.filter(t => !stuck.includes(t)).forEach((t, i) => add(w.slack !== null && w.slack < 0 && !i ? 1 : 5, q.id + ':task:' + t.id, {
      group: q.id + ':work', nth: i, slack: due, title: `${name}：${t.name}`, href: url + '#sec-execution',
      why: i ? `約 ${Math.max(0.5, Math.round(daysOf(t) * 2) / 2)} 天` : pace(w), check: { type: 'task', caseId: q.id, id: t.id }, noDate: !i && w.left === null ? q.id : ''
    }));
  });

  Object.entries(state.mine || {}).forEach(([id, m]) => { if (m && !m.done) add(2.5, 'mine:' + id, { title: String(m.text || ''), why: '自己加的', slack: m.at || 0, check: { type: 'mine', id } }); });

  const hidden = items.filter(x => later[x.group] > today).length;
  const list = items.filter(x => !(later[x.group] > today)).map(x => pin[x.key] === today ? { ...x, pri: 0.5, pinned: true } : x)
    .sort((a, b) => a.pri - b.pri || a.nth - b.nth || (a.slack === b.slack ? 0 : a.slack - b.slack));
  return { list, waiting, hidden };
}

/* 上次做到：從操作紀錄、工作項目與報價的更新時間找最近一筆自己做的事 */
function lastDone(cases) {
  let best = null;
  const see = (q, at, text, hash) => { if (at && text && (!best || at > best.at)) best = { at, text, who: [q.name, q.company].filter(Boolean).join('／'), href: 'quote-detail.html?id=' + encodeURIComponent(q.id) + hash }; };
  cases.forEach(q => {
    (q.activityLogs || []).forEach(l => { if (l.createdBy !== 'client') see(q, ms(l.createdAt), l.content, ''); });
    (q._tasks || []).forEach(t => { const u = ms(t.updatedAt); if (u - ms(t.createdAt) > 2000) see(q, u, (t.status === 'completed' ? '完成' : '更新') + '「' + t.name + '」', '#sec-execution'); });
    if (q.quotationStatus === 'draft' || q.quotationStatus === 'sent') see(q, ms(q.quotationUpdatedAt), q.quotationStatus === 'sent' ? '送出報價' : '編輯報價', '#quotationSection');
  });
  return best;
}
function doneToday(cases, state, now) {
  const today = dateStr(now), is = ts => ms(ts) && dateStr(new Date(ms(ts))) === today, out = [];
  cases.forEach(q => {
    (q._tasks || []).forEach(t => { if (t.status === 'completed' && is(t.updatedAt)) out.push(who(q) + '：' + t.name); });
    (q.activityLogs || []).forEach(l => { if (l.createdBy !== 'client' && is(l.createdAt)) out.push(who(q) + '：' + l.content); });
  });
  Object.values(state.mine || {}).forEach(m => { if (m && m.done === today) out.push(m.text); });
  return out;
}
/* 同一份需求書重送多次時，只看最新版 */
function latestOnly(rows) {
  const best = new Map();
  rows.forEach(r => { const b = best.get(r.requirementId); if (!b || r.revision > b.revision || (r.revision === b.revision && ms(r.createdAt) > ms(b.createdAt))) best.set(r.requirementId, r); });
  return rows.filter(r => best.get(r.requirementId) === r);
}
const api = { build, lastDone, doneToday, latestOnly, workload, pace, daysUntil, dateStr, ms };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NicocoToday = api;
})(typeof window !== 'undefined' ? window : globalThis);
