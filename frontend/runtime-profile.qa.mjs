import { chromium, devices } from 'playwright-core';
import { writeFile } from 'node:fs/promises';
const browser=await chromium.launch({executablePath:process.env.SPOT_CHROMIUM_EXEC,
  args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
const dev=process.env.SPOT_OUTPUT || '/tmp';
const variants=[['before',process.env.SPOT_BEFORE_URL],['after',process.env.SPOT_AFTER_URL]];
const result={};
try {
 for(const [name,url] of variants){
  const context=await browser.newContext({...devices['iPhone 14'],deviceScaleFactor:1,
    reducedMotion:'reduce',serviceWorkers:'block'});
  await context.route('**/assets/MapCanvas-*.js',async route=>{
    const response=await route.fetch();
    let body=await response.text();
    body=body.replace('n.current = c;','n.current = c; window.__profilerMap=c;');
    await route.fulfill({response,body});
  });
  const page=await context.newPage();
  const cdp=await context.newCDPSession(page);
  await cdp.send('Performance.enable');
  const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
  const snapshot=async()=>{
    await cdp.send('HeapProfiler.collectGarbage');
    const data=await metrics();
    return {heapMiB:data.JSHeapUsedSize/1048576,domNodes:data.Nodes};
  };
  let base=await metrics();
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.locator('.result-source[data-source=dataset][data-state=ready]').waitFor({timeout:14000});
  const list=await metrics();
  await page.waitForFunction(()=>!!window.__profilerMap?.isStyleLoaded());
  const stable=await snapshot();
  const operations={};
  async function stage(label, action){
    const before=await metrics();
    const time=Date.now();
    await action();
    const after=await metrics();
    const elapsed={wallMs:Date.now()-time};
    for(const key of ['ScriptDuration','TaskDuration','LayoutDuration'])
      elapsed[key+'Ms']=Math.round((after[key]-before[key])*1000);
    operations[label]=elapsed;
  }
  await stage('categoriesAndMarkers',async()=>{
    for(let i=0;i<12;i++){
      await page.locator('.filter-chip[data-category-control=toilet]').click();
      await page.locator('.filter-chip[data-category-control=all]').click();
    }
  });
  const sheet=page.locator('.sheet-handle');
  await stage('sheet',async()=>{
    for(let i=0;i<4;i++){await sheet.press('End');await sheet.press('Home');}
    await sheet.press('End');
  });
  await stage('mapRendering',async()=>{
    for(let i=0;i<12;i++){
      await page.evaluate(k=>window.__profilerMap.jumpTo({zoom:k%2?14.5:13.72,bearing:k%2?9:0},{spotProgrammatic:true}),i);
      await page.waitForTimeout(30);
    }
  });
  await stage('modes',async()=>{
   for(const label of ['航空写真','ハイブリッド','標準']){
    await page.getByRole('button',{name:'地図の種類',exact:true}).click();
    await page.getByRole('button',{name:label,exact:true}).click();
    await page.waitForTimeout(200);
   }
  });
  for(let i=0;i<6;i++){
   await page.locator('.filter-chip[data-category-control=toilet]').click();
   await page.locator('.filter-chip[data-category-control=all]').click();
  }
  await page.waitForTimeout(450);
  const finished=await snapshot();
  result[name]={coldListScriptMs:Math.round((list.ScriptDuration-base.ScriptDuration)*1000),
    coldListMainThreadMs:Math.round((list.TaskDuration-base.TaskDuration)*1000),stable,finished,operations};
  console.log(name,JSON.stringify(result[name]));
  await writeFile(dev+'/runtime-profile.json',JSON.stringify(result,null,2)+'\n');
  await context.close();
 }
} finally {await browser.close();}
