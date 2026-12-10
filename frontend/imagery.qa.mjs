import { chromium } from 'playwright-core';
import { mkdir, writeFile } from 'node:fs/promises';

const root=process.env.SPOT_OUTPUT;
const cases=process.argv.slice(2).map(value=>value.split('='));
if (!root || !cases.length) throw Error('Set SPOT_OUTPUT and pass label=url');
const regions=[
  ['北海道',[141.354,43.062]], ['関東',[140.104,36.082]], ['東京',[139.767,35.681]],
  ['大阪',[135.495,34.702]], ['高知',[133.544,33.567]], ['山間部・上高地',[137.638,36.248]],
  ['沿岸部・三陸',[141.683,39.636]], ['離島・石垣',[124.155,24.345]],
];
const allViews=[['日本全国','全国', [134.8,35.2],3.6],
  ...regions.flatMap(([area,point])=>[['地方',9.4],['市街地',14.8],['建物周辺',17]]
    .map(([scale,zoom])=>[area,scale,point,zoom]))];
const views=process.env.SPOT_NATIONAL_ONLY === "1" ? allViews.slice(0,1) : allViews;
const modes=[['standard','標準'],['aerial','航空写真'],['hybrid','ハイブリッド']];
const browser=await chromium.launch({executablePath:process.env.SPOT_CHROMIUM_EXEC,
  args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
const rows=[];
const context=await browser.newContext({viewport:{width:375,height:580},deviceScaleFactor:1,
  serviceWorkers:'block',reducedMotion:'reduce'});
await context.route('**/assets/MapCanvas-*.js',async route=>{
  const response=await route.fetch();
  const source=await response.text();
  const body=source.replace('n.current = c;', 'n.current = c; window.__atlasCamera=c;');
  if(body===source) throw Error('Read-only test camera hook not found');
  await route.fulfill({response,body});
});
const gallery=()=>`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Spot 地図画像の比較</title><style>body{font:16px system-ui;margin:24px;background:#f6f8fc;color:#182c48}ul{padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:16px}li{list-style:none;background:white;padding:12px;border-radius:10px}img{width:100%;height:auto}a{color:#2750b0}section{margin-bottom:38px}</style>
<h1>Spot 地図画像の比較</h1><p>Chromium・375×580・ソフトウェア描画。全国縮尺は同じ日本全体の画像を共用しています。数値は切替後の測定窓のネットワーク要求です。</p>
${views.map(([name,scale])=>`<section><h2>${name} · ${scale}</h2><ul>${rows.filter(r=>r.area===name&&r.scale===scale).map(r=>
 `<li><a href="${r.file}"><strong>${r.label} · ${r.modeName}</strong><img loading="lazy" src="${r.file}" alt="${r.area} ${r.scale} ${r.modeName}"></a><p>${r.tiles} 件・${Math.round(r.bytes/1024)} KiB・${r.status}</p></li>`).join('')}</ul></section>`).join('')}`;
try {
  for(const [label,url] of cases) {
    await mkdir(root+'/'+label,{recursive:true});
    const page=await context.newPage();
    const cdp=await context.newCDPSession(page);
    await cdp.send('Network.enable');
    let tiles=new Map();
    cdp.on('Network.requestWillBeSent',e=>{
      if(/\/xyz\/|\.pbf(\?|$)/.test(e.request.url) && !e.request.url.includes('/fonts/'))
        tiles.set(e.requestId,{bytes:0,url:e.request.url});
    });
    cdp.on('Network.loadingFinished',e=>{
      const tile=tiles.get(e.requestId);if(tile)tile.bytes=e.encodedDataLength;
    });
    await page.goto(url,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>!!window.__atlasCamera?.isStyleLoaded(),null,{timeout:30000});
    await page.locator('.sheet-handle').press('End');
    async function select(modeName) {
      await page.getByRole('button',{name:'地図の種類',exact:true}).click();
      await page.getByRole('button',{name:modeName,exact:true}).click();
    }
    let lastMode='standard';
    for (let view=0;view<views.length;view++) {
      const [area,scale,point,zoom]=views[view];
      if(lastMode!=='standard') await select('標準');
      for (const [mode,modeName] of modes) {
        tiles=new Map();
        const started=Date.now();
        if (mode==='standard')
          await page.evaluate(({point,zoom})=>window.__atlasCamera.jumpTo({center:point,zoom,bearing:0},{spotProgrammatic:true}),{point,zoom});
        else await select(modeName);
        const canvas=page.locator('[data-map-mode="'+mode+'"]');
        await canvas.waitFor();
        await page.waitForTimeout(360);
        await page.waitForFunction(()=>window.__atlasCamera.areTilesLoaded(),null,{timeout:1700}).catch(()=>{});
        await page.waitForTimeout(100);
        const values=[...tiles.values()];
        const file=`${label}/${view}-${mode}.png`;
        await page.screenshot({path:root+'/'+file});
        rows.push({label,area,scale,zoom,mode,modeName,file,windowMs:Date.now()-started,
          tiles:values.length,bytes:values.reduce((acc,t)=>acc+t.bytes,0),
          status:await canvas.getAttribute('data-photo') ?? '標準'});
        lastMode=mode;
      }
      await writeFile(root+'/samples.json',JSON.stringify(rows,null,2)+'\n');
      await writeFile(root+'/index.html',gallery());
      console.log(label,area,scale);
    }
    await page.close();
  }
} finally {await browser.close();}
