'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money = n => `${Number(n).toLocaleString('ar-SA')} ر.س`;

let DATA = null, cart = JSON.parse(localStorage.getItem('kikati_cart') || '[]');
let coupon = localStorage.getItem('kikati_coupon') || '';
let filter = 'الكل', slideIdx = 0, slideTimer = null;

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 3200);
}

/* ---------- تحميل البيانات ---------- */
const PREVIEW = location.protocol === 'file:';
const FALLBACK = {"settings": {"siteName": "كيكتي", "siteNameEn": "KIKATI", "tagline": "كيكة دخن... لذة طبيعية وفوائد تدوم", "phone": "0566449774", "whatsapp": "966566449774", "email": "order@kikaty.com", "address": "المملكة العربية السعودية", "hours": "يوميًا من 9 صباحًا حتى 10 مساءً", "instagram": "", "tiktok": "", "x": "", "deliveryFee": 15, "freeDeliveryOver": 150, "seoTitle": "كيكتي KIKATI | كيكة الدخن بالتمر واللوتس والنوتيلا والجالكسي", "seoDescription": "كيكتي - كيكة دخن طبيعية وصحية بنكهات التمر واللوتس والنوتيلا والجالكسي. اطلب الآن عبر واتساب.", "announcement": "توصيل مجاني للطلبات فوق 150 ريال 🚚"}, "sections": {"heroTitle": "كيكة دخن تليق بذوقك", "heroSubtitle": "لذة طبيعية... وفوائد تدوم", "heroText": "كيكة دخن صحية بمكونات طبيعية، بنكهات التمر واللوتس والنوتيلا والجالكسي. طعم أصيل وفائدة متكاملة لكل الأوقات.", "aboutTitle": "حكاية كيكتي", "aboutText": "بدأت كيكتي من شغف بسيط: أن نقدّم كيكة تجمع بين الطعم الشهي والفائدة الصحية. اخترنا الدخن لأنه غني بالألياف والمعادن وخالٍ من الجلوتين، وأضفنا له نكهات محبوبة مثل التمر واللوتس والنوتيلا والجالكسي، لنصنع لكم لذة طبيعية تدوم.", "aboutImage": "assets/images/banner-dates-loaf.jpg", "whyTitle": "ليش كيكتي؟", "servicesTitle": "ماذا نقدّم؟"}, "slides": [{"id": "d629fed8afbed93f", "title": "كيكة الدخن بالتمر", "subtitle": "لذة طبيعية... وفوائد تدوم", "image": "assets/images/banner-dates-health.jpg", "active": true}, {"id": "3858662911199792", "title": "كيكة الدخن باللوتس", "subtitle": "مزيج شهي من الدخن الصحي ونكهة اللوتس الغنية", "image": "assets/images/banner-lotus.jpg", "active": true}, {"id": "42e3d5cc6f52aaee", "title": "كيك نوتيلا", "subtitle": "تغميسة نوتيلا الغنية... لذة تفوق التوقعات", "image": "assets/images/banner-nutella.jpg", "active": true}, {"id": "73dcce2fa3d477a9", "title": "كيكة الدخن بالجالكسي", "subtitle": "لذة صحية... بطعم لا يُقاوم", "image": "assets/images/banner-galaxy.jpg", "active": true}], "products": [{"id": "5f3ecbaebbc37e16", "name": "كيكة الدخن بالتمر", "category": "بالتمر", "price": 40, "oldPrice": 0, "image": "assets/images/banner-dates-round.jpg", "description": "كيكة صحية وغنية بمذاق التمر الطبيعي والدخن المغذي، خيارك اللذيذ لكل الأوقات.", "sizes": ["وسط", "كبير (+15 ريال)"], "available": true, "featured": true, "bestSeller": true, "badge": "الأكثر مبيعًا"}, {"id": "98aafa728eb0ee10", "name": "كيكة الدخن بالتمر - قالب", "category": "بالتمر", "price": 40, "oldPrice": 0, "image": "assets/images/banner-dates-loaf.jpg", "description": "قالب كيكة دخن بالتمر، غني بالألياف والمعادن، خالٍ من الجلوتين ومناسب للحساسية.", "sizes": ["وسط", "كبير (+15 ريال)"], "available": true, "featured": true, "bestSeller": false, "badge": "صحي"}, {"id": "c2781ec683607d6b", "name": "كيكة الدخن باللوتس", "category": "باللوتس", "price": 40, "oldPrice": 0, "image": "assets/images/banner-lotus.jpg", "description": "مزيج شهي من الدخن الصحي ونكهة اللوتس الغنية، مصنوعة بحب من مكونات طبيعية 100%.", "sizes": ["وسط", "كبير (+15 ريال)"], "available": true, "featured": true, "bestSeller": true, "badge": "جديد"}, {"id": "6bdd204b5b47411d", "name": "كيكة الدخن بالنوتيلا", "category": "بالنوتيلا", "price": 40, "oldPrice": 0, "image": "assets/images/banner-nutella.jpg", "description": "تغميسة نوتيلا الغنية فوق كيكة دخن طرية، لذة تفوق التوقعات ومناسبة لكل المناسبات.", "sizes": ["وسط", "كبير (+15 ريال)"], "available": true, "featured": true, "bestSeller": false, "badge": ""}, {"id": "3b5fc93642f39be8", "name": "كيكة الدخن بالجالكسي", "category": "بالجالكسي", "price": 40, "oldPrice": 0, "image": "assets/images/banner-galaxy.jpg", "description": "لذة صحية بطعم شوكولاتة جالكسي لا يُقاوم، مع قرمشة لذيذة على الوجه.", "sizes": ["وسط", "كبير (+15 ريال)"], "available": true, "featured": false, "bestSeller": true, "badge": ""}], "offers": [{"id": "f88251eac2b1525e", "title": "عرض العائلة", "text": "اطلب 3 كيكات واحصل على توصيل مجاني + خصم 10% بكود KIKATI10", "image": "assets/images/banner-dates-health.jpg", "active": true, "endsAt": ""}], "testimonials": [{"id": "97f84c24a5a3c3f5", "name": "أم فهد", "text": "كيكة الدخن بالتمر صارت ضيافتي الرسمية، طعمها أصيل وخفيفة على المعدة.", "stars": 5}, {"id": "652bc09ac75195e1", "name": "سارة العتيبي", "text": "اللوتس رهيبة! ما توقعت كيكة صحية تكون بهاللذة.", "stars": 5}, {"id": "d38748d06dba4a9c", "name": "أبو لمى", "text": "طلبت بالنوتيلا للمناسبة وخلصت بنفس اليوم، التغليف فخم والتوصيل سريع.", "stars": 5}], "faqs": [{"id": "88de870abcea7cf2", "q": "كيف أطلب؟", "a": "اختر منتجاتك من الموقع وأضفها للسلة، ثم أكمل الطلب وسيصلك تأكيد عبر واتساب، أو تواصل معنا مباشرة على الرقم 0566449774."}, {"id": "50df1ce7072bbaa1", "q": "هل كيكة الدخن خالية من الجلوتين؟", "a": "نعم، الدخن بطبيعته خالٍ من الجلوتين، ومناسب لمن يعانون من حساسية الجلوتين."}, {"id": "add137b9cc29b834", "q": "كم سعر التوصيل؟", "a": "رسوم التوصيل 15 ريال، ومجاني للطلبات فوق 150 ريال."}, {"id": "570b6c0e5b8c6437", "q": "هل يوجد طلبات مناسبات وهدايا؟", "a": "نعم، نوفر كيكات للمناسبات وعلب هدايا، تواصل معنا عبر واتساب للتفاصيل."}]};
async function load() {
  try {
    if (PREVIEW) throw new Error('preview');
    const res = await fetch('/api/site');
    if (!res.ok) throw new Error('api');
    DATA = await res.json();
  } catch {
    DATA = FALLBACK; // وضع المعاينة عند فتح index.html مباشرة بدون خادم
  }
  renderAll();
  initWelcome();
  setTimeout(() => $('#loader').classList.add('done'), 500);
  if (PREVIEW) setTimeout(() => toast('أنت في وضع المعاينة 👀 شغّل الموقع من ملف start.bat عشان تشتغل السلة والطلبات ولوحة التحكم'), 900);
}

