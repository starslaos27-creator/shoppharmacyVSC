import {chromium,expect} from '@playwright/test';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const dir=mkdtempSync(join(tmpdir(),'sabai-scan-'));process.env.DB_PATH=join(dir,'store.sqlite');
const {server}=await import('../Backend/src/server.js');const {db}=await import('../Backend/src/db.js');let browser;
try{
 const row=db.prepare('SELECT data FROM products WHERE id=1').get();db.prepare('UPDATE products SET data=? WHERE id=1').run(JSON.stringify({...JSON.parse(row.data),barcode:'8851234567890'}));
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${server.address().port}`;
 browser=await chromium.launch({channel:'msedge',headless:true});const page=await browser.newPage();await page.goto(url);await page.locator('#open-scanner').click();await expect(page.locator('#modal')).toBeVisible();
 await page.addScriptTag({url:url+'/vendor/zxing-browser.min.js'});
 const generator=await browser.newPage();await generator.goto(url);await generator.addScriptTag({url:url+'/vendor/zxing-browser.min.js'});
 await generator.evaluate(()=>{const svg=new ZXingBrowser.BrowserQRCodeSvgWriter().write('8851234567890',400,400);document.body.replaceChildren(svg);document.body.style.background='white';svg.id='fixture';});
 const png=await generator.locator('#fixture').screenshot();await generator.close();
 await page.locator('#scan-file').setInputFiles({name:'barcode.png',mimeType:'image/png',buffer:png});
 await expect(page).toHaveURL(/barcode=8851234567890/);await expect(page.locator('.product')).toHaveCount(1);
 await page.locator('#open-scanner').click();await page.locator('#scan-file').setInputFiles({name:'invalid.png',mimeType:'image/png',buffer:Buffer.from('invalid image')});await expect(page.locator('#scan-status')).toContainText('ไม่พบบาร์โค้ด');
 await page.locator('#close-scanner').click();await expect(page.locator('#modal')).not.toBeVisible();
 await page.goto(url+'/#/products?barcode=UNKNOWN');await expect(page.locator('.product')).toHaveCount(0);
 console.log('Scanner passed: real barcode image decoding, exact product matching, invalid image, close, and unknown code.');
}finally{await browser?.close();await new Promise(r=>server.close(r));db.close();rmSync(dir,{recursive:true,force:true});}
