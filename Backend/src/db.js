import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { categories, products } from './seed.js';
import { productImages } from './product-images.js';
import { healthArticles } from './health-articles.js';
const base = dirname(fileURLToPath(import.meta.url));
const file = process.env.DB_PATH || resolve(base, '../data/store.sqlite');
mkdirSync(dirname(file), { recursive: true });
export const db = new DatabaseSync(file);
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, phone TEXT NOT NULL, password TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'customer', address TEXT NOT NULL DEFAULT '', created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS resets(token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY, data TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), data TEXT NOT NULL, created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS reviews(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), product_id INTEGER NOT NULL REFERENCES products(id), rating INTEGER NOT NULL, comment TEXT NOT NULL, created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE(user_id,product_id));
CREATE TABLE IF NOT EXISTS content(kind TEXT NOT NULL, id INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY(kind,id));
CREATE TABLE IF NOT EXISTS slips(order_id INTEGER PRIMARY KEY REFERENCES orders(id), mime TEXT NOT NULL, data BLOB NOT NULL);
`);
if (!db.prepare('SELECT id FROM products LIMIT 1').get()) {
  const stmt=db.prepare('INSERT INTO products(id,data) VALUES(?,?)');
  for (const p of products) stmt.run(p.id,JSON.stringify(p));
  categories.forEach((name,i)=>db.prepare('INSERT INTO content VALUES(?,?,?)').run('categories',i+1,JSON.stringify({name})));
  healthArticles.forEach((article,i)=>db.prepare('INSERT INTO content VALUES(?,?,?)').run('articles',i+3,JSON.stringify(article)));
  db.prepare('INSERT INTO content VALUES(?,?,?)').run('coupons',1,JSON.stringify({code:'SABAI10',percent:10,min:500,active:true}));
  db.prepare('INSERT INTO content VALUES(?,?,?)').run('promotions',1,JSON.stringify({title:'เริ่มต้นดูแลตัวเอง ในราคาที่สบายใจ',body:'รับส่วนลด 10% เมื่อซื้อครบ 500 บาท ใช้โค้ด SABAI10',active:true}));
  db.prepare('INSERT INTO content VALUES(?,?,?)').run('articles',1,JSON.stringify({title:'เตรียมข้อมูลให้พร้อม ก่อนปรึกษาเภสัชกร',body:'จดชื่อยาและผลิตภัณฑ์ที่ใช้อยู่ ประวัติการแพ้ และเรื่องที่ต้องการสอบถาม เพื่อใช้พูดคุยกับเภสัชกรประจำร้าน',active:true}));
  db.prepare('INSERT INTO content VALUES(?,?,?)').run('articles',2,JSON.stringify({title:'รู้จักฉลากผลิตภัณฑ์ของคุณ',body:'เมื่อได้รับสินค้า ตรวจสอบชื่อผลิตภัณฑ์ บรรจุภัณฑ์ และวันหมดอายุ หากมีข้อสงสัยเกี่ยวกับฉลาก ให้ติดต่อร้านเพื่อขอข้อมูลเพิ่มเติม',active:true}));
}
// Populate blank demo entries with local product photos. An administrator's
// explicitly configured image is never overwritten.
const updateProductImage = db.prepare('UPDATE products SET data=? WHERE id=?');
for (const row of db.prepare('SELECT id,data FROM products').all()) {
  const product = JSON.parse(row.data);
  if ([1,2].includes(product.id) && product.image.startsWith('/assets/products/')) {
    product.image = '';
    updateProductImage.run(JSON.stringify(product), product.id);
  } else if (!product.image && productImages[product.id]) {
    product.image = productImages[product.id];
    updateProductImage.run(JSON.stringify(product), product.id);
  }
}
export const getProduct = id => { const row=db.prepare('SELECT data FROM products WHERE id=? AND active=1').get(id); return row?JSON.parse(row.data):null; };
export const content = kind => db.prepare('SELECT id,data FROM content WHERE kind=? ORDER BY id').all(kind).map(r=>({ ...JSON.parse(r.data),id:r.id }));
