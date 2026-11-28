import { db, content } from '../src/db.js';
import { categories } from '../src/seed.js';
const aliases = {'ยาสามัญ':['ยาสามัญประจำบ้าน'],'วิตามินและอาหารเสริม':['วิตามิน & อาหารเสริม']};
db.exec('BEGIN IMMEDIATE');
try {
  const existing=content('categories');
  let id=Math.max(0,...existing.map(c=>c.id));
  const added=[];
  for(const name of categories){
    if(existing.some(c=>[name,...(aliases[name]||[])].includes(c.name)))continue;
    db.prepare('INSERT INTO content(kind,id,data) VALUES(?,?,?)').run('categories',++id,JSON.stringify({name}));
    existing.push({id,name});added.push(name);
  }
  db.exec('COMMIT');console.log(JSON.stringify({added}));
} catch(error){db.exec('ROLLBACK');throw error;} finally{db.close();}
