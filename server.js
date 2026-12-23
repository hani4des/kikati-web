'use strict';
/* KIKATI - كيكتي | خادم Node.js - البيانات في Turso عند ضبط متغيراتها، وإلا في ملف محلي */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const PUBLIC = path.join(ROOT, 'public');
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const UPLOAD_DIR = path.join(PUBLIC, 'assets', 'images', 'uploads');
const PORT = process.env.PORT || 3000;
const TURSO_URL = process.env.TURSO_DATABASE_URL || '';
const TURSO_TOKEN = process.env.TURSO_AUTH_TOKEN || '';
const USE_TURSO = Boolean(TURSO_URL && TURSO_TOKEN);

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const uid = () => crypto.randomBytes(8).toString('hex');
const now = () => new Date().toISOString();

function seed() {
  return {
    admin: null, // {salt, hash}
    settings: {
      siteName: 'كيكتي', siteNameEn: 'KIKATI', tagline: 'كيكة دخن... لذة طبيعية وفوائد تدوم',
      phone: '0566449774', whatsapp: '966566449774', email: 'order@kikaty.com',
      address: 'المملكة العربية السعودية', hours: 'يوميًا من 9 صباحًا حتى 10 مساءً',
      instagram: '', tiktok: '', x: '', deliveryFee: 15, freeDeliveryOver: 150,
      seoTitle: 'كيكتي KIKATI | كيكة الدخن بالتمر واللوتس والنوتيلا والجالكسي',
      seoDescription: 'كيكتي - كيكة دخن طبيعية وصحية بنكهات التمر واللوتس والنوتيلا والجالكسي. اطلب الآن عبر واتساب.',
      announcement: 'توصيل مجاني للطلبات فوق 150 ريال 🚚',
      welcomeTitle: 'أهلًا بك في كيكتي 🍰',
      welcomeText: 'كيكة دخن طبيعية وصحية بنكهات تليق بذوقك، جرّبها اليوم واستمتع بلذة تدوم.',
      welcomeCode: 'KIKATI10'
    },
    sections: {
      heroTitle: 'كيكة دخن تليق بذوقك', heroSubtitle: 'لذة طبيعية... وفوائد تدوم',
      heroText: 'كيكة دخن صحية بمكونات طبيعية، بنكهات التمر واللوتس والنوتيلا والجالكسي. طعم أصيل وفائدة متكاملة لكل الأوقات.',
      aboutTitle: 'حكاية كيكتي', aboutText: 'بدأت كيكتي من شغف بسيط: أن نقدّم كيكة تجمع بين الطعم الشهي والفائدة الصحية. اخترنا الدخن لأنه غني بالألياف والمعادن وخالٍ من الجلوتين، وأضفنا له نكهات محبوبة مثل التمر واللوتس والنوتيلا والجالكسي، لنصنع لكم لذة طبيعية تدوم.',
      aboutImage: 'assets/images/banner-dates-loaf.jpg',
      whyTitle: 'ليش كيكتي؟',
      servicesTitle: 'ماذا نقدّم؟'
    },
    slides: [
      { id: uid(), title: 'كيكة الدخن بالتمر', subtitle: 'لذة طبيعية... وفوائد تدوم', image: 'assets/images/banner-dates-health.jpg', active: true },
      { id: uid(), title: 'كيكة الدخن باللوتس', subtitle: 'مزيج شهي من الدخن الصحي ونكهة اللوتس الغنية', image: 'assets/images/banner-lotus.jpg', active: true },
      { id: uid(), title: 'كيك نوتيلا', subtitle: 'تغميسة نوتيلا الغنية... لذة تفوق التوقعات', image: 'assets/images/banner-nutella.jpg', active: true },
      { id: uid(), title: 'كيكة الدخن بالجالكسي', subtitle: 'لذة صحية... بطعم لا يُقاوم', image: 'assets/images/banner-galaxy.jpg', active: true }
    ],
    products: [
      { id: uid(), name: 'كيكة الدخن بالتمر', category: 'بالتمر', price: 40, oldPrice: 0, image: 'assets/images/banner-dates-round.jpg', description: 'كيكة صحية وغنية بمذاق التمر الطبيعي والدخن المغذي، خيارك اللذيذ لكل الأوقات.', sizes: ['وسط', 'كبير (+15 ريال)'], available: true, featured: true, bestSeller: true, badge: 'الأكثر مبيعًا' },
      { id: uid(), name: 'كيكة الدخن بالتمر - قالب', category: 'بالتمر', price: 40, oldPrice: 0, image: 'assets/images/banner-dates-loaf.jpg', description: 'قالب كيكة دخن بالتمر، غني بالألياف والمعادن، خالٍ من الجلوتين ومناسب للحساسية.', sizes: ['وسط', 'كبير (+15 ريال)'], available: true, featured: true, bestSeller: false, badge: 'صحي' },
      { id: uid(), name: 'كيكة الدخن باللوتس', category: 'باللوتس', price: 40, oldPrice: 0, image: 'assets/images/banner-lotus.jpg', description: 'مزيج شهي من الدخن الصحي ونكهة اللوتس الغنية، مصنوعة بحب من مكونات طبيعية 100%.', sizes: ['وسط', 'كبير (+15 ريال)'], available: true, featured: true, bestSeller: true, badge: 'جديد' },
      { id: uid(), name: 'كيكة الدخن بالنوتيلا', category: 'بالنوتيلا', price: 40, oldPrice: 0, image: 'assets/images/banner-nutella.jpg', description: 'تغميسة نوتيلا الغنية فوق كيكة دخن طرية، لذة تفوق التوقعات ومناسبة لكل المناسبات.', sizes: ['وسط', 'كبير (+15 ريال)'], available: true, featured: true, bestSeller: false, badge: '' },
      { id: uid(), name: 'كيكة الدخن بالجالكسي', category: 'بالجالكسي', price: 40, oldPrice: 0, image: 'assets/images/banner-galaxy.jpg', description: 'لذة صحية بطعم شوكولاتة جالكسي لا يُقاوم، مع قرمشة لذيذة على الوجه.', sizes: ['وسط', 'كبير (+15 ريال)'], available: true, featured: false, bestSeller: true, badge: '' }
    ],
    offers: [
      { id: uid(), title: 'عرض العائلة', text: 'اطلب 3 كيكات واحصل على توصيل مجاني + خصم 10% بكود KIKATI10', image: 'assets/images/banner-dates-health.jpg', active: true, endsAt: '' }
    ],
    coupons: [ { id: uid(), code: 'KIKATI10', percent: 10, active: true } ],
    testimonials: [
      { id: uid(), name: 'أم فهد', text: 'كيكة الدخن بالتمر صارت ضيافتي الرسمية، طعمها أصيل وخفيفة على المعدة.', stars: 5 },
      { id: uid(), name: 'سارة العتيبي', text: 'اللوتس رهيبة! ما توقعت كيكة صحية تكون بهاللذة.', stars: 5 },
      { id: uid(), name: 'أبو لمى', text: 'طلبت بالنوتيلا للمناسبة وخلصت بنفس اليوم، التغليف فخم والتوصيل سريع.', stars: 5 }
    ],
    faqs: [
      { id: uid(), q: 'كيف أطلب؟', a: 'اختر منتجاتك من الموقع وأضفها للسلة، ثم أكمل الطلب وسيصلك تأكيد عبر واتساب، أو تواصل معنا مباشرة على الرقم 0566449774.' },
      { id: uid(), q: 'هل كيكة الدخن خالية من الجلوتين؟', a: 'نعم، الدخن بطبيعته خالٍ من الجلوتين، ومناسب لمن يعانون من حساسية الجلوتين.' },
      { id: uid(), q: 'كم سعر التوصيل؟', a: 'رسوم التوصيل 15 ريال، ومجاني للطلبات فوق 150 ريال.' },
      { id: uid(), q: 'هل يوجد طلبات مناسبات وهدايا؟', a: 'نعم، نوفر كيكات للمناسبات وعلب هدايا، تواصل معنا عبر واتساب للتفاصيل.' }
    ],
    orders: [], messages: [], subscribers: [], activity: []
  };
}

