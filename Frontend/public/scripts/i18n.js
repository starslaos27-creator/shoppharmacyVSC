import {translations} from './translations.js';
export const languages={th:'ไทย',lo:'ລາວ',en:'English','zh-CN':'中文'};
let language='th';
try{const saved=localStorage.getItem('sabai-language');if(saved in languages)language=saved;}catch{}
export const getLanguage=()=>language;
const index={lo:1,en:2,'zh-CN':3};
const entries=new Map(translations.map(row=>[row[0],row]));
const pattern=new RegExp([...entries.keys()].sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
export function translateText(text,lang=language){return lang==='th'?String(text):String(text).replace(pattern,key=>entries.get(key)[index[lang]]||key);}
export function languagePicker(){return `<label class="language-picker" translate="no"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z"/></svg><select id="site-language" aria-label="Language / ภาษา">${Object.entries(languages).map(([value,label])=>`<option value="${value}" ${language===value?'selected':''}>${label}</option>`).join('')}</select></label>`;}
const originals=new WeakMap();
const ignored='script,style,textarea,[translate="no"],.prose,.review p';
function convert(node,key,read,write){
 let record=originals.get(node);if(!record){record={};originals.set(node,record);}
 const current=read();let pair=record[key];
 if(!pair||current!==pair.output)pair=record[key]={source:current,output:current};
 const next=translateText(pair.source);pair.output=next;if(next!==current)write(next);
}
let observer;
function applyLanguage(){
 observer?.disconnect();
 document.documentElement.lang=language;
 const picker=document.querySelector('#site-language');if(picker)picker.value=language;
 // Keep the original values of category/status options when their labels change.
 document.querySelectorAll('option:not([value])').forEach(el=>el.setAttribute('value',el.textContent));
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let node;
 while((node=walker.nextNode())){if(node.parentElement?.closest(ignored))continue;const target=node;convert(target,'text',()=>target.data,value=>target.data=value);}
 for(const el of document.querySelectorAll('[placeholder],[aria-label],img[alt]')){
  if(el.closest(ignored))continue;
  for(const name of ['placeholder','aria-label','alt'])if(el.hasAttribute(name))convert(el,name,()=>el.getAttribute(name),value=>el.setAttribute(name,value));
 }
 convert(document.head,'title',()=>document.title,value=>document.title=value);
 // Editorial body text is kept intact when no reviewed translation is available.
 for(const prose of document.querySelectorAll('.prose')){
  let note=prose.previousElementSibling;
  if(!note?.classList.contains('original-language-note')){note=document.createElement('p');note.className='original-language-note';note.setAttribute('translate','no');prose.before(note);}
  note.hidden=language==='th';note.textContent={th:'',lo:'ເນື້ອຫາສະບັບຕົ້ນສະບັບ: ພາສາໄທ',en:'Original article content: Thai','zh-CN':'文章原文：泰语'}[language];
 }
 observer?.observe(document.body,{subtree:true,childList:true,characterData:true});
}
export function startLanguages(){
 observer=new MutationObserver(applyLanguage);applyLanguage();
 document.addEventListener('change',event=>{
  if(event.target.id!=='site-language'||!(event.target.value in languages))return;
  language=event.target.value;try{localStorage.setItem('sabai-language',language);}catch{}
  applyLanguage();
 });
}
