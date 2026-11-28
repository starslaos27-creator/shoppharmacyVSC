import { db } from '../src/db.js';
import { hashPassword } from '../src/auth.js';
const email=process.env.ADMIN_EMAIL?.trim().toLowerCase(), password=process.env.ADMIN_PASSWORD;
if (!email || !password || password.length<12) { console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) in .env, then run npm run admin. Remove ADMIN_PASSWORD afterwards.'); process.exit(1); }
db.prepare("INSERT INTO users(email,name,phone,password,role) VALUES(?,?,?,?, 'admin') ON CONFLICT(email) DO UPDATE SET role='admin',password=excluded.password").run(email,'ผู้ดูแลร้าน','',hashPassword(password));
console.log('Administrator created. Sign in with the configured email.');