let db, dbMtime = 0, turso = null, saveQueue = Promise.resolve();
if (USE_TURSO) {
  db = seed(); // تُستبدل ببيانات Turso عند بدء التشغيل في initStorage
} else {
  try {
    db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    dbMtime = fs.statSync(DB_FILE).mtimeMs;
  } catch { db = seed(); save(); }
}
function save() {
  if (turso) {
    const snapshot = JSON.stringify(db);
    saveQueue = saveQueue
      .then(() => turso.execute({
        sql: 'INSERT INTO kikati_store (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
        args: ['db', snapshot]
      }))
      .catch(e => console.error('⚠️ تعذر الحفظ في Turso:', e.message));
    return saveQueue;
  }
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DB_FILE);
  try { dbMtime = fs.statSync(DB_FILE).mtimeMs; } catch {}
  return Promise.resolve();
}
const flushSave = () => saveQueue;
/* الاتصال بـ Turso وتحميل البيانات قبل استقبال أي طلب */
async function initStorage() {
  if (!USE_TURSO) {
    if (!db.admin && process.env.ADMIN_PASSWORD) setAdminPassword(process.env.ADMIN_PASSWORD);
    return;
  }
  const { createClient } = require('@libsql/client');
  turso = createClient({ url: TURSO_URL, authToken: TURSO_TOKEN });
  await turso.execute('CREATE TABLE IF NOT EXISTS kikati_store (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
  const rs = await turso.execute({ sql: 'SELECT value FROM kikati_store WHERE key = ?', args: ['db'] });
  if (rs.rows.length) {
    db = { ...seed(), ...JSON.parse(rs.rows[0].value) };
    console.log('☁️ تم تحميل البيانات من Turso');
  } else {
    db = seed();
    await save();
    console.log('☁️ قاعدة Turso جديدة، تم زرع البيانات الافتراضية');
  }
  if (!db.admin && process.env.ADMIN_PASSWORD) { setAdminPassword(process.env.ADMIN_PASSWORD); await flushSave(); }
}
/* إذا عُدّل ملف قاعدة البيانات من خارج الخادم (مثل ملف إعادة تعيين كلمة المرور)
   نعيد تحميله حتى يعمل التعديل حتى لو الخادم شغال */
function reloadIfChanged() {
  if (USE_TURSO) return;
  try {
    const m = fs.statSync(DB_FILE).mtimeMs;
    if (m > dbMtime + 1) {
      db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      dbMtime = m;
    }
  } catch {}
}
function log(action) {
  db.activity.unshift({ id: uid(), action, at: now() });
  db.activity = db.activity.slice(0, 100);
}

/* ---------- كلمات المرور والجلسات ---------- */
function hashPassword(pw, salt) { return crypto.scryptSync(pw, salt, 64).toString('hex'); }
function setAdminPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  db.admin = { salt, hash: hashPassword(pw, salt) }; save();
}
function checkPassword(pw) {
  if (!db.admin || typeof pw !== 'string') return false;
  const h = Buffer.from(hashPassword(pw, db.admin.salt), 'hex');
  const s = Buffer.from(db.admin.hash, 'hex');
  return h.length === s.length && crypto.timingSafeEqual(h, s);
}
const sessions = new Map();
function newSession(res) {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, Date.now() + 1000 * 60 * 60 * 12);
  res.setHeader('Set-Cookie', `kikati_session=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${60 * 60 * 12}`);
}
function isAuthed(req) {
  const m = /(?:^|;\s*)kikati_session=([a-f0-9]+)/.exec(req.headers.cookie || '');
  if (!m) return false;
  const exp = sessions.get(m[1]);
  if (!exp || exp < Date.now()) { sessions.delete(m[1]); return false; }
  return true;
}
const loginAttempts = new Map();

