'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => `${Number(n).toLocaleString('ar-SA')} ر.س`;
const uid = () => Math.random().toString(16).slice(2, 10);

let DB = null, tab = 'dashboard', needsSetup = false;

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 3400);
}
function dirty() { $('#dirtyHint').hidden = false; }
async function api(path, opts = {}) {
  const res = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...opts });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'حدث خطأ');
  return data;
}

/* ---------- الدخول ---------- */
async function init() {
  const st = await api('/api/admin/status');
  needsSetup = st.needsSetup;
  if (st.authed) return enterPanel();
  if (needsSetup) {
    $('#authTitle').textContent = 'أهلًا بك في كيكتي 🍰';
    $('#authHint').textContent = 'هذه أول مرة: أنشئ كلمة مرور قوية للوحة التحكم واحفظها في مكان آمن';
    $('#authPassword2').hidden = false;
    $('#authBtn').textContent = 'إنشاء كلمة المرور والدخول';
  }
}
$('#authForm').addEventListener('submit', async ev => {
  ev.preventDefault();
  const pw = $('#authPassword').value;
  try {
    if (needsSetup) {
      if (pw !== $('#authPassword2').value) throw new Error('كلمتا المرور غير متطابقتين');
      await api('/api/admin/setup', { method: 'POST', body: JSON.stringify({ password: pw }) });
    } else {
      await api('/api/admin/login', { method: 'POST', body: JSON.stringify({ password: pw }) });
    }
    enterPanel();
  } catch (e) { $('#authErr').textContent = e.message; }
});
async function enterPanel() {
  DB = await api('/api/admin/data');
  $('#authScreen').hidden = true; $('#panel').hidden = false;
  render();
}
$('#logoutBtn').onclick = async () => { await api('/api/admin/logout', { method: 'POST' }); location.reload(); };
$('#menuBtn').onclick = () => $('#sidebar').classList.toggle('on');

/* ---------- الحفظ ---------- */
$('#saveBtn').onclick = async () => {
  const btn = $('#saveBtn'); btn.disabled = true; btn.textContent = 'جارٍ الحفظ...';
  try {
    await api('/api/admin/data', { method: 'PUT', body: JSON.stringify({
      settings: DB.settings, sections: DB.sections, slides: DB.slides, products: DB.products,
      offers: DB.offers, coupons: DB.coupons, testimonials: DB.testimonials, faqs: DB.faqs
    })});
    $('#dirtyHint').hidden = true;
    toast('تم حفظ كل التعديلات، وظهرت في الموقع مباشرة ✅');
  } catch (e) { toast(e.message); }
  btn.disabled = false; btn.textContent = '💾 حفظ كل التعديلات';
};

/* ---------- التنقل ---------- */
const TITLES = { dashboard:'نظرة عامة', products:'المنتجات', slides:'شرائح الواجهة والبنرات', offers:'العروض والكوبونات', content:'محتوى الصفحات', social:'الآراء والأسئلة الشائعة', orders:'الطلبات', messages:'الرسائل والمشتركون', settings:'الإعدادات والتواصل', backup:'النسخ الاحتياطي والأمان' };
$$('#tabs button').forEach(b => b.onclick = () => {
  tab = b.dataset.tab;
  $$('#tabs button').forEach(x => x.classList.toggle('on', x === b));
  $('#sidebar').classList.remove('on');
  render();
});
function render() {
  $('#tabTitle').textContent = TITLES[tab];
  $('#pendingBadge').textContent = DB.orders.filter(o => o.status === 'جديد').length || '';
  ({ dashboard: vDashboard, products: () => vCollection('products'), slides: () => vCollection('slides'),
     offers: vOffers, content: vContent, social: vSocial, orders: vOrders,
     messages: vMessages, settings: vSettings, backup: vBackup })[tab]();
}

