/* 店家設定：店名、營業時間、服務、價錢都改這裡。 */
window.SHOP = {
  name: '慢慢甲',
  tagline: '一次只服務一位客人，慢慢做好每一雙手。',
  address: '台灣嚕普市嚕普一路',
  lineUrl: '',        // 填入 https:// 開頭的網址才會顯示
  instagramUrl: '',
  // 0=週日 … 6=週六；沒有列出的日子就是公休
  hours: { 0: ['11:00', '18:00'], 2: ['11:00', '20:00'], 3: ['11:00', '20:00'], 4: ['11:00', '20:00'], 5: ['11:00', '20:00'], 6: ['11:00', '20:00'] },
  slotStep: 30,       // 每幾分鐘一個可選的開始時間
  buffer: 15,         // 兩位客人之間的整理時間
  leadMinutes: 120,   // 最晚要提前多久預約
  daysAhead: 21,      // 開放預約未來幾天
  services: [
    { id: 'solid',  name: '單色凝膠', minutes: 90,  price: 900 },
    { id: 'french', name: '法式',     minutes: 120, price: 1200 },
    { id: 'cat',    name: '貓眼',     minutes: 120, price: 1300 },
    { id: 'art',    name: '造型設計', minutes: 180, price: 1800, from: true },
    { id: 'foot',   name: '足部單色', minutes: 90,  price: 1100 }
  ],
  addons: [
    { id: 'remove', name: '卸甲',     minutes: 30, price: 200 },
    { id: 'extend', name: '延甲',     minutes: 60, price: 800 },
    { id: 'repair', name: '單指修補', minutes: 15, price: 100 }
  ],
  works: [
    { file: 'work-1.jpg', name: '酒紅單色' }, { file: 'work-2.jpg', name: '墨綠貓眼' }, { file: 'work-3.jpg', name: '方形法式' },
    { file: 'work-4.jpg', name: '蝴蝶結與珍珠' }, { file: 'work-5.jpg', name: '學院菱格' }, { file: 'work-6.jpg', name: '大理石金線' }
  ],
  notes: [
    '預約送出後，由美甲師確認才算成立。',
    '遲到超過 15 分鐘，可能需要縮減款式或改期。',
    '需要改期或取消，請在前一天告知。',
    '指甲或周圍皮膚有傷口、感染時，請先就醫，痊癒後再預約。'
  ]
};
