import {chromium,expect} from '@playwright/test';
import {mkdirSync} from 'node:fs';
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 await page.goto('http://localhost:3000/?v=hover-2');
 const card=page.locator('#home-products .product').first();await card.scrollIntoViewIfNeeded();await page.evaluate(()=>document.fonts.ready);
 await page.mouse.move(0,0);mkdirSync('test-results',{recursive:true});
 await page.screenshot({path:'test-results/live-before.png'});
 for(const target of ['.product-visual','h3','.rating','.price']){
  await card.locator(target).hover({force:true});await expect.poll(()=>card.evaluate(el=>getComputedStyle(el).transform)).toBe('matrix(1, 0, 0, 1, 0, -8)');
 }
 await page.screenshot({path:'test-results/live-hover.png'});
 console.log('Live localhost:3000 verified: image, name, stars and price hover move the entire card by 8px.');
}finally{await browser.close();}