/* ---------- أدوات HTTP ---------- */
function sendJson(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > 12 * 1024 * 1024) { reject(new Error('too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch { reject(new Error('bad json')); } });
    req.on('error', reject);
  });
}
const clean = (v, max = 500) => String(v ?? '').trim().slice(0, max);
const num = v => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? n : 0; };

function publicData() {
  return {
    settings: db.settings, sections: db.sections,
    slides: db.slides.filter(s => s.active !== false),
    products: db.products.filter(p => p.available !== false),
    offers: db.offers.filter(o => o.active !== false),
    testimonials: db.testimonials, faqs: db.faqs
  };
}
function adminData() {
  const { admin, ...rest } = db; return rest;
}

/* ---------- الطلبات ---------- */
function createOrder(body) {
  const items = Array.isArray(body.items) ? body.items : [];
  if (!items.length) throw new Error('السلة فارغة');
  const lines = []; let subtotal = 0;
  for (const it of items.slice(0, 50)) {
    const p = db.products.find(x => x.id === it.id && x.available !== false);
    if (!p) continue;
    const qty = Math.min(99, Math.max(1, parseInt(it.qty) || 1));
    const size = clean(it.size, 60);
    const extra = /\+(\d+(?:\.\d+)?)/.exec(size); // حجم كبير (+15 ريال)
    const unit = p.price + (extra ? Number(extra[1]) : 0);
    lines.push({ id: p.id, name: p.name, size, qty, unit, total: unit * qty });
    subtotal += unit * qty;
  }
  if (!lines.length) throw new Error('لا توجد منتجات صالحة في السلة');
  let discount = 0, couponCode = '';
  const code = clean(body.coupon, 40).toUpperCase();
  if (code) {
    const c = db.coupons.find(x => x.active !== false && String(x.code).toUpperCase() === code);
    if (c) { discount = Math.round(subtotal * num(c.percent)) / 100; couponCode = code; }
  }
  const deliveryFee = subtotal - discount >= num(db.settings.freeDeliveryOver) ? 0 : num(db.settings.deliveryFee);
  const order = {
    id: 'K' + Date.now().toString(36).toUpperCase(), at: now(), status: 'جديد',
    customer: { name: clean(body.name, 80), phone: clean(body.phone, 30), city: clean(body.city, 60), address: clean(body.address, 200), notes: clean(body.notes, 300), method: clean(body.method, 30) || 'توصيل' },
    items: lines, subtotal, discount, coupon: couponCode, deliveryFee,
    total: subtotal - discount + deliveryFee
  };
  if (!order.customer.name || !order.customer.phone) throw new Error('الاسم ورقم الجوال مطلوبان');
  db.orders.unshift(order); save();
  return order;
}

