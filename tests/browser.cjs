const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require('playwright');
const root = path.resolve(__dirname,'../site');
const prefix = '/rain-ledger-observatory/';
const mime = {'.html':'text/html','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.txt':'text/plain','.xml':'application/xml'};
const allowed = new Set(fs.readdirSync(root));
const server = http.createServer((req,res) => {
  const url = new URL(req.url,'http://localhost');
  let name = url.pathname.startsWith(prefix) ? url.pathname.slice(prefix.length) : '';
  if (url.pathname===prefix) name='index.html';
  const ok = allowed.has(name);
  if (!ok) name='404.html';
  res.writeHead(ok?200:404,{'Content-Type':mime[path.extname(name)]||'text/plain'});
  res.end(fs.readFileSync(path.join(root,name)));
});

async function expectText(page,selector,expected) {
  assert.equal(await page.locator(selector).textContent(),expected);
}

async function choose(page,start,end,group='day') {
  await page.locator('#start').selectOption(start);
  await page.locator('#end').selectOption(end);
  await page.locator('#group').selectOption(group);
  await page.locator('#apply').click();
}

async function journey(browser,url,width,motion) {
  const context=await browser.newContext({
    viewport:{width,height:900},reducedMotion:motion,isMobile:false,hasTouch:width<=390
  });
  const page=await context.newPage();
  const errors=[];
  const outside=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{
    if (!r.url().startsWith(url)) outside.push(r.url());
  });
  await page.goto(url);
  await page.locator('#results').waitFor({state:'visible'});
  await expectText(page,'#calendar','60 calendar days');
  assert.deepEqual(await page.locator('.amount').allTextContents(),['87.6 mm','75.3 mm']);
  await expectText(page,'#pair','53/60 paired days · Cinder Glass 87.0 mm · Moss Arcade 72.9 mm · difference −14.1 mm');
  assert.equal(await page.locator('#table tr').count(),60);
  assert.equal(await page.locator('#chart svg rect').count(),54);
  assert.equal(await page.locator('#chart svg ellipse').count(),58);
  assert.equal(await page.locator('#chart svg path').count(),8);
  assert.equal(await page.locator('#start option').count(),60);
  await page.locator('#group').focus();
  await page.keyboard.press('End');
  await expectText(page,'#pending','Selection changed. Apply window to update the receipt.');
  assert.equal(await page.locator('#table tr').count(),60);
  if (width<=390) await page.locator('#apply').tap();
  else await page.locator('#apply').click();
  await expectText(page,'#caption','Monthly subtotals with measured coverage');
  assert.deepEqual(await page.locator('#table tr').allTextContents(),[
    '2024-0149.2 mm (29/31 measured)44.9 mm (28/31 measured)',
    '2024-0238.4 mm (27/29 measured)30.4 mm (28/29 measured)'
  ]);
  assert.equal(await page.locator('#chart svg rect').count(),4);
  await choose(page,'2024-01-11','2024-01-11');
  assert.deepEqual(await page.locator('.amount').allTextContents(),['N/A','N/A']);
  await expectText(page,'#pair','0/1 paired days · no shared readings; difference N/A');
  assert.equal(await page.locator('#chart svg path').count(),2);
  assert.equal(await page.locator('#table .missing-text').count(),2);
  await choose(page,'2024-01-01','2024-01-01');
  assert.deepEqual(await page.locator('.amount').allTextContents(),['0.0 mm','0.0 mm']);
  await expectText(page,'#pair','1/1 paired days · Cinder Glass 0.0 mm · Moss Arcade 0.0 mm · difference 0.0 mm');
  assert.equal(await page.locator('#chart svg ellipse').count(),2);
  await choose(page,'2024-02-01','2024-02-29','month');
  assert.deepEqual(await page.locator('.amount').allTextContents(),['38.4 mm','30.4 mm']);
  await expectText(page,'#calendar','29 calendar days');
  await expectText(page,'#pair','26/29 paired days · Cinder Glass 37.8 mm · Moss Arcade 30.0 mm · difference −7.8 mm');
  await choose(page,'2024-02-29','2024-01-01');
  await expectText(page,'#error','Choose a start on or before the end.');
  assert.equal(await page.locator('#results').isVisible(),false);
  await page.locator('#reset').click();
  assert.deepEqual(await page.locator('.amount').allTextContents(),['87.6 mm','75.3 mm']);
  assert.equal(await page.locator('#table tr').count(),60);
  assert.equal(await page.locator('#error').isVisible(),false);
  const dimensions=await page.evaluate(()=>({
    width:document.documentElement.scrollWidth,viewport:innerWidth,
    offenders:[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).map(el=>el.tagName).slice(0,8)
  }));
  assert.ok(dimensions.width<=dimensions.viewport,JSON.stringify(dimensions));
  assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),motion==='reduce');
  assert.deepEqual(errors,[]);
  assert.deepEqual(outside,[]);
  await context.close();
  console.log('Passed',width,motion);
}

(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+prefix;
  let browser;
  try {
    assert.ok(process.env.CHROMIUM_PATH,'Existing Chrome path required');
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
    for (const width of [930,768,390,320]) {
      for (const motion of ['no-preference','reduce']) await journey(browser,url,width,motion);
    }
    const page=await browser.newPage();
    await page.route('**/catalogue.json*',route=>route.fulfill({status:200,contentType:'application/json',body:'{"kind":"bad"}'}));
    await page.goto(url);
    await page.locator('#retry').waitFor({state:'visible'});
    assert.equal(await page.locator('#work').isVisible(),false);
    await page.unroute('**/catalogue.json*');
    await page.locator('#retry').click();
    await page.locator('#results').waitFor({state:'visible'});
    assert.equal(await page.locator('#table tr').count(),60);
    const response=await page.goto(url+'unknown');
    assert.equal(response.status(),404);
    await expectText(page,'h1','Page missing.');
    await page.close();
  } finally {
    if (browser) await browser.close();
    server.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