/* ---------- نظرة عامة ---------- */
function vDashboard() {
  const valid = DB.orders.filter(o => o.status !== 'ملغي');
  const revenue = valid.reduce((a, o) => a + o.total, 0);
  const pending = DB.orders.filter(o => o.status === 'جديد').length;
  const days = [...Array(7)].map((_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const key = d.toDateString();
    const sum = valid.filter(o => new Date(o.at).toDateString() === key).reduce((a, o) => a + o.total, 0);
    return { label: d.toLocaleDateString('ar-SA', { weekday: 'short' }), sum };
  });
  const max = Math.max(...days.map(d => d.sum), 1);
  $('#tabBody').innerHTML = `
    <div class="stats">
      <div class="stat"><span>🧾</span><b>${DB.orders.length}</b><small>إجمالي الطلبات</small></div>
      <div class="stat"><span>💰</span><b>${money(revenue)}</b><small>إجمالي المبيعات</small></div>
      <div class="stat"><span>⏳</span><b>${pending}</b><small>طلبات جديدة بانتظارك</small></div>
      <div class="stat"><span>🍰</span><b>${DB.products.length}</b><small>منتج في المتجر</small></div>
      <div class="stat"><span>✉️</span><b>${DB.messages.length}</b><small>رسالة من العملاء</small></div>
      <div class="stat"><span>📩</span><b>${DB.subscribers.length}</b><small>مشترك في النشرة</small></div>
    </div>
    <div class="card"><h3>📈 مبيعات آخر 7 أيام</h3>
      <div class="chart">${days.map(d => `
        <div class="bar-wrap"><b>${d.sum ? money(d.sum) : ''}</b>
        <div class="bar" style="height:${Math.max(4, d.sum / max * 100)}%"></div><small>${d.label}</small></div>`).join('')}
      </div>
    </div>
    <div class="card"><h3>🧾 أحدث الطلبات</h3>${ordersTable(DB.orders.slice(0, 6), false) || '<p class="empty">لا توجد طلبات بعد</p>'}</div>
    <div class="card"><h3>🕐 آخر النشاطات</h3>
      <ul class="activity">${DB.activity.slice(0, 10).map(a => `<li><b>${esc(a.action)}</b> — ${new Date(a.at).toLocaleString('ar-SA')}</li>`).join('') || '<li>لا نشاطات بعد</li>'}</ul>
    </div>`;
}

/* ---------- محرر المجموعات العام ---------- */
const FIELDS = {
  products: { title: 'منتج', add: 'إضافة منتج جديد', blank: () => ({ id: uid(), name: 'منتج جديد', category: '', price: 40, oldPrice: 0, image: 'assets/images/banner-dates-round.jpg', description: '', sizes: ['وسط', 'كبير (+15 ريال)'], available: true, featured: false, bestSeller: false, badge: '' }),
    fields: [
      ['name','اسم المنتج','text'],['category','التصنيف','text'],['price','السعر (ريال)','number'],['oldPrice','السعر قبل الخصم (0 = بدون)','number'],
      ['badge','شارة (مثال: الأكثر مبيعًا)','text'],['sizes','الأحجام (افصل بينها بفاصلة)','sizes'],
      ['image','صورة المنتج','image'],['description','الوصف','textarea'],
      ['available','متاح للبيع','check'],['featured','منتج مميز','check'],['bestSeller','الأكثر مبيعًا','check']] },
  slides: { title: 'شريحة', add: 'إضافة شريحة / بنر جديد', blank: () => ({ id: uid(), title: 'عنوان جديد', subtitle: '', image: 'assets/images/banner-lotus.jpg', active: true }),
    fields: [['title','العنوان','text'],['subtitle','النص الفرعي','text'],['image','صورة البنر','image'],['active','ظاهرة في الواجهة','check']] },
  offers: { title: 'عرض', add: 'إضافة عرض جديد', blank: () => ({ id: uid(), title: 'عرض جديد', text: '', image: 'assets/images/banner-dates-health.jpg', active: true, endsAt: '' }),
    fields: [['title','عنوان العرض','text'],['endsAt','ينتهي في (اختياري - يظهر عدّاد)','datetime'],['image','صورة العرض','image'],['text','نص العرض','textarea'],['active','العرض مفعّل','check']] },
  coupons: { title: 'كوبون', add: 'إضافة كوبون خصم', blank: () => ({ id: uid(), code: 'KIKATI', percent: 10, active: true }),
    fields: [['code','كود الخصم','text'],['percent','نسبة الخصم %','number'],['active','الكوبون مفعّل','check']] },
  testimonials: { title: 'رأي عميل', add: 'إضافة رأي عميل', blank: () => ({ id: uid(), name: '', text: '', stars: 5 }),
    fields: [['name','اسم العميل','text'],['stars','عدد النجوم (1-5)','number'],['text','نص الرأي','textarea']] },
  faqs: { title: 'سؤال', add: 'إضافة سؤال شائع', blank: () => ({ id: uid(), q: '', a: '' }),
    fields: [['q','السؤال','text'],['a','الإجابة','textarea']] }
};