/* ---------- الخادم ---------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };

const server = http.createServer(async (req, res) => {
  reloadIfChanged();
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  try {
    if (p === '/api/site' && req.method === 'GET') return sendJson(res, 200, publicData());

    if (p === '/api/orders' && req.method === 'POST') {
      const order = createOrder(await readBody(req));
      await flushSave();
      return sendJson(res, 201, { ok: true, order });
    }
    if (p === '/api/newsletter' && req.method === 'POST') {
      const b = await readBody(req); const email = clean(b.email, 120);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return sendJson(res, 400, { error: 'بريد غير صحيح' });
      if (!db.subscribers.includes(email)) { db.subscribers.push(email); save(); }
      return sendJson(res, 200, { ok: true });
    }
    if (p === '/api/contact' && req.method === 'POST') {
      const b = await readBody(req);
      const msg = { id: uid(), at: now(), name: clean(b.name, 80), phone: clean(b.phone, 30), text: clean(b.text, 1000) };
      if (!msg.name || !msg.text) return sendJson(res, 400, { error: 'الاسم والرسالة مطلوبان' });
      db.messages.unshift(msg); save();
      return sendJson(res, 200, { ok: true });
    }

    /* ----- الإدارة ----- */
    if (p === '/api/admin/status' && req.method === 'GET')
      return sendJson(res, 200, { needsSetup: !db.admin, authed: isAuthed(req) });

    if (p === '/api/admin/setup' && req.method === 'POST') {
      if (db.admin) return sendJson(res, 403, { error: 'تم إعداد كلمة المرور مسبقًا' });
      const b = await readBody(req);
      if (String(b.password || '').length < 8) return sendJson(res, 400, { error: 'كلمة المرور 8 أحرف على الأقل' });
      setAdminPassword(String(b.password)); log('إعداد كلمة مرور الإدارة لأول مرة'); save();
      newSession(res); return sendJson(res, 200, { ok: true });
    }
    if (p === '/api/admin/login' && req.method === 'POST') {
      const ip = req.socket.remoteAddress || '?';
      const rec = loginAttempts.get(ip) || { n: 0, until: 0 };
      if (rec.until > Date.now()) return sendJson(res, 429, { error: 'محاولات كثيرة، انتظر قليلًا ثم حاول' });
      const b = await readBody(req);
      if (!checkPassword(String(b.password || ''))) {
        rec.n++; if (rec.n >= 5) { rec.until = Date.now() + 5 * 60 * 1000; rec.n = 0; }
        loginAttempts.set(ip, rec);
        return sendJson(res, 401, { error: 'كلمة المرور غير صحيحة' });
      }
      loginAttempts.delete(ip); newSession(res);
      return sendJson(res, 200, { ok: true });
    }
    if (p.startsWith('/api/admin/')) {
      if (!isAuthed(req)) return sendJson(res, 401, { error: 'سجّل الدخول أولًا' });
      if (p === '/api/admin/logout' && req.method === 'POST') {
        res.setHeader('Set-Cookie', 'kikati_session=; HttpOnly; Path=/; Max-Age=0');
        return sendJson(res, 200, { ok: true });
      }
      if (p === '/api/admin/data' && req.method === 'GET') return sendJson(res, 200, adminData());
      if (p === '/api/admin/data' && req.method === 'PUT') {
        const b = await readBody(req);
        for (const key of ['settings', 'sections']) if (b[key] && typeof b[key] === 'object') db[key] = { ...db[key], ...b[key] };
        for (const key of ['slides', 'products', 'offers', 'coupons', 'testimonials', 'faqs'])
          if (Array.isArray(b[key])) db[key] = b[key].slice(0, 500);
        log('حفظ تعديلات محتوى الموقع'); save(); await flushSave();
        return sendJson(res, 200, { ok: true });
      }
      if (p === '/api/admin/order' && req.method === 'PATCH') {
        const b = await readBody(req);
        const o = db.orders.find(x => x.id === b.id);
        if (!o) return sendJson(res, 404, { error: 'الطلب غير موجود' });
        if (b.status) o.status = clean(b.status, 30);
        log(`تغيير حالة الطلب ${o.id} إلى ${o.status}`); save();
        return sendJson(res, 200, { ok: true, order: o });
      }
      if (p === '/api/admin/order' && req.method === 'DELETE') {
        const b = await readBody(req);
        db.orders = db.orders.filter(x => x.id !== b.id); log('حذف طلب'); save();
        return sendJson(res, 200, { ok: true });
      }
      if (p === '/api/admin/upload' && req.method === 'POST') {
        const b = await readBody(req);
        const m = /^data:image\/(png|jpe?g|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(b.dataUrl || ''));
        if (!m) return sendJson(res, 400, { error: 'صيغة الصورة غير مدعومة (PNG أو JPG أو WEBP)' });
        const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
        const name = `${Date.now()}-${uid()}.${ext}`;
        fs.writeFileSync(path.join(UPLOAD_DIR, name), Buffer.from(m[2], 'base64'));
        log('رفع صورة جديدة'); save();
        return sendJson(res, 200, { ok: true, path: `assets/images/uploads/${name}` });
      }
      if (p === '/api/admin/change-password' && req.method === 'POST') {
        const b = await readBody(req);
        if (!checkPassword(String(b.current || ''))) return sendJson(res, 401, { error: 'كلمة المرور الحالية غير صحيحة' });
        if (String(b.next || '').length < 8) return sendJson(res, 400, { error: 'كلمة المرور الجديدة 8 أحرف على الأقل' });
        setAdminPassword(String(b.next)); log('تغيير كلمة مرور الإدارة'); save();
        return sendJson(res, 200, { ok: true });
      }
      if (p === '/api/admin/backup' && req.method === 'GET') return sendJson(res, 200, adminData());
      if (p === '/api/admin/restore' && req.method === 'POST') {
        const b = await readBody(req);
        if (!b || !Array.isArray(b.products) || !b.settings) return sendJson(res, 400, { error: 'ملف نسخة غير صالح' });
        const admin = db.admin;
        db = { ...seed(), ...b, admin }; log('استعادة نسخة احتياطية'); save();
        return sendJson(res, 200, { ok: true });
      }
      return sendJson(res, 404, { error: 'غير موجود' });
    }
    if (p.startsWith('/api/')) return sendJson(res, 404, { error: 'غير موجود' });

    /* ----- ملفات ثابتة ----- */
    let file = p === '/' ? '/index.html' : decodeURIComponent(p);
    const full = path.normalize(path.join(PUBLIC, file));
    if (!full.startsWith(PUBLIC)) { res.writeHead(403); return res.end('Forbidden'); }
    fs.readFile(full, (err, data) => {
      if (err) { res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end('<h1 style="font-family:sans-serif;text-align:center;margin-top:20vh">الصفحة غير موجودة 🍰<br><a href="/">عودة للرئيسية</a></h1>'); }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream', 'Cache-Control': full.endsWith('.html') ? 'no-cache' : 'public, max-age=86400' });
      res.end(data);
    });
  } catch (e) {
    sendJson(res, 400, { error: e.message || 'حدث خطأ' });
  }
});

initStorage()
  .then(() => server.listen(PORT, () => console.log(`🍰 موقع كيكتي يعمل على http://localhost:${PORT}  |  لوحة التحكم: http://localhost:${PORT}/admin.html  |  التخزين: ${USE_TURSO ? 'Turso ☁️' : 'ملف محلي'}`)))
  .catch(e => { console.error('❌ تعذر الاتصال بقاعدة البيانات:', e.message); process.exit(1); });
