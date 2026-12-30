/* 需求書精簡版：把完整需求書整理成「先看重點，再看細節」。
   純函式，不讀寫資料庫；輸入是 requirement-form.js 的 reportModel()，完整內容仍保存在原始資料裡。
   只會拿掉：沒有回答的題目、重複出現的內容、固定說明文字、修改時間清單。客戶有回答的內容一定留著。 */
(function (root) {
'use strict';
const BASE = '一、', SCOPE = '三、', PENDING = '七、', ALERT = '六、', LOG = '八、', LAYOUT = '建議版型', SUMMARY = '專案摘要';
const NAMES = [['一、', '網站目的'], ['二、', '頁面與設計'], ['四、', '網址、主機與安全'], ['五、', '時程與合作方式'], ['營運建議', '可以考慮的建議']];
const SKIP_VALUE = /^(未提供（選填）|待確認|)$/;
const VAGUE = /不確定|待確認|待討論|希望協議|另行討論/;   // 這類回答等於還沒決定，只在待談事項出現一次
const clean = s => String(s ?? '').replace(/（選填[^）]*）/g, '').trim();
const rowsOf = (m, prefix) => m.sections.filter(s => s.title.startsWith(prefix)).flatMap(s => s.rows);
const pick = (rows, label) => { const r = rows.find(x => clean(x[0]).startsWith(label)); return r && !SKIP_VALUE.test(String(r[1]).trim()) ? String(r[1]).trim() : ''; };

function brief(model) {
  const all = model.sections.flatMap(s => s.rows), scope = rowsOf(model, SCOPE);
  const byStatus = re => scope.filter(r => re.test(r[1])).map(r => r[0]);
  const facts = [
    ['專案', pick(all, '專案名稱')], ['網站類型', pick(all, '網站類型')], ['預算', pick(all, '預算意向') || pick(all, '網站開發預算')],
    ['希望上線', pick(all, '希望上線日期')], ['上線原因', pick(all, '為什麼需要指定上線日期')], ['最想先做到', pick(all, '希望網站上線後先做到什麼')]
  ].filter(r => r[1]);

  // 待談事項：分成要客戶回答的，和由我們提方案的
  const ask = [], propose = [], asked = new Set();
  model.sections.filter(s => s.title.startsWith(PENDING)).forEach(s => {
    const later = /開發前/.test(s.title) ? '開發前' : /設計前/.test(s.title) ? '設計前' : '';
    s.rows.forEach(([label, value]) => {
      const at = label.indexOf('｜'); if (at < 0) return;
      const group = label.slice(0, at), q = label.slice(at + 1);
      asked.add(group + '｜' + q); asked.add(q);
      (/^開發方建議/.test(value) ? propose : ask).push({ group, q: clean(q), when: later });
    });
  });
  const alerts = rowsOf(model, ALERT).filter(r => r[2]).map(r => [r[0], r[1]]);

  // 細節：聯絡資料、重點欄位與待談事項已在上面出現，不再重複
  const shown = /^(專案名稱|網站類型|公司／品牌名稱|聯絡人|聯絡 Email|聯絡電話|LINE ID|網站開發預算|希望上線日期|為什麼需要指定上線日期|希望網站上線後先做到什麼|範圍$)/;
  const details = [];
  model.sections.forEach(s => {
    if ([SUMMARY, SCOPE, PENDING, ALERT, LOG].some(p => s.title.startsWith(p))) return;
    const module = s.title.match(/^功能細節：(?:F-\d+\s*)?(.+)$/), group = module ? module[1] : '';
    let rows = s.rows;
    if (s.title.startsWith(LAYOUT)) rows = rows.filter(r => /^(建議前台版型|店家管理後台)$/.test(r[0]) && !/待選擇|未納入/.test(r[1]));
    rows = rows.filter(([label, value, pending]) => {
      if (SKIP_VALUE.test(String(value).trim()) || shown.test(label)) return false;
      return !(pending && VAGUE.test(value) && (group ? asked.has(group + '｜' + label) : asked.has(label)));
    }).map(r => [clean(r[0]), r[1]]);
    if (!rows.length) return;
    if (s.title.startsWith(LAYOUT)) { const d = details.find(x => x.title === '頁面與設計'); if (d) { d.rows.push(...rows); return; } }
    details.push({ title: group || (NAMES.find(n => s.title.startsWith(n[0])) || [])[1] || (s.title.startsWith(LAYOUT) ? '頁面與設計' : s.title), rows, module: !!module });
  });
  details.sort((a, b) => b.module - a.module);   // 功能細節放前面，合作與技術放後面

  const contact = [['聯絡人', pick(all, '聯絡人')], ['公司', pick(all, '公司／品牌名稱')], ['Email', pick(all, '聯絡 Email')], ['電話', pick(all, '聯絡電話')], ['LINE', pick(all, 'LINE ID')]].filter(r => r[1]);
  return { facts, contact, need: byStatus(/^本期需要/), later: byStatus(/^後續/), open: byStatus(/待討論|尚未|未選擇/), ask, propose, alerts, details };
}

/* 轉回 {meta, notice, sections}，給 Word、HTML 和列印共用 */
function briefModel(model) {
  const b = brief(model), list = a => a.join('\n'), line = x => x.q + (x.when ? '（' + x.when + '再談）' : '');
  const group = items => { const m = new Map(); items.forEach(x => m.set(x.group, [...(m.get(x.group) || []), line(x)])); return [...m].map(([k, v]) => [k, list(v)]); };
  const c = Object.fromEntries(b.contact);
  const who = [['聯絡人', [c['聯絡人'], c['公司']].filter(Boolean).join('／')], ['聯絡方式', [c.Email, c['電話'], c.LINE && 'LINE ' + c.LINE].filter(Boolean).join('、')]].filter(r => r[1]);
  const sections = [{ title: '重點', rows: [...who, ...b.facts] }];
  const scope = [['這次要做', b.need.join('、')], ['以後再說', b.later.join('、')], ['還沒決定', b.open.join('、')]].filter(r => r[1]);
  if (scope.length) sections.push({ title: '功能範圍', rows: scope });
  if (b.ask.length) sections.push({ title: '需要客戶確認', rows: group(b.ask) });
  if (b.propose.length) sections.push({ title: '由我們提出建議', rows: group(b.propose), pageBreak: true });
  if (b.alerts.length) sections.push({ title: '需求互相影響，要一起討論', rows: b.alerts });
  sections.push(...b.details.map(d => ({ title: d.title, rows: d.rows })));
  return { meta: model.meta, notice: '客戶初步需求紀錄，不是報價或合約；沒有回答的題目已省略。', sections };
}
/* 資料庫裡的完整需求書（JSON 字串）→ 只含純文字的 model；格式不對回傳 null */
function parse(text) {
  try {
    const m = JSON.parse(text);
    if (!Array.isArray(m?.sections)) return null;
    return { meta: String(m.meta ?? ''), notice: String(m.notice ?? ''), sections: m.sections.filter(s => Array.isArray(s?.rows)).map(s => ({ title: String(s.title ?? ''), rows: s.rows.filter(Array.isArray).map(x => [String(x[0] ?? ''), String(x[1] ?? ''), !!x[2]]) })) };
  } catch { return null; }
}
/* 後台畫面共用：main 是重點，details 是收合的細節。所有客戶填寫的文字都先跳脫 */
function view(model) {
  const b = brief(model), esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const ul = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`, ask = x => `<b>${esc(x.group)}</b>：${esc(x.q)}${x.when ? `（${x.when}再談）` : ''}`, names = a => a.map(esc).join('、');
  const table = rows => `<table><tbody>${rows.map(([l, v]) => `<tr><th scope="row">${esc(l)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>`;
  return {
    main: `<div class="pair"><section><h3>這次要做</h3>${b.need.length ? ul(b.need.map(esc)) : '<p class="meta">客戶還沒選功能。</p>'}${b.later.length ? `<p class="meta">以後再說：${names(b.later)}</p>` : ''}${b.open.length ? `<p class="meta">還沒決定：${names(b.open)}</p>` : ''}</section>
      <section><h3>要問客戶的事</h3>${b.ask.length ? ul(b.ask.map(ask)) : '<p class="meta">沒有。</p>'}</section></div>
      ${b.alerts.length ? `<div class="warn"><b>需求互相影響，要一起討論</b>${ul(b.alerts.map(x => esc(x[0])))}</div>` : ''}`,
    details: `${b.propose.length ? `<details><summary>由你提出建議的事（${b.propose.length}）</summary>${ul(b.propose.map(ask))}</details>` : ''}
      ${b.details.map(d => `<details><summary>${esc(d.title)}（${d.rows.length}）</summary>${table(d.rows)}</details>`).join('')}`
  };
}
const api = { brief, briefModel, parse, view };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BLACKSHOP_BRIEF = api;
})(typeof window !== 'undefined' ? window : globalThis);
