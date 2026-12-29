/* 店家後台 */
window.Admin = (() => {
  const S = window.SHOP, D = window.Store, U = window.UI, $ = id => document.getElementById(id), { esc } = U;
  let from = D.today(), day = D.today(), fresh = '';
  const opens = Object.values(S.hours).map(h => h.map(D.toMin)), H0 = Math.min(...opens.map(h => h[0])), H1 = Math.max(...opens.map(h => h[1])), PX = 1.05;
  const label = { pending: '待確認', confirmed: '已確認', cancelled: '已取消' };
  const what = b => { const t = D.total(b.serviceId, b.addonIds); return esc(t.service.name) + t.addons.map(a => '、' + esc(a.name)).join(''); };
  const week = () => Array.from({ length: 7 }, (_, i) => D.addDays(from, i));

  function draw() {
    const { bookings, blocks } = D.load(), live = bookings.filter(b => b.status !== 'cancelled'), days = week();
    const pend = live.filter(b => b.status === 'pending' && b.date >= D.today()).sort((a, b) => (a.date + D.toTime(a.start)).localeCompare(b.date + D.toTime(b.start)));
    const wk = live.filter(b => days.includes(b.date));
    $('stats').textContent = `今天 ${live.filter(b => b.date === D.today()).length} 位客人，這七天共 ${wk.length} 筆預約，${pend.length} 筆待確認`;
    $('pending').innerHTML = pend.length ? '<h2>待確認</h2><ul>' + pend.map(b => `<li class="${b.id === fresh ? 'fresh' : ''}"><div><b>${U.dayName(b.date)} ${U.span(b.start, b.minutes)}</b><span>${esc(b.name)}，${what(b)}</span></div><button type="button" class="btn" data-ok="${b.id}">確認預約</button><button type="button" class="btn line" data-open="${b.id}">查看</button></li>`).join('') + '</ul>' : '';
    $('range').textContent = U.md(days[0]) + '–' + U.md(days[6]);
    $('prev').disabled = from <= D.today();
    $('dayTabs').innerHTML = days.map(d => `<button type="button" data-day="${d}" aria-pressed="${d === day}"><span>${U.WD[D.parse(d).getDay()]}</span><b>${U.md(d)}</b></button>`).join('');
    const top = m => (m - H0) * PX;
    let hrs = ''; for (let m = H0; m <= H1; m += 60) hrs += `<span style="top:${top(m)}px">${D.toTime(m)}</span>`;
    $('cal').style.setProperty('--h', (H1 - H0) * PX + 'px'); $('cal').style.setProperty('--hr', 60 * PX + 'px');
    $('cal').innerHTML = `<div class="hrs"><div class="body">${hrs}</div></div>` + days.map(d => {
      const h = D.hoursOf(d);
      const shut = h ? (h[1] < H1 ? `<i class="shut" style="top:${top(h[1])}px;bottom:0"></i>` : '') : '<i class="shut" style="inset:0">公休</i>';
      return `<div class="col ${d === day ? 'on' : ''}"><h3 class="${d === D.today() ? 'now' : ''}">${U.dayName(d)}</h3><div class="body">${shut}`
        + blocks.filter(b => b.date === d).map(b => `<button type="button" class="ev block" data-block="${b.id}" style="top:${top(b.start)}px;height:${(b.end - b.start) * PX}px"><b>${esc(b.note || '不開放')}</b><span>${D.toTime(b.start)}–${D.toTime(b.end)}</span></button>`).join('')
        + live.filter(b => b.date === d).map(b => `<button type="button" class="ev ${b.status} ${b.id === fresh ? 'fresh' : ''}" data-open="${b.id}" style="top:${top(b.start)}px;height:${b.minutes * PX}px"><b>${esc(b.name)}</b><span>${U.span(b.start, b.minutes)}</span><span>${what(b)}</span>${b.status === 'pending' ? '<em>待確認</em>' : ''}</button>`).join('')
        + '</div></div>';
    }).join('');
  }

  const dlg = $('dlg');
  const show = (title, html) => { dlg.innerHTML = `<h2 id="dlgT">${title}</h2>${html}`; if (!dlg.open) dlg.showModal(); };
  const close = () => dlg.close();
  const done = () => { close(); draw(); U.draw(); };
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) close(); });

  function detail(id) {
    const b = D.get(id); if (!b) return;
    show(esc(b.name), `<dl><div><dt>狀態</dt><dd>${label[b.status]}</dd></div><div><dt>時間</dt><dd>${U.dayName(b.date)} ${U.span(b.start, b.minutes)}</dd></div><div><dt>服務</dt><dd>${what(b)}</dd></div><div><dt>預估</dt><dd>${U.money(b.price, b.from)}</dd></div><div><dt>手機</dt><dd>${esc(b.phone)}</dd></div>${b.note ? `<div><dt>備註</dt><dd>${esc(b.note)}</dd></div>` : ''}</dl><div class="acts">${b.status === 'pending' ? '<button type="button" class="btn" id="dOk">確認預約</button>' : ''}<button type="button" class="btn line" id="dMove">改時間</button><button type="button" class="btn line" id="dCancel">取消預約</button><button type="button" class="btn line" data-close>關閉</button></div>`);
    if ($('dOk')) $('dOk').onclick = () => { D.setStatus(id, 'confirmed'); done(); };
    $('dMove').onclick = () => move(id);
    $('dCancel').onclick = () => {
      show('取消這筆預約？', `<p>${esc(b.name)}，${U.dayName(b.date)} ${U.span(b.start, b.minutes)}。取消後時段會重新開放。</p><div class="acts"><button type="button" class="btn" id="yes">取消預約</button><button type="button" class="btn line" data-close>保留預約</button></div>`);
      $('yes').onclick = () => { D.setStatus(id, 'cancelled'); done(); };
    };
  }
  function move(id) {
    const b = D.get(id), days = [];
    for (let i = 0; i < S.daysAhead; i++) { const d = D.addDays(D.today(), i); if (D.slots(d, b.minutes, id).length) days.push(d); }
    if (!days.length) return show('改時間', '<p>近期沒有排得下的時段。</p><div class="acts"><button type="button" class="btn line" data-close>關閉</button></div>');
    show('改時間', `<p>${esc(b.name)}，需要 ${U.mins(b.minutes)}。只列出排得下的時段。</p><div class="fields"><label for="mD">日期<select id="mD">${days.map(d => `<option value="${d}" ${d === b.date ? 'selected' : ''}>${U.dayName(d)}</option>`).join('')}</select></label><label for="mT">開始時間<select id="mT"></select></label></div><div class="acts"><button type="button" class="btn" id="mOk">儲存新時間</button><button type="button" class="btn line" data-close>不改了</button></div>`);
    const fill = () => { $('mT').innerHTML = D.slots($('mD').value, b.minutes, id).map(t => `<option value="${t}" ${t === b.start ? 'selected' : ''}>${U.span(t, b.minutes)}</option>`).join(''); };
    fill(); $('mD').onchange = fill;
    $('mOk').onclick = () => { const d = $('mD').value; if (D.move(id, d, Number($('mT').value))) { focusOn(d); done(); } else fill(); };
  }
  function block() {
    const days = []; for (let i = 0; i < S.daysAhead; i++) { const d = D.addDays(D.today(), i); if (D.hoursOf(d)) days.push(d); }
    const ts = []; for (let m = H0; m <= H1; m += 30) ts.push(m);
    const o = sel => ts.map(m => `<option value="${m}" ${m === sel ? 'selected' : ''}>${D.toTime(m)}</option>`).join('');
    show('封鎖時段', `<p>封鎖後，客人就選不到這段時間。</p><div class="fields"><label for="bD" class="wide">日期<select id="bD">${days.map(d => `<option value="${d}" ${d === day ? 'selected' : ''}>${U.dayName(d)}</option>`).join('')}</select></label><label for="bA">開始<select id="bA">${o(H0 + 120)}</select></label><label for="bB">結束<select id="bB">${o(H0 + 180)}</select></label><label for="bN" class="wide">原因<input id="bN" maxlength="12" placeholder="例如：午休"></label></div><p class="err" id="bE" role="alert"></p><div class="acts"><button type="button" class="btn" id="bOk">封鎖時段</button><button type="button" class="btn line" data-close>不封鎖</button></div>`);
    $('bOk').onclick = () => { const e = D.addBlock($('bD').value, Number($('bA').value), Number($('bB').value), $('bN').value.trim()); if (e) $('bE').textContent = e; else { focusOn($('bD').value); done(); } };
  }
  function unblock(id) {
    const b = D.load().blocks.find(x => x.id === id);
    show(esc(b.note || '不開放'), `<p>${U.dayName(b.date)} ${D.toTime(b.start)}–${D.toTime(b.end)}</p><div class="acts"><button type="button" class="btn" id="uOk">重新開放</button><button type="button" class="btn line" data-close>關閉</button></div>`);
    $('uOk').onclick = () => { D.removeBlock(id); done(); };
  }
  const focusOn = d => { day = d; while (d > D.addDays(from, 6)) from = D.addDays(from, 7); while (d < from) from = D.addDays(from, -7); };

  $('admin').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.ok) { D.setStatus(b.dataset.ok, 'confirmed'); draw(); }
    else if (b.dataset.open) detail(b.dataset.open);
    else if (b.dataset.block) unblock(b.dataset.block);
    else if (b.dataset.day) { day = b.dataset.day; draw(); }
  });
  $('prev').onclick = () => { from = D.addDays(from, -7); day = from; draw(); };
  $('next').onclick = () => { from = D.addDays(from, 7); day = from; draw(); };
  $('blockBtn').onclick = block;
  $('resetBtn').onclick = () => {
    show('還原示範資料？', '<p>你剛剛送出的預約和封鎖的時段都會清除。</p><div class="acts"><button type="button" class="btn" id="rOk">還原示範資料</button><button type="button" class="btn line" data-close>先不要</button></div>');
    $('rOk').onclick = () => { D.reset(); fresh = ''; from = day = D.today(); done(); };
  };
  function view(admin) {
    $('admin').hidden = !admin; $('shop').hidden = admin;
    $('swap').textContent = admin ? '回到客人頁面' : '切換到店家後台';
    if (admin) draw(); else U.draw();
    scrollTo(0, 0);
  }
  $('swap').onclick = () => view($('admin').hidden);
  addEventListener('storage', e => { if (e.key === D.KEY) { D.refresh(); draw(); U.draw(); } });
  return { open(id) { fresh = id; focusOn(D.get(id).date); view(true); } };
})();