function renderAll() {
  const s = DATA.settings, sec = DATA.sections;
  document.title = s.seoTitle || document.title;
  $('#announce').textContent = s.announcement || '';
  $('#announce').style.display = s.announcement ? '' : 'none';
  $('#brandName').textContent = s.siteName; $('#brandEn').textContent = s.siteNameEn;
  $('#heroTitle').textContent = sec.heroTitle; $('#heroSubtitle').textContent = sec.heroSubtitle;
  $('#heroText').textContent = sec.heroText;
  $('#whyTitle').textContent = sec.whyTitle; $('#servicesTitle').textContent = sec.servicesTitle;
  $('#aboutTitle').textContent = sec.aboutTitle; $('#aboutText').textContent = sec.aboutText;
  $('#aboutImage').src = sec.aboutImage;
  $('#footTagline').textContent = s.tagline; $('#year').textContent = new Date().getFullYear();
  const wa = `https://wa.me/${s.whatsapp}?text=${encodeURIComponent('هلا كيكتي 🍰 أبغى أطلب')}`;
  $('#waFloat').href = wa;
  $('#marquee').innerHTML = Array(2).fill(['كيكة الدخن بالتمر','باللوتس','بالنوتيلا','بالجالكسي','مكونات طبيعية 100%','خالية من الجلوتين','طبيعي · صحي · لذيذ'].map(t => `<span>🍰 ${t}</span>`).join('')).join('');
  renderSlides(); renderFilters(); renderProducts(); renderOffers(); renderTestis(); renderFaqs(); renderContact(); renderCart();
  initReveal();
}

