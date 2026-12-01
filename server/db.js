// Oddiy, tez va bog'liqliksiz JSON-baza (xotirada, 2 soniyada bir marta atomik yoziladi)
const fs = require('fs'), path = require('path');
const DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
try { fs.mkdirSync(DIR, { recursive: true }); } catch {}
const FILE = path.join(DIR, 'db.json');
let db = { users: {}, admins: {}, plays: {}, tables: {}, charges: {} };
try { db = Object.assign(db, JSON.parse(fs.readFileSync(FILE, 'utf8'))); } catch {}
let dirty = false;
function save() {
  if (!dirty) return; dirty = false;
  const tmp = FILE + '.tmp';
  fs.writeFile(tmp, JSON.stringify(db), e => { if (!e) fs.rename(tmp, FILE, () => {}); });
}
setInterval(save, 2000).unref();
const touch = () => { dirty = true; };
function user(id) {
  id = String(id);
  if (!db.users[id]) { db.users[id] = { id, name: 'Foydalanuvchi ' + id, username: '', photo: '', score: 0, hearts: 5, kisses: 0, games: 0, premium: false, pass: 0, ceo: false, ban: 0, joined: Date.now() }; touch(); }
  return db.users[id];
}
function replaceAll(o) { for (const k of Object.keys(db)) delete db[k]; Object.assign(db, { users: {}, admins: {}, plays: {}, tables: {}, charges: {} }, o); dirty = true; save(); }
const find = id => db.users[String(id)];
process.on('SIGINT', () => { try { fs.writeFileSync(FILE, JSON.stringify(db)); } catch {} process.exit(0); });
process.on('SIGTERM', () => { try { fs.writeFileSync(FILE, JSON.stringify(db)); } catch {} process.exit(0); });
module.exports = { db, touch, user, find, save, replaceAll, FILE, DIR };