function fieldHtml(coll, idx, item, [key, label, type]) {
  const val = item[key];
  const bind = `oninput="setField('${coll}',${idx},'${key}',this)"`;
  if (type === 'check') return `<label class="check"><input type="checkbox" ${val ? 'checked' : ''} onchange="setField('${coll}',${idx},'${key}',this)"> ${label}</label>`;
  if (type === 'textarea') return `<label class="wide">${label}<textarea rows="3" ${bind}>${esc(val)}</textarea></label>`;
  if (type === 'image') return `<label class="wide">${label}<span class="img-field"><span class="row">
      <input value="${esc(val)}" ${bind} placeholder="مسار الصورة أو ارفع صورة جديدة">
      <span class="upload-btn">📤 رفع صورة<input type="file" accept="image/png,image/jpeg,image/webp" onchange="uploadImg('${coll}',${idx},'${key}',this)"></span>
    </span></span></label>`;
  if (type === 'sizes') return `<label>${label}<input value="${esc((val || []).join('، '))}" oninput="setSizes('${coll}',${idx},this)"></label>`;
  if (type === 'datetime') return `<label>${label}<input type="datetime-local" value="${esc(String(val || '').slice(0, 16))}" ${bind}></label>`;
  return `<label>${label}<input type="${type}" value="${esc(val)}" ${bind}></label>`;
}
window.setField = (coll, idx, key, el) => {
  DB[coll][idx][key] = el.type === 'checkbox' ? el.checked : el.type === 'number' ? Number(el.value) : el.value;
  dirty();
};
window.setSizes = (coll, idx, el) => { DB[coll][idx].sizes = el.value.split(/[،,]/).map(s => s.trim()).filter(Boolean); dirty(); };
window.uploadImg = async (coll, idx, key, input) => {
  const file = input.files[0]; if (!file) return;
  if (file.size > 6 * 1024 * 1024) return toast('الصورة أكبر من 6 ميجا، صغّرها أولًا');
  const dataUrl = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(file); });
  try {
    const d = await api('/api/admin/upload', { method: 'POST', body: JSON.stringify({ dataUrl }) });
    DB[coll][idx][key] = d.path; dirty(); render();
    toast('تم رفع الصورة 📸 لا تنسَ حفظ التعديلات');
  } catch (e) { toast(e.message); }
};
window.moveItem = (coll, idx, dir) => {
  const arr = DB[coll], j = idx + dir;
  if (j < 0 || j >= arr.length) return;
  [arr[idx], arr[j]] = [arr[j], arr[idx]]; dirty(); render();
};
window.delItem = (coll, idx) => {
  if (!confirm('متأكد من الحذف؟')) return;
  DB[coll].splice(idx, 1); dirty(); render(); toast('تم الحذف، احفظ التعديلات لتأكيده');
};
window.addItem = coll => { DB[coll].unshift(FIELDS[coll].blank()); dirty(); render(); };

function collectionHtml(coll) {
  const spec = FIELDS[coll];
  return `
    <div class="add-row"><button class="btn" onclick="addItem('${coll}')">➕ ${spec.add}</button></div>
    ${DB[coll].map((item, i) => `
      <div class="item">
        <div class="item-head">
          ${item.image ? `<img src="${esc(item.image)}" alt="">` : ''}
          <b>${esc(item.name || item.title || item.code || item.q || spec.title)}</b>
          <span class="spacer"></span>
          <button class="btn ghost small" onclick="moveItem('${coll}',${i},-1)" title="لأعلى">⬆️</button>
          <button class="btn ghost small" onclick="moveItem('${coll}',${i},1)" title="لأسفل">⬇️</button>
          <button class="btn danger small" onclick="delItem('${coll}',${i})">🗑️ حذف</button>
        </div>
        <div class="form-grid">${spec.fields.map(f => fieldHtml(coll, i, item, f)).join('')}</div>
      </div>`).join('') || '<p class="empty">لا توجد عناصر بعد</p>'}`;
}
function vCollection(coll) { $('#tabBody').innerHTML = collectionHtml(coll); }
function vOffers() {
  $('#tabBody').innerHTML = `<div class="card"><h3>🎁 العروض</h3>${collectionHtml('offers')}</div>
                             <div class="card"><h3>🏷️ كوبونات الخصم</h3>${collectionHtml('coupons')}</div>`;
}
function vSocial() {
  $('#tabBody').innerHTML = `<div class="card"><h3>💬 آراء العملاء</h3>${collectionHtml('testimonials')}</div>
                             <div class="card"><h3>❓ الأسئلة الشائعة</h3>${collectionHtml('faqs')}</div>`;
}