/* ---------- السلايدر ---------- */
function renderSlides() {
  $('#slides').innerHTML = DATA.slides.map(sl => `
    <figure class="slide"><img src="${esc(sl.image)}" alt="${esc(sl.title)}">
    <figcaption><b>${esc(sl.title)}</b><span>${esc(sl.subtitle)}</span></figcaption></figure>`).join('');
  $('#dots').innerHTML = DATA.slides.map((_, i) => `<button data-i="${i}" aria-label="شريحة ${i+1}"></button>`).join('');
  $$('#dots button').forEach(b => b.onclick = () => goSlide(+b.dataset.i));
  goSlide(0); restartAuto();
}
function goSlide(i) {
  const n = DATA.slides.length; if (!n) return;
  slideIdx = (i + n) % n;
  $('#slides').style.transform = `translateX(${slideIdx * 100}%)`;
  $$('#dots button').forEach((b, j) => b.classList.toggle('on', j === slideIdx));
}
function restartAuto() { clearInterval(slideTimer); slideTimer = setInterval(() => goSlide(slideIdx + 1), 4500); }
$('#slideNext').onclick = () => { goSlide(slideIdx + 1); restartAuto(); };
$('#slidePrev').onclick = () => { goSlide(slideIdx - 1); restartAuto(); };
let touchX = null;
$('#heroSlider').addEventListener('touchstart', e => touchX = e.touches[0].clientX, { passive: true });
$('#heroSlider').addEventListener('touchend', e => {
  if (touchX === null) return;
  const d = e.changedTouches[0].clientX - touchX;
  if (Math.abs(d) > 45) goSlide(slideIdx + (d > 0 ? 1 : -1));
  touchX = null; restartAuto();
}, { passive: true });

