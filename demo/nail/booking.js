/* 客人頁面 */
window.UI = (() => {
  const S = window.SHOP, D = window.Store, $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const WD = '日一二三四五六';
  const md = d => { const x = D.parse(d); return (x.getMonth() + 1) + '/' + x.getDate(); };
  const dayName = d => md(d) + '（' + WD[D.parse(d).getDay()] + '）';
  const mins = m => { const h = Math.floor(m / 60), r = m % 60; return (h ? h + ' 小時' : '') + (r ? (h ? ' ' : '') + r + ' 分' : ''); };
  const money = (n, from) => 'NT$ ' + n.toLocaleString() + (from ? ' 起' : '');
  const span = (a, m) => D.toTime(a) + '–' + D.toTime(a + m);
  const st = { service: '', addons: [], date: '', start: null };

  document.querySelectorAll('[data-shop-name]').forEach(e => { e.textContent = S.name; });
  $('tagline').textContent = S.tagline; $('address').textContent = S.address;
  [['lineLink', S.lineUrl], ['igLink', S.instagramUrl]].forEach(([id, u]) => { if (u.startsWith('https://')) { $(id).href = u; $(id).hidden = false; } });
  $('workList').innerHTML = S.works.map(w => `<li><img src="assets/${esc(w.file)}" alt="${esc(w.name)}美甲" width="1000" height="1000" loading="lazy"><span>${esc(w.name)}</span></li>`).join('');
  $('noteList').innerHTML = S.notes.map(n => `<li>${esc(n)}</li>`).join('');
  $('hours').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<div><dt>週${WD[d]}</dt><dd>${S.hours[d] ? S.hours[d].join('–') : '公休'}</dd></div>`).join('');
  const opt = (x, type, name, plus) => `<label class="opt"><input type="${type}" name="${name}" value="${x.id}" id="${name}-${x.id}"><span class="n">${esc(x.name)}</span><span class="m">${plus}${mins(x.minutes)}</span><span class="p">${plus}${money(x.price, x.from)}</span></label>`;
  $('services').innerHTML = S.services.map(x => opt(x, 'radio', 'service', '')).join('');
  $('addons').innerHTML = S.addons.map(x => opt(x, 'checkbox', 'addon', '+')).join('');

  function drawWhen() {
    if (!st.service) { $('when').innerHTML = '<p class="hint">先選服務，才知道需要多久、哪些時段排得下。</p>'; return; }
    const need = D.total(st.service, st.addons).minutes, days = [];
    for (let i = 0; i < S.daysAhead; i++) { const d = D.addDays(D.today(), i); days.push([d, D.slots(d, need), !!D.hoursOf(d)]); }
    if (st.date && !days.find(x => x[0] === st.date)?.[1].length) { st.date = ''; st.start = null; }
    if (!st.date) st.date = days.find(x => x[1].length)?.[0] || '';
    const free = days.find(x => x[0] === st.date)?.[1] || [];
    if (!free.includes(st.start)) st.start = null;
    const left = $('when').querySelector('.dates')?.scrollLeft || 0;
    $('when').innerHTML = `<div class="dates" role="group" aria-label="日期">${days.map(([d, f, open]) => `<button type="button" data-date="${d}" aria-pressed="${d === st.date}" ${f.length ? '' : 'disabled'}><span>${WD[D.parse(d).getDay()]}</span><b>${md(d)}</b><small>${f.length ? '可預約' : open ? '排不下' : '公休'}</small></button>`).join('')}</div>`
      + (free.length ? `<p class="hint">${dayName(st.date)}，這次需要 ${mins(need)}。選一個開始時間：</p><div class="times" role="group" aria-label="開始時間">${free.map(t => `<button type="button" data-time="${t}" aria-pressed="${t === st.start}">${D.toTime(t)}</button>`).join('')}</div>` : '<p class="hint">近期沒有排得下的時段，請減少加購項目，或直接聯絡店家。</p>');
    $('when').querySelector('.dates').scrollLeft = left;
  }
  function drawSum() {
    if (!st.service) { $('summary').innerHTML = '<p class="hint">選好服務後，這裡會算出總時間和價錢。</p>'; return; }
    const t = D.total(st.service, st.addons);
    $('summary').innerHTML = `<p class="big">${esc(t.service.name)}</p>${t.addons.length ? `<p>加購：${t.addons.map(a => esc(a.name)).join('、')}</p>` : ''}<dl><div><dt>時間</dt><dd>${st.start == null ? '尚未選擇' : dayName(st.date) + '<br>' + span(st.start, t.minutes)}</dd></div><div><dt>需要</dt><dd>${mins(t.minutes)}</dd></div><div class="tot"><dt>預估</dt><dd>${money(t.price, t.from)}</dd></div></dl>`;
  }
  const draw = () => { drawWhen(); drawSum(); };

  $('form').addEventListener('change', e => {
    if (e.target.name === 'service') st.service = e.target.value;
    else if (e.target.name === 'addon') st.addons = [...document.querySelectorAll('[name=addon]:checked')].map(x => x.value);
    else return;
    $('err').textContent = ''; draw();
  });
  $('form').addEventListener('input', e => { if (['name', 'phone'].includes(e.target.id)) $('err').textContent = ''; });
  $('when').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const sel = b.dataset.date ? `[data-date="${b.dataset.date}"]` : `[data-time="${b.dataset.time}"]`;
    if (b.dataset.date) { st.date = b.dataset.date; st.start = null; } else st.start = Number(b.dataset.time);
    $('err').textContent = ''; draw(); $('when').querySelector(sel)?.focus({ preventScroll: true });
  });
  $('form').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('name').value.trim(), phone = $('phone').value.replace(/[\s-]/g, '');
    const fail = (msg, el) => { $('err').textContent = msg; el?.focus(); };
    if (!st.service) return fail('請選擇服務。', $('service-' + S.services[0].id));
    if (st.start == null) return fail('請選擇開始時間。', $('when').querySelector('.times button'));
    if (!name) return fail('請填寫稱呼。', $('name'));
    if (!/^09\d{8}$/.test(phone)) return fail('手機請填 09 開頭的 10 位數字。', $('phone'));
    const row = D.add({ date: st.date, start: st.start, serviceId: st.service, addonIds: [...st.addons], name, phone: phone.replace(/(\d{4})(\d{3})(\d{3})/, '$1-$2-$3'), note: $('note').value.trim() });
    if (!row) { draw(); return fail('這個時段剛被約走了，請改選其他時間。', $('when').querySelector('.times button')); }
    const t = D.total(row.serviceId, row.addonIds);
    $('form').hidden = true; $('done').hidden = false;
    $('done').innerHTML = `<h3>預約已送出，等待店家確認</h3><p class="big">${dayName(row.date)} ${span(row.start, row.minutes)}</p><p>${esc(t.service.name)}${t.addons.map(a => '、' + esc(a.name)).join('')}，預估 ${money(row.price, row.from)}</p><div class="acts"><button type="button" class="btn" id="seeAdmin">到店家後台看這筆預約</button><button type="button" class="btn line" id="again">再約一次</button></div>`;
    $('done').focus(); $('done').scrollIntoView({ block: 'center' });
    $('seeAdmin').onclick = () => window.Admin.open(row.id);
    $('again').onclick = () => { $('form').reset(); Object.assign(st, { service: '', addons: [], date: '', start: null }); $('done').hidden = true; $('form').hidden = false; draw(); $('book').scrollIntoView(); };
  });

  /* 風格切換 */
  function setStyle(v) {
    document.documentElement.dataset.style = v;
    document.querySelectorAll('[data-set-style]').forEach(b => b.setAttribute('aria-pressed', b.dataset.setStyle === v));
    try { localStorage.setItem('nail-demo-style', v); } catch { /* 略過 */ }
  }
  document.querySelectorAll('[data-set-style]').forEach(b => b.addEventListener('click', () => setStyle(b.dataset.setStyle)));
  let saved = 'plain'; try { saved = localStorage.getItem('nail-demo-style') || saved; } catch { /* 略過 */ }
  setStyle(['plain', 'sweet', 'argyle'].includes(saved) ? saved : 'plain');
  draw();
  return { esc, md, dayName, mins, money, span, WD, draw };
})();
