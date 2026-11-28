import {db,content} from '../src/db.js';
import {healthArticles} from '../src/health-articles.js';
db.exec('BEGIN IMMEDIATE');
try{const existing=content('articles');let id=Math.max(0,...existing.map(a=>a.id));for(const article of healthArticles){if(existing.some(a=>a.key===article.key))continue;db.prepare('INSERT INTO content VALUES(?,?,?)').run('articles',++id,JSON.stringify(article));}db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}finally{db.close();}