/* ---------- المنتجات ---------- */
function renderFilters() {
  const cats = ['الكل', ...new Set(DATA.products.map(p => p.category).filter(Boolean))];
  $('#filters').innerHTML = cats.map(c => `<button class="${c === filter ? 'on' : ''}" data-c="${esc(c)}">${esc(c)}</button>`).join('');
  $$('#filters button').forEach(b => b.onclick = () => { filter = b.dataset.c; renderFilters(); renderProducts(); });
}
function visibleProducts() {
  const q = $('#searchInput').value.trim();
  let list = DATA.products.filter(p =>
    (filter === 'الكل' || p.category === filter) &&
    (!q || (p.name + p.description + p.category).includes(q)));
  const sort = $('#sortSelect').value;
  if (sort === 'priceAsc') list.sort((a, b) => a.price - b.price);
  if (sort === 'priceDesc') list.sort((a, b) => b.price - a.price);
  if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  if (sort === 'featured') list.sort((a, b) => (b.featured - a.featured) || (b.bestSeller - a.bestSeller));
  return list;
}
function renderProducts() {
  const list = visibleProducts();
  $('#noProducts').hidden = list.length > 0;
  $('#productGrid').innerHTML = list.map((p, i) => `
    <article class="card reveal in" style="transition-delay:${i * 70}ms">
      <div class="card-media" onclick="quickView('${p.id}')">
        <img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">
        ${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}
        <span class="quick-tag">عرض سريع 👁️</span>
      </div>
      <div class="card-body">
        <span class="cat">${esc(p.category)}</span>
        <h3>${esc(p.name)}</h3><p>${esc(p.description)}</p>
        <div class="price-row"><span class="price">${money(p.price)}</span>
        ${p.oldPrice > p.price ? `<span class="old-price">${money(p.oldPrice)}</span>` : ''}</div>
        <div class="card-actions">
          <button class="btn btn-pink" onclick="addToCart('${p.id}', this)">أضف للسلة 🛒</button>
          <button class="btn btn-ghost" onclick="quickView('${p.id}')">التفاصيل</button>
        </div>
      </div>
    </article>`).join('');
}
$('#searchInput').addEventListener('input', renderProducts);
$('#sortSelect').addEventListener('change', renderProducts);
$('#searchBtn').onclick = () => { document.querySelector('#products').scrollIntoView({ behavior: 'smooth' }); setTimeout(() => $('#searchInput').focus(), 600); };

