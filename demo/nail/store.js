/* 預約資料與時段計算。示範版只存在這個瀏覽器；正式版把 load／save 換成資料庫即可。 */
window.Store = (() => {
  const S = window.SHOP, KEY = 'nail-demo-v1';
  const p2 = n => String(n).padStart(2, '0');
  const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const toTime = m => p2(Math.floor(m / 60)) + ':' + p2(m % 60);
  const iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const today = () => iso(new Date());
  const hoursOf = date => { const h = S.hours[parse(date).getDay()]; return h ? h.map(toMin) : null; };
  const total = (serviceId, addonIds) => {
    const s = S.services.find(x => x.id === serviceId), a = S.addons.filter(x => addonIds.includes(x.id));
    return { service: s, addons: a, from: !!s.from, minutes: [s, ...a].reduce((n, x) => n + x.minutes, 0), price: [s, ...a].reduce((n, x) => n + x.price, 0) };
  };
  let data = null;

  function seed() {
    const people = ['陳小姐', '林小姐', '黃小姐', '張小姐', '李小姐', '吳小姐', '蔡小姐', '許小姐', '鄭小姐', '郭小姐', '周小姐', '曾小姐'];
    const plan = [['solid', ['remove'], '11:00'], ['cat', [], '14:00'], ['art', [], '16:30'], ['french', ['remove'], '13:00'], ['foot', [], '11:30'], ['art', ['remove'], '14:30'], ['cat', ['remove'], '11:00'], ['solid', [], '16:00'], ['french', [], '11:30'], ['solid', ['repair'], '14:30'], ['art', [], '11:00'], ['foot', ['remove'], '15:30']];
    const out = { bookings: [], blocks: [], seq: 1 };
    let day = today(), i = 0, open = 0;
    while (i < plan.length) {
      const h = hoursOf(day);
      if (h) {
        const count = [2, 1, 2, 1][open++ % 4];
        for (let k = 0; k < count && i < plan.length; k++) {
          const [s, a, t] = plan[i], tt = total(s, a), start = toMin(t);
          const clash = out.bookings.some(b => b.date === day && start < b.start + b.minutes + S.buffer && b.start < start + tt.minutes + S.buffer);
          if (!clash && start + tt.minutes <= h[1]) out.bookings.push({ id: 'S' + (out.seq++), date: day, start, minutes: tt.minutes, serviceId: s, addonIds: a, price: tt.price, from: tt.from, name: people[i], phone: '0900-000-' + String(i + 1).padStart(3, '0'), note: '', status: i % 4 === 3 ? 'pending' : 'confirmed' });
          i++;
        }
      }
      day = addDays(day, 1);
    }
    return out;
  }
  function load() {
    if (data) return data;
    try { data = JSON.parse(localStorage.getItem(KEY)); } catch { data = null; }
    if (!data || !Array.isArray(data.bookings)) { data = seed(); save(); }
    return data;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* 無法儲存時，這次開啟期間仍可使用 */ } }

  /* 某天被占用的區間，單位為分鐘。預約前後都要留整理時間，封鎖時段不用。 */
  const busy = (date, ignoreId) => [
    ...load().bookings.filter(b => b.date === date && b.status !== 'cancelled' && b.id !== ignoreId).map(b => [b.start - S.buffer, b.start + b.minutes + S.buffer]),
    ...load().blocks.filter(b => b.date === date).map(b => [b.start, b.end])
  ];
  function slots(date, minutes, ignoreId) {
    const h = hoursOf(date); if (!h) return [];
    const taken = busy(date, ignoreId), now = new Date();
    const earliest = date < today() ? Infinity : date === today() ? now.getHours() * 60 + now.getMinutes() + S.leadMinutes : 0;
    const out = [];
    for (let t = h[0]; t + minutes <= h[1]; t += S.slotStep)
      if (t >= earliest && !taken.some(([a, b]) => t < b && a < t + minutes)) out.push(t);
    return out;
  }
  function add(b) {
    const t = total(b.serviceId, b.addonIds);
    if (!slots(b.date, t.minutes).includes(b.start)) return null;
    const row = { ...b, id: 'N' + (load().seq++), minutes: t.minutes, price: t.price, from: t.from, status: 'pending' };
    data.bookings.push(row); save(); return row;
  }
  const get = id => load().bookings.find(b => b.id === id);
  function setStatus(id, status) { get(id).status = status; save(); }
  function move(id, date, start) {
    const b = get(id); if (!slots(date, b.minutes, id).includes(start)) return false;
    b.date = date; b.start = start; save(); return true;
  }
  function addBlock(date, start, end, note) {
    if (end <= start) return '結束時間要晚於開始時間。';
    if (load().bookings.some(b => b.date === date && b.status !== 'cancelled' && start < b.start + b.minutes && b.start < end)) return '這段時間已經有預約，請先改期或取消。';
    data.blocks.push({ id: 'B' + (data.seq++), date, start, end, note }); save(); return '';
  }
  function removeBlock(id) { data.blocks = load().blocks.filter(b => b.id !== id); save(); }
  function reset() { data = seed(); save(); }
  const refresh = () => { data = null; load(); };
  return { KEY, load, slots, add, get, setStatus, move, addBlock, removeBlock, reset, refresh, total, hoursOf, today, addDays, parse, toMin, toTime };
})();