/* ---------- محتوى الصفحات والإعدادات ---------- */
const SECTION_LABELS = { heroTitle:'عنوان الواجهة الرئيسي', heroSubtitle:'العنوان الفرعي', heroText:'نص الواجهة التعريفي', aboutTitle:'عنوان «من نحن»', aboutText:'قصة كيكتي', aboutImage:'صورة «من نحن» (مسار أو رابط)', whyTitle:'عنوان قسم المميزات', servicesTitle:'عنوان قسم «ماذا نقدّم»' };
const SETTING_LABELS = { siteName:'اسم الموقع', siteNameEn:'الاسم بالإنجليزية', tagline:'الشعار النصي', announcement:'شريط الإعلان العلوي', welcomeTitle:'عنوان نافذة الترحيب', welcomeText:'نص نافذة الترحيب', welcomeCode:'كود الخصم في نافذة الترحيب (اتركه فارغًا لإخفائه)', phone:'رقم الهاتف', whatsapp:'رقم واتساب (بالصيغة الدولية بدون +)', email:'البريد الإلكتروني', address:'العنوان', hours:'ساعات العمل', instagram:'رابط إنستغرام', tiktok:'رابط تيك توك', x:'رابط منصة X', deliveryFee:'رسوم التوصيل (ريال)', freeDeliveryOver:'توصيل مجاني للطلبات فوق (ريال)', seoTitle:'عنوان الموقع في محركات البحث', seoDescription:'وصف الموقع في محركات البحث' };

function objectForm(objName, labels) {
  return `<div class="form-grid">${Object.entries(labels).map(([key, label]) => {
    const long = /Text|Description|aboutText/.test(key);
    return long
      ? `<label class="wide">${label}<textarea rows="4" oninput="setObj('${objName}','${key}',this)">${esc(DB[objName][key])}</textarea></label>`
      : `<label>${label}<input type="${typeof DB[objName][key] === 'number' ? 'number' : 'text'}" value="${esc(DB[objName][key])}" oninput="setObj('${objName}','${key}',this)"></label>`;
  }).join('')}</div>`;
}
window.setObj = (obj, key, el) => { DB[obj][key] = el.type === 'number' ? Number(el.value) : el.value; dirty(); };
function vContent() {
  $('#tabBody').innerHTML = `<div class="card"><h3>📝 نصوص الواجهة وصفحة «من نحن»</h3>${objectForm('sections', SECTION_LABELS)}
    <p style="color:var(--muted);margin-top:1rem">💡 لتغيير صورة «من نحن» ارفع صورة من تبويب المنتجات أو الشرائح ثم انسخ مسارها هنا، أو ضع رابط صورة مباشر.</p></div>`;
}
function vSettings() {
  $('#tabBody').innerHTML = `<div class="card"><h3>⚙️ إعدادات الموقع وبيانات التواصل</h3>${objectForm('settings', SETTING_LABELS)}</div>`;
}