/* ---------- العرض السريع ---------- */
let quickSize = '';
window.quickView = id => {
  const p = DATA.products.find(x => x.id === id); if (!p) return;
  quickSize = (p.sizes && p.sizes[0]) || '';
  $('#quickBody').innerHTML = `
    <div class="quick">
      <img src="${esc(p.image)}" alt="${esc(p.name)}">
      <div>
        <span class="cat" style="color:var(--pink);font-weight:800">${esc(p.category)}</span>
        <h3>${esc(p.name)}</h3><p>${esc(p.description)}</p>
        <div class="price-row" style="margin-top:.6rem"><span class="price">${money(p.price)}</span>
        ${p.oldPrice > p.price ? `<span class="old-price">${money(p.oldPrice)}</span>` : ''}</div>
        <b style="color:var(--brown)">اختر الحجم:</b>
        <div class="size-opts">${(p.sizes || []).map(sz => `<button class="${sz === quickSize ? 'on' : ''}" onclick="pickSize(this,'${esc(sz)}')">${esc(sz)}</button>`).join('') || '<span>حجم واحد</span>'}</div>
        <button class="btn btn-pink big" onclick="addToCart('${p.id}', this, quickSize);closeModals()">أضف للسلة 🛒</button>
        <p class="hint" style="margin-top:.7rem">🌿 مكونات طبيعية · خالية من الجلوتين · تُخبز طازجة عند الطلب</p>
      </div>
    </div>`;
  $('#quickModal').classList.add('on');
};
window.pickSize = (btn, sz) => { quickSize = sz; $$('.size-opts button').forEach(b => b.classList.toggle('on', b === btn)); };
window.closeModals = () => $$('.modal').forEach(m => m.classList.remove('on'));
$$('[data-close]').forEach(b => b.onclick = closeModals);
$$('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m) closeModals(); }));

/* ---------- السلة ---------- */
function saveCart() { localStorage.setItem('kikati_cart', JSON.stringify(cart)); }
window.addToCart = (id, btn, size) => {
  const p = DATA.products.find(x => x.id === id); if (!p) return;
  size = size || (p.sizes && p.sizes[0]) || '';
  const found = cart.find(c => c.id === id && c.size === size);
  if (found) found.qty++; else cart.push({ id, size, qty: 1 });
  saveCart(); renderCart();
  toast(`أُضيفت «${p.name}» للسلة 🍰`);
  const cb = $('#cartBtn'); cb.classList.remove('pulse'); void cb.offsetWidth; cb.classList.add('pulse');
  flyToCart(btn, p.image);
};
function flyToCart(fromEl, imgSrc) {
  if (!fromEl) return;
  const card = fromEl.closest('.card, .quick');
  const img = card && card.querySelector('img');
  const start = (img || fromEl).getBoundingClientRect(), end = $('#cartBtn').getBoundingClientRect();
  const fly = document.createElement('img');
  fly.src = imgSrc; fly.className = 'fly';
  Object.assign(fly.style, { top: start.top + 'px', left: start.left + 'px' });
  document.body.appendChild(fly);
  requestAnimationFrame(() => Object.assign(fly.style, {
    top: end.top + 'px', left: end.left + 'px', width: '26px', height: '26px', opacity: '.25', borderRadius: '50%'
  }));
  setTimeout(() => fly.remove(), 900);
}
function cartLines() {
  return cart.map(c => {
    const p = DATA.products.find(x => x.id === c.id); if (!p) return null;
    const extra = /\+(\d+(?:\.\d+)?)/.exec(c.size || '');
    const unit = p.price + (extra ? Number(extra[1]) : 0);
    return { ...c, product: p, unit, total: unit * c.qty };
  }).filter(Boolean);
}
function totals() {
  const lines = cartLines();
  const subtotal = lines.reduce((a, l) => a + l.total, 0);
  return { lines, subtotal };
}
function totalsHtml(subtotal, discount, fee, total) {
  return `
    <div><span>المجموع الفرعي</span><span>${money(subtotal)}</span></div>
    ${discount ? `<div class="disc"><span>الخصم (${esc(coupon)})</span><span>- ${money(discount)}</span></div>` : ''}
    <div><span>التوصيل</span><span>${fee === 0 ? 'مجاني 🎉' : money(fee)}</span></div>
    <div class="grand"><span>الإجمالي</span><span>${money(total)}</span></div>`;
}
function estimate() {
  const { subtotal } = totals();
  const s = DATA.settings;
  const fee = subtotal === 0 || subtotal >= s.freeDeliveryOver ? 0 : s.deliveryFee;
  return { subtotal, fee, total: subtotal + fee };
}
function renderCart() {
  const { lines, subtotal } = totals();
  $('#cartCount').textContent = lines.reduce((a, l) => a + l.qty, 0);
  $('#cartItems').innerHTML = lines.length ? lines.map((l, i) => `
    <div class="cart-item">
      <img src="${esc(l.product.image)}" alt="">
      <div>
        <h4>${esc(l.product.name)}</h4>
        <small>${esc(l.size)} · ${money(l.unit)}</small>
        <div class="qty">
          <button onclick="changeQty(${i},1)">+</button><b>${l.qty}</b><button onclick="changeQty(${i},-1)">−</button>
          <b style="color:var(--pink)">${money(l.total)}</b>
        </div>
      </div>
      <button class="remove" onclick="removeItem(${i})" aria-label="حذف">🗑️</button>
    </div>`).join('')
    : '<p class="empty">سلتك فارغة 🍰<br>أضف نكهتك المفضلة من منتجاتنا</p>';
  const e = estimate();
  $('#cartTotals').innerHTML = totalsHtml(e.subtotal, 0, e.fee, e.total) +
    (coupon ? `<div class="disc"><span>كود الخصم</span><span>${esc(coupon)} (يُحتسب عند تأكيد الطلب)</span></div>` : '');
  $('#couponInput').value = coupon;
}
window.changeQty = (i, d) => { cart[i].qty += d; if (cart[i].qty < 1) cart.splice(i, 1); saveCart(); renderCart(); };
window.removeItem = i => { cart.splice(i, 1); saveCart(); renderCart(); };
$('#applyCoupon').onclick = () => {
  coupon = $('#couponInput').value.trim().toUpperCase();
  localStorage.setItem('kikati_coupon', coupon);
  toast(coupon ? `سيُطبق كود «${coupon}» عند تأكيد الطلب 🎁` : 'تم مسح كود الخصم');
  renderCart();
};
const openCart = () => { $('#cartDrawer').classList.add('on'); $('#overlay').classList.add('on'); };
const closeCart = () => { $('#cartDrawer').classList.remove('on'); $('#overlay').classList.remove('on'); };
$('#cartBtn').onclick = openCart; $('#closeCart').onclick = closeCart; $('#overlay').onclick = closeCart;

/* ---------- إتمام الطلب ---------- */
$('#checkoutBtn').onclick = () => {
  if (!cart.length) return toast('سلتك فارغة، أضف منتجًا أولًا 🍰');
  const e = estimate();
  $('#checkoutTotals').innerHTML = totalsHtml(e.subtotal, 0, e.fee, e.total);
  closeCart(); $('#checkoutModal').classList.add('on');
};
$('#checkoutForm').addEventListener('submit', async ev => {
  ev.preventDefault();
  if (PREVIEW) return toast('الطلب يحتاج تشغيل الخادم من ملف start.bat 🍰');
  const fd = Object.fromEntries(new FormData(ev.target));
  const btn = ev.target.querySelector('button[type=submit]');
  btn.disabled = true; btn.textContent = 'جارٍ تأكيد طلبك...';
  try {
    const res = await fetch('/api/orders', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...fd, coupon, items: cart })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'حدث خطأ');
    const o = data.order;
    const lines = o.items.map(i => `• ${i.name} (${i.size}) × ${i.qty} = ${money(i.total)}`).join('\n');
    const msg = `هلا كيكتي 🍰\nطلب جديد رقم: ${o.id}\n\n${lines}\n\nالمجموع الفرعي: ${money(o.subtotal)}` +
      (o.discount ? `\nالخصم (${o.coupon}): - ${money(o.discount)}` : '') +
      `\nالتوصيل: ${o.deliveryFee === 0 ? 'مجاني' : money(o.deliveryFee)}\nالإجمالي: ${money(o.total)}\n\nالاسم: ${o.customer.name}\nالجوال: ${o.customer.phone}` +
      (o.customer.city ? `\nالمدينة: ${o.customer.city}` : '') +
      (o.customer.address ? `\nالعنوان: ${o.customer.address}` : '') +
      `\nطريقة الاستلام: ${o.customer.method}` +
      (o.customer.notes ? `\nملاحظات: ${o.customer.notes}` : '');
    cart = []; coupon = ''; saveCart(); localStorage.removeItem('kikati_coupon'); renderCart(); closeModals();
    toast(`تم استلام طلبك ${o.id} 🎉 أكمل الإرسال في واتساب`);
    window.open(`https://wa.me/${DATA.settings.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank');
  } catch (e) { toast(e.message); }
  btn.disabled = false; btn.textContent = 'تأكيد الطلب عبر واتساب 💬';
});

/* ---------- العروض والآراء والأسئلة والتواصل ---------- */
function renderOffers() {
  $('#offersWrap').innerHTML = DATA.offers.map(o => `
    <div class="offer-card reveal in">
      <div class="offer-media"><img src="${esc(o.image)}" alt="${esc(o.title)}" loading="lazy"></div>
      <div class="offer-copy">
        <span class="offer-kicker">🎁 عرض خاص</span>
        <h3>${esc(o.title)}</h3><p>${esc(o.text)}</p>
        <div class="offer-perks"><span>🌿 مكونات طبيعية</span><span>🚫🌾 خالية من الجلوتين</span><span>🚚 طلب سريع عبر واتساب</span></div>
        ${o.endsAt ? `<div class="countdown" data-ends="${esc(o.endsAt)}"></div>` : ''}
        <a href="#products" class="btn btn-pink" style="align-self:flex-start">اطلب العرض الآن</a>
      </div>
    </div>`).join('') || '<p class="empty">لا توجد عروض حاليًا، ترقّب جديدنا قريبًا 🎁</p>';
  tickCountdowns();
}
function tickCountdowns() {
  $$('.countdown').forEach(el => {
    const diff = new Date(el.dataset.ends) - Date.now();
    if (diff <= 0) { el.innerHTML = '<b>انتهى العرض</b>'; return; }
    const d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24, m = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60;
    el.innerHTML = [[d,'يوم'],[h,'ساعة'],[m,'دقيقة'],[s,'ثانية']].map(([v,l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('');
  });
}
setInterval(tickCountdowns, 1000);

function renderTestis() {
  $('#testiGrid').innerHTML = DATA.testimonials.map(t => `
    <div class="testi reveal in"><div class="stars">${'★'.repeat(Math.min(5, t.stars || 5))}</div>
    <p>“${esc(t.text)}”</p><b>${esc(t.name)}</b></div>`).join('');
}
function renderFaqs() {
  $('#faqWrap').innerHTML = DATA.faqs.map(f => `
    <div class="faq-item"><button>${esc(f.q)}<span>+</span></button>
    <div class="faq-a"><p>${esc(f.a)}</p></div></div>`).join('');
  $$('.faq-item').forEach(item => {
    item.querySelector('button').onclick = () => {
      const open = item.classList.contains('open');
      $$('.faq-item').forEach(i => { i.classList.remove('open'); i.querySelector('.faq-a').style.maxHeight = 0; });
      if (!open) { item.classList.add('open'); const a = item.querySelector('.faq-a'); a.style.maxHeight = a.scrollHeight + 'px'; }
    };
  });
}
function renderContact() {
  const s = DATA.settings;
  const cards = [
    ['📞', 'اتصل بنا', s.phone, `tel:${s.phone}`],
    ['💬', 'واتساب', s.phone, `https://wa.me/${s.whatsapp}`],
    ['✉️', 'البريد الإلكتروني', s.email, `mailto:${s.email}`],
    ['📍', 'العنوان', s.address, ''],
    ['🕐', 'ساعات العمل', s.hours, '']
  ];
  $('#contactInfo').innerHTML = cards.filter(c => c[2]).map(([icon, t, v, href]) => `
    <${href ? `a href="${esc(href)}" target="_blank" rel="noopener"` : 'div'} class="info-card">
      <span>${icon}</span><div><b>${t}</b><small>${esc(v)}</small></div>
    </${href ? 'a' : 'div'}>`).join('');
  const socials = [['إنستغرام', s.instagram], ['تيك توك', s.tiktok], ['منصة X', s.x]].filter(x => x[1]);
  $('#footLinks').innerHTML =
    `<a href="#products">منتجاتنا</a><a href="#offers">العروض</a><a href="#about">من نحن</a>` +
    socials.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join('');
}
$('#contactForm').addEventListener('submit', async ev => {
  ev.preventDefault();
  if (PREVIEW) return toast('هذه الخاصية تشتغل بعد تشغيل الخادم من ملف start.bat 🍰');
  const fd = Object.fromEntries(new FormData(ev.target));
  const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fd) });
  const d = await res.json();
  toast(res.ok ? 'وصلتنا رسالتك، شكرًا لك 💗' : d.error);
  if (res.ok) ev.target.reset();
});
$('#newsletterForm').addEventListener('submit', async ev => {
  ev.preventDefault();
  if (PREVIEW) return toast('هذه الخاصية تشتغل بعد تشغيل الخادم من ملف start.bat 🍰');
  const fd = Object.fromEntries(new FormData(ev.target));
  const res = await fetch('/api/newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fd) });
  const d = await res.json();
  toast(res.ok ? 'تم اشتراكك في نشرة كيكتي 📩' : d.error);
  if (res.ok) ev.target.reset();
});

/* ---------- حركات ---------- */
function initReveal() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.reveal:not(.in)').forEach(el => io.observe(el));
}
addEventListener('scroll', () => $('#header').classList.toggle('scrolled', scrollY > 40), { passive: true });
$('#burger').onclick = () => $('#nav').classList.toggle('on');
$$('#nav a').forEach(a => a.onclick = () => $('#nav').classList.remove('on'));
addEventListener('keydown', e => { if (e.key === 'Escape') { closeModals(); closeCart(); } });

