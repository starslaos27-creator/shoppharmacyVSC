import { scryptSync, randomBytes, timingSafeEqual, createHash } from 'node:crypto';
export function hashPassword(password) { const salt=randomBytes(16).toString('hex'); return salt+':'+scryptSync(password,salt,64).toString('hex'); }
export function checkPassword(password,stored) { const [salt,key]=stored.split(':'); const actual=scryptSync(password,salt,64); return timingSafeEqual(actual,Buffer.from(key,'hex')); }
export const token = ()=>randomBytes(32).toString('hex');
export const digest = value=>createHash('sha256').update(value).digest('hex');
export const publicUser = u=>({id:u.id,name:u.name,email:u.email,phone:u.phone,address:u.address,role:u.role});
