import {chromium,expect} from '@playwright/test';
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 for(const selector of ['.product-visual','h3','.rating','.price']){
  await page.goto('http://localhost:3000/');const card=page.locator('#home-products .product').first();await card.scrollIntoViewIfNeeded();
  const target=card.locator(selector);await target.hover({force:true});
  await expect.poll(()=>card.evaluate(el=>getComputedStyle(el).transform)).toBe('matrix(1, 0, 0, 1, 0, -8)');
  const box=await target.boundingBox();const x=box.x+box.width/2,y=box.y+box.height/2;
  await expect.poll(()=>page.evaluate(({x,y})=>getComputedStyle(document.elementFromPoint(x,y)).cursor,{x,y})).toBe('pointer');
  await page.mouse.click(x,y);await expect(page).toHaveURL(/#\/products\/1$/);await expect(page.locator('.detail')).toBeVisible();
 }
 console.log('Passed: image, name, stars and price show a hand cursor and open product details.');
}finally{await browser.close();}