/* نجوم وقلوب خفيفة في الخلفية */
(function sparkles() {
  const cv = $('#sparkles'), ctx = cv.getContext('2d');
  let W, H, parts = [];
  function resize() {
    W = cv.width = innerWidth; H = cv.height = innerHeight;
    parts = Array.from({ length: Math.min(46, W / 26) }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: 1.4 + Math.random() * 2.6,
      s: .18 + Math.random() * .45, drift: Math.random() * Math.PI * 2,
      c: ['#ec2a7a', '#e8a93d', '#f7b6d2'][Math.floor(Math.random() * 3)]
    }));
  }
  resize(); addEventListener('resize', resize);
  (function draw(t) {
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.y -= p.s; p.x += Math.sin(t / 1600 + p.drift) * .35;
      if (p.y < -8) { p.y = H + 8; p.x = Math.random() * W; }
      ctx.globalAlpha = .35 + .3 * Math.sin(t / 700 + p.drift);
      ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
    }
    requestAnimationFrame(draw);
  })(0);
})();


/* ---------- نافذة الترحيب ---------- */
function initWelcome() {
  const s = DATA.settings;
  $('#welcomeTitle').textContent = s.welcomeTitle || 'أهلًا بك في كيكتي 🍰';
  $('#welcomeText').textContent = s.welcomeText || 'كيكة دخن طبيعية وصحية بنكهات تليق بذوقك، جرّبها اليوم واستمتع بلذة تدوم.';
  const code = s.welcomeCode || 'KIKATI10';
  $('#welcomeCode').textContent = code;
  $('#welcomeCodeBtn').style.display = code ? '' : 'none';
  const last = Number(localStorage.getItem('kikati_welcome_at') || 0);
  if (Date.now() - last < 24 * 60 * 60 * 1000) return; // مرة واحدة باليوم حتى لا نزعج الزائر
  setTimeout(() => {
    const w = $('#welcome');
    w.hidden = false;
    requestAnimationFrame(() => w.classList.add('on'));
    localStorage.setItem('kikati_welcome_at', String(Date.now()));
    const hearts = $('#welcomeHearts');
    hearts.innerHTML = Array.from({ length: 22 }, () => {
      const left = Math.random() * 96, size = 14 + Math.random() * 20,
            dur = 2.6 + Math.random() * 2.4, delay = Math.random() * 1.4,
            icon = ['💗','🍰','✨','🌸'][Math.floor(Math.random() * 4)];
      return `<i style="inset-inline-start:${left}%;font-size:${size}px;animation-duration:${dur}s;animation-delay:${delay}s">${icon}</i>`;
    }).join('');
  }, 1400);
}
function closeWelcome() {
  const w = $('#welcome');
  w.classList.remove('on');
  setTimeout(() => { w.hidden = true; }, 420);
}
$('#welcomeClose').onclick = closeWelcome;
$('#welcomeLater').onclick = closeWelcome;
$('#welcomeShop').onclick = closeWelcome;
$('#welcome').addEventListener('click', e => { if (e.target.id === 'welcome') closeWelcome(); });
$('#welcomeCodeBtn').onclick = async () => {
  const code = $('#welcomeCode').textContent.trim();
  try { await navigator.clipboard.writeText(code); } catch {}
  coupon = code; localStorage.setItem('kikati_coupon', code); renderCart();
  toast(`تم نسخ كود «${code}» وتفعيله في سلتك 🎁`);
};

load();
