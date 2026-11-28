import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const dir=mkdtempSync(join(tmpdir(),'sabai-hover-'));process.env.DB_PATH=join(dir,'store.sqlite');
const {server}=await import('../Backend/src/server.js');const {db}=await import('../Backend/src/db.js');let browser;
try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));browser=await chromium.launch({channel:'msedge',headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 await page.goto(`http://127.0.0.1:${server.address().port}`);
 const card=page.locator('#home-products .product').first();await card.scrollIntoViewIfNeeded();await page.evaluate(()=>document.fonts.ready);
 const parts=['.product-visual','h3','.rating','.price'];
 const positions=()=>card.evaluate((el,selectors)=>[el,...selectors.map(s=>el.querySelector(s))].map(n=>n.getBoundingClientRect().y),parts);
 for(const motion of ['no-preference','reduce']){
  await page.emulateMedia({reducedMotion:motion});
  for(const part of [...parts,'blank']){
   await page.mouse.move(0,0);await expect.poll(()=>card.evaluate(el=>getComputedStyle(el).transform)).toBe('matrix(1, 0, 0, 1, 0, 0)');
   const before=await positions();
   if(part==='blank')await card.hover({position:{x:5,y:50}});else await card.locator(part).hover({force:true});
   await expect.poll(()=>card.evaluate(el=>getComputedStyle(el).transform)).toBe('matrix(1, 0, 0, 1, 0, -8)');
   const after=await positions();after.forEach((y,i)=>assert.ok(Math.abs(y-before[i]+8)<.6,`${motion}: ${part}, element ${i} did not move with card`));
   assert.equal(await card.evaluate(el=>getComputedStyle(el).borderTopColor),'rgb(138, 146, 158)');
  }
 }
 console.log('Passed: image, name, reviews, price and blank area lift the whole card together, including reduced-motion mode.');
}finally{await browser?.close();await new Promise(r=>server.close(r));db.close();rmSync(dir,{recursive:true,force:true});}


