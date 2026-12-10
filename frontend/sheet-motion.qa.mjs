import assert from 'node:assert/strict';
import { chromium, devices } from 'playwright-core';
const b=await chromium.launch({executablePath:process.env.SPOT_CHROMIUM_EXEC,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
try{
 const p=await b.newPage({...devices['iPhone 14'],deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:'no-preference'});
 await p.goto(process.env.SPOT_URL || 'http://127.0.0.1:4183/Today-public-candidate/spot/');
 await p.locator('.sheet-handle').waitFor();
 await p.waitForFunction(() => document.querySelector('.sidebar').getBoundingClientRect().height > 200);
 const panel=p.locator('.sidebar');
 const handle=await p.locator('.sheet-handle').boundingBox();
 const x=Math.floor(handle.x+handle.width/2),y=Math.floor(handle.y+handle.height/2);
 await p.mouse.move(x,y);
 await p.mouse.down();
 const distance = Math.round((await panel.boundingBox()).height - 53);
 await p.mouse.move(x,y+distance,{steps:9});
 await p.waitForTimeout(45);
 const before=await panel.evaluate(n=>n.getBoundingClientRect().top);
 await p.evaluate(()=>{
   const start=performance.now();
   window.__motionSamples=[];
   const sample=()=> {
     window.__motionSamples.push({ms:Math.round(performance.now()-start),top:Math.round(document.querySelector('.sidebar').getBoundingClientRect().top)});
     if(performance.now()-start<455) requestAnimationFrame(sample);
   };
   requestAnimationFrame(sample);
 });
 await p.mouse.up();
 await p.waitForTimeout(490);
 const frames=await p.evaluate(()=>window.__motionSamples);
 const after=await panel.evaluate(n=>n.getBoundingClientRect().top);
 const min = Math.min(...frames.map(frame => frame.top));
 console.log(JSON.stringify({before, after, min, frames}));
 assert(after > before, 'The sheet must settle downwards');
 assert(min >= before - 12, 'The sheet must not jump back across the visible map');
} finally {await b.close();}
