/* 需求書線上送出：寫入 Firestore requirementInbox，成功後再寄通知信。
   寫入成功就算送出成功；通知信失敗不影響客戶，後台仍看得到。
   欄位必須與 firestore.rules 的 validInboxCreate() 一致。 */
(() => {
'use strict';
const FB_CONFIG = {
  apiKey: 'AIzaSyD7LyLGlpY-FiSnEIzfwolg0aJCfDmlHwY',
  authDomain: 'webproject-3914c.firebaseapp.com',
  projectId: 'webproject-3914c',
  storageBucket: 'webproject-3914c.firebasestorage.app',
  messagingSenderId: '266695680346',
  appId: '1:266695680346:web:022b22dfa5d12f61df9363'
};
const EMAIL = { key: '6ErXVriFfrV0WgH1C', service: 'service_96z6415', template: 'template_hmic2ff', to: 'nicoliu930226@gmail.com' };
const SENT_KEY = 'nicoco-requirement-sent-v1', SLOW_MS = 15000, MAX_REPORT = 200000;
const FALLBACK = '請改用下方「下載 Word」，再用 Email 寄到 ' + EMAIL.to + '。你填的內容都還在。';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const cut = (s, n) => String(s ?? '').trim().slice(0, n);
const readSent = () => { try { return JSON.parse(localStorage.getItem(SENT_KEY)) || null; } catch { return null; } };
let sent = readSent(), busy = false;

function randomCode(n) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from(crypto.getRandomValues(new Uint8Array(n)), b => chars[b % chars.length]).join('');
}
function database() {
  if (!window.firebase?.firestore) throw Object.assign(new Error('sdk'), { code: 'sdk-missing' });
  if (!firebase.apps.length) firebase.initializeApp(FB_CONFIG);
  return firebase.firestore();
}
function buildRecord(s, contact) {
  return {
    requirementId: s.id, revision: s.revision, type: s.type, typeLabel: cut(s.typeLabel, 50),
    name: cut(contact.name, 100), email: cut(contact.email, 320),
    company: cut(contact.company, 200), phone: cut(contact.phone, 50), line: cut(contact.line, 100),
    project: cut(contact.project, 200), budget: cut(contact.budget, 200), launchDate: cut(contact.date, 50),
    need: s.need.slice(0, 40), summary: cut(s.summary, 5000), report: JSON.stringify(s.report), status: 'new'
  };
}
async function notify(record, docId) {
  if (!window.emailjs) throw new Error('EmailJS 未載入');
  const link = new URL('requirement-inbox.html?id=' + encodeURIComponent(docId), location.href).href;
  emailjs.init(EMAIL.key);
  await emailjs.send(EMAIL.service, EMAIL.template, {
    to_email: EMAIL.to, quote_id: record.requirementId, name: record.name, company: record.company || '—', email: record.email,
    phone: record.phone || '—', line_id: record.line || '—', budget: record.budget || '不確定', launch_date: record.launchDate || '—',
    project_type: record.typeLabel, features_list: record.need.join('\n') || '尚未指定', eval_list: '—',
    price_mid: '尚未估價', price_range: '—', duration: '—', message: [record.name + (record.company ? '／' + record.company : ''), record.typeLabel, '預算 ' + (record.budget || '不確定'), record.launchDate ? '希望 ' + record.launchDate + ' 上線' : '沒有填上線日期'].join('，') + '。\n\n打開後台看內容：' + link,
    complexity: '—', rush: '—', warranty_fee: '—', warranty_label: '—', revision_policy: '—', maintenance: '—', manual_review: '是',
    requirements_summary: '完整內容請看後台：' + link, submit_date: new Date().toLocaleDateString('zh-TW')
  });
}

function mount(ctx) {
  const panel = ctx.panel;
  if (!panel?.querySelector) return;
  const same = sent && sent.fingerprint === ctx.fingerprint();
  if (same) {
    panel.innerHTML = '<h2>需求書已送出</h2><p>編號 ' + esc(sent.id) + '。我們會寄信到 ' + esc(sent.email) + ' 與你聯絡。</p><p>如果之後修改內容，回到這一步可以再送一次。</p>';
    return;
  }
  panel.innerHTML = '<h2>' + (sent ? '內容有更新，要再送一次嗎？' : '送出需求書') + '</h2>'
    + '<p>送出後我們會看過內容，再用 Email 與你討論。這不是正式訂購，也不會產生費用。</p>'
    + '<div class="submit-fields"><label for="submitName">怎麼稱呼你<input id="submitName" autocomplete="name" maxlength="100" value="' + esc(ctx.get('contact')) + '"></label>'
    + '<label for="submitEmail">Email<input id="submitEmail" type="email" autocomplete="email" maxlength="320" value="' + esc(ctx.get('email')) + '"></label></div>'
    + '<div class="submit-extra" aria-hidden="true"><label>請留空<input id="submitExtra" tabindex="-1" autocomplete="off"></label></div>'
    + '<button type="button" class="button" id="submitRequirement">送出需求書</button><p class="submit-message" id="submitMessage" role="status"></p>';
  const $ = id => panel.querySelector('#' + id), btn = $('submitRequirement'), msg = $('submitMessage');
  const say = (text, error) => { msg.textContent = text; msg.classList.toggle('is-error', !!error); };
  if (busy) { btn.disabled = true; say('正在送出，請先不要關閉這個頁面。'); }
  [['submitName', 'contact'], ['submitEmail', 'email']].forEach(([id, key]) => $(id).addEventListener('change', e => ctx.set(key, e.target.value.trim())));

  panel.querySelector('.submit-fields').addEventListener('input', () => { if (!busy) say(''); });

  btn.addEventListener('click', async () => {
    if (busy) return;
    const name = $('submitName').value.trim(), email = $('submitEmail').value.trim();
    if (!name) { say('請填寫怎麼稱呼你。', true); $('submitName').focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { say('請填寫正確的 Email，我們才能回覆你。', true); $('submitEmail').focus(); return; }
    if ($('submitExtra').value) { say('無法送出。' + FALLBACK, true); return; }
    ctx.set('contact', name); ctx.set('email', email);
    const snap = ctx.snapshot(), fingerprint = ctx.fingerprint(), contact = { name, email };
    for (const k of ['company', 'phone', 'line', 'project', 'budget', 'date']) contact[k] = ctx.get(k);
    const record = buildRecord(snap, contact);
    if (record.report.length > MAX_REPORT) { say('內容太長，無法線上送出。' + FALLBACK, true); return; }
    // 編號含版本與隨機碼：重送不會覆蓋前一次，也不會因為編號重複而失敗
    const docId = snap.id + '-R' + snap.revision + '-' + randomCode(6);
    busy = true; btn.disabled = true; say('正在送出…');
    // 送出期間畫面可能重新產生，所以訊息一律寫到目前畫面上的元素
    const live = (text, error) => { const el = document.getElementById('submitMessage'); if (el) { el.textContent = text; el.classList.toggle('is-error', !!error); } };
    const slow = setTimeout(() => live('網路比較慢，還在送出，請先不要關閉這個頁面。'), SLOW_MS);
    try {
      const db = database();
      await db.collection('requirementInbox').doc(docId).set({ ...record, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
      sent = { id: snap.id, email, fingerprint, at: new Date().toISOString() };
      try { localStorage.setItem(SENT_KEY, JSON.stringify(sent)); } catch { /* 無法儲存時，這次開啟期間仍記得 */ }
      busy = false;
      const now = document.getElementById('submitPanel');
      if (now) { mount({ ...ctx, panel: now }); now.scrollIntoView?.({ block: 'center' }); }
      notify(record, docId).catch(err => console.error('通知信寄送失敗，需求已存入後台：', err));
    } catch (err) {
      console.error('需求書送出失敗：', err);
      busy = false;
      const b = document.getElementById('submitRequirement'); if (b) b.disabled = false;
      live('沒有送出成功，請再試一次。如果還是不行，' + FALLBACK, true);
    } finally { clearTimeout(slow); }
  });
}
window.BLACKSHOP_SUBMIT = { mount };
})();
