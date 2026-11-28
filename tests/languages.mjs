import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const dir=mkdtempSync(join(tmpdir(),'sabai-language-'));process.env.DB_PATH=join(dir,'store.sqlite');
const {server}=await import('../Backend/src/server.js');const {db}=await import('../Backend/src/db.js');let browser;
try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}`;
 browser=await chromium.launch({channel:'msedge',headless:true});const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.locator('#site-language').waitFor();
 for(const [lang,label] of [['lo','ໜ້າຫຼັກ'],['en','Home'],['zh-CN','首页'],['th','หน้าแรก']]){
  await page.selectOption('#site-language',lang);await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('.nav-inner a.active')).toHaveText(label);
 }
 await page.selectOption('#site-language','en');await page.locator('#search-form input').fill('Vitamin C');await page.locator('#search-form button[type=submit]').click();await expect(page.locator('.product')).toHaveCount(1);await expect(page.locator('.product h3')).toHaveText('Vitamin C 1000 mg');
 await page.reload();await expect(page.locator('#site-language')).toHaveValue('en');await expect(page.locator('.product')).toHaveCount(1);
 await page.goto(url+'/#/register');await page.locator('input[name="name"]').fill('Test Customer');await page.selectOption('#site-language','lo');await expect(page.locator('input[name="name"]')).toHaveValue('Test Customer');
 await page.goto(url+'/#/products');await page.selectOption('#site-language','zh-CN');await page.selectOption('#sort','low');await expect(page.locator('#sort')).toHaveValue('low');await expect(page.locator('.product').first().locator('.price')).toContainText('45');
 await page.goto(url);await page.setViewportSize({width:390,height:844});
 for(const lang of ['th','lo','en','zh-CN']){await page.selectOption('#site-language',lang);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),`Overflow: ${lang}`);}
 assert.deepEqual(errors,[]);console.log('Languages passed: 4 languages, persistence, translated search, sorting, form preservation, mobile width.');
}finally{await browser?.close();await new Promise(r=>server.close(r));db.close();rmSync(dir,{recursive:true,force:true});}



