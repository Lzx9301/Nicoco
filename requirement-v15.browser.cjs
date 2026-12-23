const assert=require('node:assert/strict'),{chromium}=require('playwright'),path=require('node:path'),{pathToFileURL}=require('node:url'),fs=require('node:fs/promises');
(async()=>{
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
try{
const page=await browser.newPage({viewport:{width:1100,height:800}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
const draft={version:2,id:'V15-PLAIN-TEST',type:'brand',step:3,maxStep:6,answers:{email:'test@example.test',pages:['首頁']},scope:{notify:'need',admin:'need',commerce:'need',payment:'later'},details:{notify:{channels:['Email','LINE'],events:['付款成功／失敗','訂單成立'],paymentSource:'網站後台人工確認後自動通知'},commerce:{checkoutMode:'人工確認訂單與收款',manualPayMethods:['銀行轉帳','貨到付款']}}};
await page.goto(pathToFileURL(path.resolve(__dirname,'../requirements.html')).href);
await page.evaluate(d=>localStorage.setItem('nicoco-requirement-draft-v2',JSON.stringify(d)),draft);await page.reload();
const notify=page.locator('[data-module-panel="notify"]');await notify.locator('summary').first().click();
const payment=notify.locator('[data-field-target="notify:paymentSource"]');assert.ok(await payment.isVisible());assert.ok((await payment.innerText()).includes('顧客什麼時候會收到付款結果通知？'));
assert.ok(await payment.locator('input[value="網站後台人工確認後自動通知"]').isChecked());assert.ok((await payment.innerText()).includes('店家確認收到款項後，網站自動傳通知'));
const advanced=notify.locator('[data-advanced-group]');assert.equal(await advanced.getAttribute('open'),null);assert.ok(!(await notify.locator('[data-field-target="notify:accountReady"]').isVisible()));
await advanced.locator('summary').click();const account=notify.locator('[data-field-target="notify:accountReady"]');assert.ok(await account.isVisible());assert.ok((await account.innerText()).includes('不是指一般個人 Gmail 或 LINE 帳號'));
await account.locator('label.choice-chip').filter({hasText:'還沒有，需要一起討論'}).click();assert.ok(await advanced.getAttribute('open')!==null);assert.ok(await account.locator('input[value="尚未申請／待討論"]').isChecked());
let raw=await page.evaluate(()=>JSON.parse(localStorage.getItem('nicoco-requirement-draft-v2')));assert.equal(raw.details.notify.accountReady,'尚未申請／待討論');assert.deepEqual(raw.details.commerce.manualPayMethods,['銀行轉帳','貨到付款']);
await page.setViewportSize({width:375,height:812});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
await page.locator('[data-step="6"]').click();assert.ok((await page.locator('#stepContent').innerText()).includes('店家確認收到款項後，網站自動傳通知'));
const downloadPromise=page.waitForEvent('download');await page.locator('#exportJson').click();const download=await downloadPromise;const json=JSON.parse(await fs.readFile(await download.path(),'utf8'));assert.equal(json.definitionVersion,'universal-v15.0.0');assert.equal(json.scope.find(s=>s.id==='notify').answers.paymentSource,'網站後台人工確認後自動通知');assert.ok(json.sections.some(s=>s.rows.some(r=>r[1]==='店家確認收到款項後，網站自動傳通知')));assert.ok(json.pendingItems.some(p=>p.id==='notify:volumeRange'&&p.owner==='開發方建議'));assert.equal(errors.length,0,errors.join(';'));
console.log('PASS V15 Chromium: real desktop & 375px mobile viewport, readable labels, old draft selection, advanced disclosure remains open, JSON and report text, no overflow or JS errors.');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
