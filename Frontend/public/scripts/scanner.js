import {translateText as t} from './i18n.js';
let loading;
function loadReader(){
 if(window.ZXingBrowser)return Promise.resolve(window.ZXingBrowser);
 if(!loading)loading=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='/vendor/zxing-browser.min.js';script.onload=()=>resolve(window.ZXingBrowser);script.onerror=()=>{loading=null;script.remove();reject(new Error('โหลดตัวสแกนไม่สำเร็จ กรุณาลองใหม่'));};document.head.append(script);});
 return loading;
}
export function openScanner(){
 const dialog=document.querySelector('#modal');let controls,stream,closed=false,busy=false;
 dialog.innerHTML=`<div class="modal-head"><h2>${t('ค้นหาด้วยบาร์โค้ด')}</h2><button type="button" class="close" id="close-scanner" aria-label="${t('ปิด')}">×</button></div><p>${t('ถ่ายบาร์โค้ดบนกล่องสินค้า หรือเลือกรูปที่เห็นบาร์โค้ดชัดเจน')}</p><div class="scan-actions"><button type="button" class="button" id="scan-camera">${t('เปิดกล้องสแกน')}</button><label class="button secondary scan-file">${t('ถ่ายภาพ / เลือกรูป')}<input id="scan-file" type="file" accept="image/*" capture="environment"></label></div><video id="scan-video" muted playsinline hidden></video><p id="scan-status" role="status" aria-live="polite">${t('ค้นหาจากบาร์โค้ดที่ร้านบันทึกไว้ รูปสินค้าอย่างเดียวจะยังค้นหาไม่ได้')}</p>`;
 const video=dialog.querySelector('video'),status=dialog.querySelector('#scan-status'),camera=dialog.querySelector('#scan-camera'),fileInput=dialog.querySelector('#scan-file');
 const message=text=>{if(!closed)status.textContent=t(text);};
 const stop=()=>{controls?.stop();controls=null;stream?.getTracks().forEach(track=>track.stop());stream=null;video.srcObject=null;video.hidden=true;};
 const cleanup=()=>{closed=true;stop();dialog.removeEventListener('close',cleanup);window.removeEventListener('hashchange',close);};
 const close=()=>dialog.close();
 const found=result=>{if(closed)return;const code=String(result.getText()).trim();if(!code||code.length>150){message('บาร์โค้ดนี้ไม่รองรับ กรุณาลองใหม่');return;}dialog.close();location.hash='/products?barcode='+encodeURIComponent(code);};
 dialog.addEventListener('close',cleanup);window.addEventListener('hashchange',close);dialog.querySelector('#close-scanner').onclick=close;
 camera.onclick=async()=>{
  if(busy)return;busy=true;camera.disabled=true;stop();message('กำลังเปิดกล้อง…');
  try{
   if(!navigator.mediaDevices?.getUserMedia)throw new Error('camera');
   const lib=await loadReader();if(closed)return;
   stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
   if(closed){stop();return;}video.hidden=false;
   controls=await new lib.BrowserMultiFormatReader().decodeFromStream(stream,video,(result,error,activeControls)=>{if(result){activeControls.stop();found(result);}});
   if(closed){stop();return;}message('เล็งกล้องให้เห็นบาร์โค้ดครบทั้งแถบ');
  }catch{stop();message('เปิดกล้องไม่ได้ กรุณาอนุญาตกล้อง หรือเลือกไฟล์รูปแทน');}finally{busy=false;if(!closed)camera.disabled=false;}
 };
 fileInput.onchange=async()=>{
  const file=fileInput.files[0];if(!file)return;stop();
  if(!file.type.startsWith('image/')){message('กรุณาเลือกไฟล์รูปภาพ');fileInput.value='';return;}
  if(file.size>10*1024*1024){message('รูปภาพต้องมีขนาดไม่เกิน 10 MB');fileInput.value='';return;}
  fileInput.disabled=true;camera.disabled=true;message('กำลังอ่านบาร์โค้ด…');
  try{
   const lib=await loadReader();const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});
   if(closed)return;
   const image=new Image();image.src=data;await image.decode();
   if(closed)return;const result=await new lib.BrowserMultiFormatReader().decodeFromImageElement(image);found(result);
  }catch{message('ไม่พบบาร์โค้ด กรุณาถ่ายให้ชัดและเห็นบาร์โค้ดครบทั้งแถบ');}finally{fileInput.value='';if(!closed){fileInput.disabled=false;camera.disabled=false;}}
 };
 dialog.showModal();
}