/* ---------- الطلبات ---------- */
const STATUS_CLASS = { 'جديد':'st-new', 'قيد التجهيز':'st-prep', 'تم التوصيل':'st-done', 'ملغي':'st-cancel' };
function ordersTable(orders, full = true) {
  if (!orders.length) return '';
  return `<table><thead><tr><th>رقم الطلب</th><th>العميل</th><th>المنتجات</th><th>الإجمالي</th><th>الحالة</th>${full ? '<th>إجراءات</th>' : ''}</tr></thead>
  <tbody>${orders.map(o => `
    <tr>
      <td><b>${esc(o.id)}</b><br><small>${new Date(o.at).toLocaleString('ar-SA')}</small></td>
      <td>${esc(o.customer.name)}<br><small>${esc(o.customer.phone)}${o.customer.city ? ' · ' + esc(o.customer.city) : ''}</small>
        ${o.customer.address ? `<br><small>${esc(o.customer.address)}</small>` : ''}
        ${o.customer.notes ? `<br><small>📝 ${esc(o.customer.notes)}</small>` : ''}</td>
      <td class="order-detail">${o.items.map(i => `${esc(i.name)} (${esc(i.size)}) × ${i.qty}`).join('<br>')}
        <br><small>${esc(o.customer.method)}${o.coupon ? ' · كوبون ' + esc(o.coupon) : ''}</small></td>
      <td><b>${money(o.total)}</b></td>
      <td>${full
        ? `<select onchange="setOrderStatus('${o.id}',this.value)" style="width:auto">
            ${Object.keys(STATUS_CLASS).map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select>`
        : `<span class="status ${STATUS_CLASS[o.status] || 'st-new'}">${esc(o.status)}</span>`}</td>
      ${full ? `<td style="white-space:nowrap">
        <button class="btn ghost small" onclick="printOrder('${o.id}')">🖨️ فاتورة</button>
        <a class="btn ghost small" target="_blank" href="https://wa.me/${esc(o.customer.phone.replace(/\D/g, '').replace(/^0/, '966'))}">💬 العميل</a>
        <button class="btn danger small" onclick="deleteOrder('${o.id}')">🗑️</button></td>` : ''}
    </tr>`).join('')}</tbody></table>`;
}
let orderQuery = '', orderStatus = 'الكل';
function vOrders() {
  const list = DB.orders.filter(o =>
    (orderStatus === 'الكل' || o.status === orderStatus) &&
    (!orderQuery || JSON.stringify(o).includes(orderQuery)));
  $('#tabBody').innerHTML = `
    <div class="toolbar">
      <input placeholder="ابحث برقم الطلب أو اسم العميل أو الجوال..." value="${esc(orderQuery)}" oninput="orderQuery=this.value;vOrdersKeepFocus(this)">
      <select onchange="orderStatus=this.value;render()">
        ${['الكل', ...Object.keys(STATUS_CLASS)].map(s => `<option ${s === orderStatus ? 'selected' : ''}>${s}</option>`).join('')}
      </select>
    </div>
    <div class="card">${ordersTable(list) || '<p class="empty">لا توجد طلبات مطابقة 🧾</p>'}</div>`;
}
window.vOrdersKeepFocus = el => { const v = el.value, pos = el.selectionStart; vOrders(); const n = $('.toolbar input'); n.focus(); n.setSelectionRange(pos, pos); n.value = v; };
window.setOrderStatus = async (id, status) => {
  try {
    await api('/api/admin/order', { method: 'PATCH', body: JSON.stringify({ id, status }) });
    DB.orders.find(o => o.id === id).status = status;
    $('#pendingBadge').textContent = DB.orders.filter(o => o.status === 'جديد').length || '';
    toast(`أصبحت حالة الطلب ${id}: ${status} ✅`);
  } catch (e) { toast(e.message); }
};
window.deleteOrder = async id => {
  if (!confirm(`حذف الطلب ${id} نهائيًا؟`)) return;
  await api('/api/admin/order', { method: 'DELETE', body: JSON.stringify({ id }) });
  DB.orders = DB.orders.filter(o => o.id !== id); render(); toast('تم حذف الطلب');
};
window.printOrder = id => {
  const o = DB.orders.find(x => x.id === id); if (!o) return;
  $('#printArea').innerHTML = `
    <h1>كيكتي KIKATI 🍰</h1><p>فاتورة طلب رقم: <b>${esc(o.id)}</b> — ${new Date(o.at).toLocaleString('ar-SA')}</p>
    <p>العميل: ${esc(o.customer.name)} · ${esc(o.customer.phone)}${o.customer.city ? ' · ' + esc(o.customer.city) : ''}</p>
    <table border="1" cellspacing="0" cellpadding="8">
      <tr><th>المنتج</th><th>الحجم</th><th>الكمية</th><th>السعر</th><th>المجموع</th></tr>
      ${o.items.map(i => `<tr><td>${esc(i.name)}</td><td>${esc(i.size)}</td><td>${i.qty}</td><td>${money(i.unit)}</td><td>${money(i.total)}</td></tr>`).join('')}
    </table>
    <p>المجموع الفرعي: ${money(o.subtotal)}${o.discount ? `<br>الخصم: - ${money(o.discount)}` : ''}
    <br>التوصيل: ${o.deliveryFee === 0 ? 'مجاني' : money(o.deliveryFee)}<br><b>الإجمالي: ${money(o.total)}</b></p>
    <p>شكرًا لطلبك من كيكتي 💗</p>`;
  print();
};

