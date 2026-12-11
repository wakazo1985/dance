import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
try{
const page=await browser.newPage({viewport:{width:1440,height:900}});
page.on('pageerror',e=>console.error('PAGE ERROR',e.message));
await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});
await page.waitForFunction(()=>window.stepDriveAvatarDebug?.().ready,{},{timeout:90000});
await page.waitForFunction(()=>window.stepDriveAvatarDebug().mode==='groove');
const first=await page.evaluate(()=>window.stepDriveAvatarDebug());
assert(first.bones>=18);
await page.waitForTimeout(200);
const second=await page.evaluate(()=>window.stepDriveAvatarDebug());
assert(first.rotations.some((b,i)=>b.q.some((v,j)=>Math.abs(v-second.rotations[i].q[j])>.005)),'idle must move');
await page.screenshot({path:'/tmp/stepdrive-ready.png'});
await page.selectOption('#difficulty','0');
await page.click('#start');
await page.waitForFunction(()=>{const g=window.stepDriveState();return g.state==='playing'&&g.time>=g.lead+.005},{},{timeout:30000});
await page.keyboard.press('ArrowLeft');
await page.waitForFunction(()=>window.stepDriveAvatarDebug().mode==='steptouch',{},{timeout:1500});
await page.screenshot({path:'/tmp/stepdrive-hit.png'});
await page.waitForFunction(()=>window.stepDriveState().events.some(e=>e.grade===3),{},{timeout:5000});
await page.waitForFunction(()=>window.stepDriveAvatarDebug().mode==='groove');
console.log('PASS: avatar rendered, animated waiting, hit-triggered routine, miss recovery');
}finally{await browser.close()}