/* ---------- الرسائل والمشتركون ---------- */
function vMessages() {
  $('#tabBody').innerHTML = `
    <div class="card"><h3>✉️ رسائل العملاء</h3>
      ${DB.messages.length ? `<table><thead><tr><th>التاريخ</th><th>الاسم</th><th>الجوال</th><th>الرسالة</th></tr></thead>
      <tbody>${DB.messages.map(m => `<tr><td>${new Date(m.at).toLocaleString('ar-SA')}</td><td>${esc(m.name)}</td><td>${esc(m.phone)}</td><td>${esc(m.text)}</td></tr>`).join('')}</tbody></table>`
      : '<p class="empty">لا توجد رسائل بعد</p>'}
    </div>
    <div class="card"><h3>📩 مشتركو النشرة البريدية (${DB.subscribers.length})</h3>
      ${DB.subscribers.length ? `<p style="line-height:2.1">${DB.subscribers.map(esc).join(' · ')}</p>
      <button class="btn ghost small" style="margin-top:1rem" onclick="navigator.clipboard.writeText(DB.subscribers.join(', '));toast('تم نسخ كل البريدات 📋')">📋 نسخ كل البريدات</button>`
      : '<p class="empty">لا يوجد مشتركون بعد</p>'}
    </div>`;
}

/* ---------- النسخ الاحتياطي والأمان ---------- */
function vBackup() {
  $('#tabBody').innerHTML = `
    <div class="card"><h3>💾 النسخة الاحتياطية</h3>
      <p style="color:var(--muted);margin-bottom:1.2rem">نزّل نسخة كاملة من بيانات الموقع (المنتجات والمحتوى والطلبات والإعدادات) واحفظها عندك، ويمكنك استعادتها في أي وقت.</p>
      <div style="display:flex;gap:.8rem;flex-wrap:wrap">
        <button class="btn" onclick="downloadBackup()">⬇️ تنزيل نسخة احتياطية</button>
        <label class="btn ghost" style="cursor:pointer">⬆️ استعادة نسخة<input type="file" accept="application/json" hidden onchange="restoreBackup(this)"></label>
      </div>
    </div>
    <div class="card"><h3>🔐 تغيير كلمة مرور الإدارة</h3>
      <form id="pwForm" class="form-grid" style="max-width:640px">
        <label>كلمة المرور الحالية<input type="password" name="current" required></label>
        <label>كلمة المرور الجديدة<input type="password" name="next" required minlength="8"></label>
        <div><button class="btn" type="submit" style="margin-top:1.55rem">تغيير كلمة المرور</button></div>
      </form>
    </div>`;
  $('#pwForm').addEventListener('submit', async ev => {
    ev.preventDefault();
    const fd = Object.fromEntries(new FormData(ev.target));
    try { await api('/api/admin/change-password', { method: 'POST', body: JSON.stringify(fd) }); toast('تم تغيير كلمة المرور 🔐'); ev.target.reset(); }
    catch (e) { toast(e.message); }
  });
}
window.downloadBackup = async () => {
  const data = await api('/api/admin/backup');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  a.download = `kikati-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click(); URL.revokeObjectURL(a.href);
  toast('تم تنزيل النسخة الاحتياطية 💾');
};
window.restoreBackup = async input => {
  const file = input.files[0]; if (!file) return;
  if (!confirm('استعادة النسخة ستحل محل البيانات الحالية. متأكد؟')) return;
  try {
    const data = JSON.parse(await file.text());
    await api('/api/admin/restore', { method: 'POST', body: JSON.stringify(data) });
    DB = await api('/api/admin/data'); render();
    toast('تمت استعادة النسخة الاحتياطية ✅');
  } catch (e) { toast(e.message || 'ملف غير صالح'); }
};

init().catch(e => { $('#authErr').textContent = e.message; });
