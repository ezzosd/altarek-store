#!/usr/bin/env node
/**
 * altarek-store: product pages, category hubs, catalogue cleanup.
 *
 *   node scripts/build-product-pages.mjs
 *
 * Outputs:
 *   /p/<code>/index.html      one page per product in products.json
 *   /p/index.html             directory of bearing codes
 *   /oil-seals/index.html     oil seal guide + full size chart
 *   /belts/index.html         belt guide + full size chart
 *   sitemap.xml               regenerated product URLs
 *   products.json             normalised in place (brand, code, size)
 *
 * Rules: no price, no stock claim, no invented photo or dimension. Boundary
 * dimensions come only from scripts/bearing-dims.json (verified); everything
 * else is derived from the product's own code. A field with no verified value
 * is left off the page.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
// same file the browser loads, so a card and its product page cannot disagree
const { photoFor } = createRequire(import.meta.url)('../photo-map.js');

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SITE = 'https://www.altarekagency.store';
const WA_NUMBER = '201110666981'; // 01110666981, the number the site already uses on every WhatsApp button
const IMAGE = {
  'رولمان بلي': '/images/category-bearing.svg',
  'أويل سيل': '/images/category-oil-seal.svg',
  'سيور': '/images/category-belts.svg'
};
const BRAND_CASE = { skf: 'SKF', fag: 'FAG', hiwin: 'HIWIN', 'g-max': 'G-MAX', nsk: 'NSK', ntn: 'NTN', koyo: 'KOYO' };

const dims = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/bearing-dims.json'), 'utf8')).dims;

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const fmtDims = (d) => (d ? `${d[0]}×${d[1]}×${d[2]} مم` : '');
const iso = (t) => (t ? `<bdi dir="ltr">${esc(t)}</bdi>` : '');
const lrm = (t) => (t ? `\u200e${t}\u200e` : ''); // same guard for plain-text messages (WhatsApp)
// Family (for grouping) and type (for the page) from the designation.
// Only claimed where the designation pins the family; otherwise generic.
function familyOf(code) {
  const c = String(code).toUpperCase();
  const t = [
    [/^(60)\d\d/, '60', 'رولمان بلي أخدود عميق (أحادي الصف)'],
    [/^(62)\d\d/, '62', 'رولمان بلي أخدود عميق (أحادي الصف)'],
    [/^(63)\d\d/, '63', 'رولمان بلي أخدود عميق (أحادي الصف)'],
    [/^(69)\d\d/, '69', 'رولمان بلي أخدود عميق (مصغر)'],
    [/^6\d{2}[A-Z0-9-]/, '6xx', 'رولمان بلي أخدود عميق (مصغر)'],
    [/^(12)\d\d/, '12', 'رولمان بلي ذاتي الاتزان (أحادي الصف)'],
    [/^(13)\d\d/, '13', 'رولمان بلي ذاتي الاتزان (أحادي الصف)'],
    [/^(220)\d/, '220', 'رولمان بلي ذاتي الاتزان (أحادي الصف)'],
    [/^(222)\d\d/, '222', 'رولمان بلي بكرات كروية'],
    [/^(223)\d\d/, '223', 'رولمان بلي بكرات كروية'],
    [/^(230)\d\d/, '230', 'رولمان بلي بكرات كروية'],
    [/^(231)\d\d/, '231', 'رولمان بلي بكرات كروية'],
    [/^(32)\d\d/, '32', 'رولمان بلي تلامس زاوي مزدوج'],
    [/^(33)\d\d/, '33', 'رولمان بلي تلامس زاوي مزدوج'],
    [/^(51)\d{3}/, '51', 'رولمان بلي محوري (ثروست)'],
    [/^(7[123])\d\d/, null, 'رولمان بلي تلامس زاوي'],
    [/^B7\d{2}/, null, 'رولمان بلي تلامس زاوي'],
    [/^(NUP|NU|NJ|N)\d/, null, 'رولمان بلي بكرات أسطوانية'],
    [/^(LM|LME|LMF|LMK|LLMF)\d/, null, 'بوش خطي (Linear Bushing)'],
    [/^(HGH|HGR|HGW|EGH|EHG|MGN)/, null, 'بلوك دليل خطي (Linear Guide)'],
    [/^(MUFL|MUP|UCP|UCF|UCFL|UCFC)/, null, 'وحدة كرسي رولمان بلي']
  ];
  for (const [re, group, type] of t) {
    if (re.test(c)) return { group: group || 'other', type };
  }
  return { group: 'other', type: 'رولمان بلي' };
}
function bearingType(code) { return familyOf(code).type; }

// What to call the item in the title/H1: not every record in the bearing
// category is a bearing (linear bushings and guide blocks are not).
function kindLabel(code) {
  const t = bearingType(code);
  if (t.startsWith('بوش خطي')) return 'بوش خطي';
  if (t.startsWith('بلوك دليل خطي')) return 'بلوك دليل خطي';
  return 'رولمان بلي';
}

// Series key used to look up verified boundary dimensions.
function seriesKey(code) {
  const c = String(code).toUpperCase();
  if (/^(222|223|230|231|232|240|241)\d{2}/.test(c)) return c.slice(0, 5);
  if (/^5\d{4}/.test(c)) return c.slice(0, 5);
  if (/^\d{4}/.test(c)) return c.slice(0, 4);
  return '';
}

const DIM_TAIL = ['-UL','-P4S','-T','-2RSD','-2RS','-ZZ','-C','-1','UL','P4S','2RSD','2RS','ZZ',
  'ECPC3','ECMC3','ECP','ECM','ECBM','BECBM','BECBP','ECBP','ETN9','C3','C4','PP','P','K'];
// Candidate dimension keys for a product code, most specific first.
function dimsKeys(code) {
  let cur = String(code || '').toUpperCase().replace(/\s+/g, '');
  const out = cur ? [cur] : [];
  let changed = true;
  while (changed) {
    changed = false;
    for (const t of DIM_TAIL) {
      if (cur.endsWith(t) && cur.length > t.length + 2) {
        cur = cur.slice(0, -t.length).replace(/-+$/, '');
        if (cur && !out.includes(cur)) out.push(cur);
        changed = true;
        break;
      }
    }
  }
  const res = [...out];
  for (const x of out) {
    if (/^7[123]\d\d$/.test(x) && !res.includes(x + 'B')) res.push(x + 'B');
    if (/^7[123]\d\d[A-Z]$/.test(x) && !res.includes(x.slice(0, -1))) res.push(x.slice(0, -1));
  }
  const sk = seriesKey(code);
  if (sk && !res.includes(sk)) res.push(sk);
  return res;
}
function lookupDims(code) {
  for (const k of dimsKeys(code)) if (dims[k]) return dims[k];
  return null;
}

const normaliseBrand = (raw) => {
  const v = String(raw || '').trim();
  if (!v) return '';
  return BRAND_CASE[v.toLowerCase()] || v;
};

// ---------- catalogue cleanup ----------
const productsPath = path.join(ROOT, 'products.json');
const raw = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
const kept = [];
const dropped = [];
const notesFound = [];

for (const p of raw) {
  const publicText = [p.name, p.description, p.badge, p.category].join(' | ');
  if (/⚠️|مقاس غير منطقي|عدّله|TODO|FIXME|test/i.test(publicText)) {
    notesFound.push({ id: p.id, name: p.name, text: p.description });
    dropped.push(p);
    continue;
  }
  const name = String(p.name || '').trim();
  const next = { ...p };
  next.brand = normaliseBrand(p.brand || p.badge);
  next.badge = '';
  next.code = String(p.code || name).trim();
  delete next.dims;
  if (p.category === 'رولمان بلي') {
    // Verified sizes ride in products.json too, so the catalogue grid and the
    // WhatsApp message a buyer's button builds can carry them.
    const dv = lookupDims(name);
    if (dv) next.size = fmtDims(dv);
  }
  if (!p.size) {
    if (p.category === 'أويل سيل') {
      const m = /^(\d+(?:\.\d+)?)X(\d+(?:\.\d+)?)X(\d+(?:\.\d+)?)$/i.exec(name);
      if (m) next.size = `${m[1]}×${m[2]}×${m[3]} مم`;
    } else if (p.category === 'سيور') {
      const m = /^(\d+(?:\.\d+)?)X(\d+(?:\.\d+)?)(?:\s+(.*))?$/i.exec(name);
      if (m) next.size = `${m[1]}×${m[2]} مم`;
    }
  }
  kept.push(next);
}
fs.writeFileSync(productsPath, JSON.stringify(kept, null, 2) + '\n');
console.log(`catalogue: ${raw.length} -> ${kept.length} records; dropped ${dropped.length} record(s) carrying internal notes`);
for (const n of notesFound) console.log('  dropped:', n.id, n.name, '|', n.text);

// ---------- entries ----------
function sealParts(name) {
  const m = /^(\d+(?:\.\d+)?)X(\d+(?:\.\d+)?)X(\d+(?:\.\d+)?)$/i.exec(name.trim());
  return m ? { d: m[1], D: m[2], h: m[3] } : null;
}
function beltParts(name) {
  const m = /^(\d+(?:\.\d+)?)X(\d+(?:\.\d+)?)(?:\s+(.*))?$/i.exec(name.trim());
  if (!m) return null;
  return { w: m[1], L: m[2], profile: (m[3] || '').trim() };
}

const entries = [];
const seenSlug = new Set();
for (const p of kept) {
  const name = String(p.code || p.name).trim();
  const slug = slugify(name);
  if (!slug || seenSlug.has(slug)) continue;
  seenSlug.add(slug);
  const e = {
    product: p, code: name, slug, category: p.category, brand: p.brand || '',
    image: IMAGE[p.category] || '/images/category-bearing.svg'
  };
  const photo = photoFor(p.category, name);
  if (photo) {
    e.image = photo.src;
    e.imageAlt = `${photo.family} ${name}${photo.seal ? ` — ${photo.seal}` : ''} - صورة توضيحية`;
  } else {
    e.imageAlt = `صورة توضيحية لفئة ${p.category}`;
  }
  if (p.category === 'رولمان بلي') {
    const m = /^(6[023]\d\d)-?(ZZ|2RS)C3$/i.exec(name);
    e.variant = m ? m[2].toUpperCase() : '';
    e.base = seriesKey(name);
    e.dims = lookupDims(name);
    e.group = familyOf(name).group;
  } else if (p.category === 'أويل سيل') {
    e.seal = sealParts(name);
    e.group = e.seal ? e.seal.d : 'other';
  } else if (p.category === 'سيور') {
    e.belt = beltParts(name);
    e.group = e.belt && e.belt.profile ? e.belt.profile.replace(/[0-9]+$/, '') || 'other' : 'other';
  }
  entries.push(e);
}
console.log(`entries: ${entries.length}`);

// ---------- shared chrome ----------
const CSS = `:root{--wine:#8B1E3F;--wine-dark:#5C0E28;--gold:#C9A961;--ink:#0F172A;--muted:#64748B;--paper:#FAF8F5;--line:#EAE5DD}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font-family:'Tajawal',Tahoma,Arial,sans-serif;line-height:1.8}
a{color:inherit;text-decoration:none}
header{background:#fff;border-bottom:1px solid var(--line);padding:14px 5%;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;position:sticky;top:0;z-index:10}
.brand{display:flex;align-items:center;gap:10px;color:var(--wine);font-weight:800;font-size:19px}
.brand img{height:40px;width:auto}
.back{color:var(--wine);font-weight:700;background:#f7eef1;padding:8px 14px;border-radius:999px}
.hsearch{display:flex;gap:6px;flex:1;min-width:200px;max-width:340px}
.hsearch input{flex:1;min-width:0;border:1px solid var(--line);border-radius:999px;padding:8px 14px;font:inherit;font-size:14px}
.hsearch button{border:0;background:var(--wine);color:#fff;border-radius:999px;padding:8px 16px;font:inherit;font-weight:700;cursor:pointer}
main{max-width:1000px;margin:26px auto;padding:0 18px}
.crumbs{font-size:13px;color:var(--muted);margin-bottom:14px}
.crumbs a{color:var(--wine)}
h1{color:var(--wine);font-size:clamp(23px,3.6vw,32px);line-height:1.45;margin:8px 0 10px}
.lede{color:#334155;margin:0 0 6px}
.spec-inline{color:var(--muted);font-size:15px;margin:0 0 18px}
.cta{display:inline-flex;align-items:center;gap:8px;background:#168a45;color:#fff;border-radius:12px;padding:13px 22px;font-weight:800;font-size:16px}
.cta:hover{background:#12743a}
.cta2{display:inline-block;margin-inline-start:10px;color:var(--wine);font-weight:700;padding:13px 10px}
section{background:#fff;border:1px solid var(--line);border-radius:16px;padding:22px;margin-top:18px}
h2{font-size:20px;color:var(--wine);margin:0 0 14px}
table{width:100%;border-collapse:collapse;font-size:15px}
th,td{text-align:right;padding:10px 6px;border-bottom:1px solid var(--line)}
th{color:var(--muted);font-weight:700;width:45%}
tr:last-child th,tr:last-child td{border-bottom:0}
ul{margin:0;padding-inline-start:20px}
li{margin:6px 0}
.notice{background:#fff8e8;border:1px solid #f0e0b8;border-inline-start:4px solid var(--gold);border-radius:12px;padding:16px;color:#5b4a1f}
footer{text-align:center;color:var(--muted);padding:30px 14px 40px;font-size:14px;line-height:2}
footer a{color:var(--wine);font-weight:700}
/* Phone widths: brand, back pill and search cannot share one line, and the search
   input was squeezed until its placeholder read only its first words. The search
   drops to its own full-width row instead. */
@media(max-width:640px){header{padding:12px 4%;gap:10px}.hsearch{order:3;flex:1 1 100%;max-width:none}.brand{font-size:17px}.brand img{height:34px}}`;

const PRODUCT_CSS = `
.hero{background:#fff;border:1px solid var(--line);border-radius:20px;padding:26px;box-shadow:0 8px 28px #0f172a0a;display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:26px;align-items:center}
.eyebrow{color:var(--gold);font-weight:800;letter-spacing:.5px;font-size:14px}
.shot{background:var(--paper);border:1px solid var(--line);border-radius:16px;padding:14px}
.shot img{width:100%;height:auto;display:block}
.sibs{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.sib{display:flex;flex-direction:column;gap:2px;border:1px solid var(--line);border-radius:12px;padding:11px 13px;background:var(--paper);font-weight:800;color:var(--wine)}
.sib span{font-weight:500;color:var(--muted);font-size:13px}
@media(max-width:720px){.hero{grid-template-columns:1fr}.shot{order:-1;max-width:220px;margin:0 auto}}`;

const HUB_CSS = `
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.card{display:flex;flex-direction:column;gap:2px;border:1px solid var(--line);border-radius:12px;padding:11px 13px;background:var(--paper);font-weight:800;color:var(--wine)}
.card span{font-weight:500;color:var(--muted);font-size:13px}
.chart{max-height:none}
.chart td a{color:var(--wine);font-weight:700}
.chart th{width:auto;font-size:13px}
.chart td{font-size:14px}`;

const head = ({ title, desc, url, image, extraLd }) => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index,follow">
<link rel="canonical" href="${url}">
<meta property="og:type" content="product">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${image}">
<meta property="og:site_name" content="وكالة الطارق">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&display=swap" rel="stylesheet">
${(extraLd || []).map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
<link rel="stylesheet" href="/assets/pages.css">
</head>`;

const chromeTop = (active) => `<body>
<header>
  <a class="brand" href="/"><img src="/logo.png" alt="شعار وكالة الطارق"> وكالة الطارق</a>
  <form class="hsearch" action="/" method="get" role="search">
    <input type="search" name="q" placeholder="ابحث بالكود أو المقاس" aria-label="ابحث بالكود أو المقاس">
    <button type="submit">بحث</button>
  </form>
  <a class="back" href="/#products">كل المنتجات</a>
</header>
<main>`;

const footer = `<footer>
  وكالة الطارق لتجارة رولمان البلي والأويل سيل والسيور<br>
  15 شارع شامبليون – القاهرة – وسط البلد · هاتف <a href="tel:0225764191" dir="ltr">0225764191</a> · واتساب <a href="https://wa.me/${WA_NUMBER}" dir="ltr">01110666981</a>
</footer>
</body>
</html>
`;

// ---------- product page ----------
function waLink(e) {
  const p = e.product;
  const kind = e.category === 'أويل سيل' ? 'أويل سيل' : e.category === 'سيور' ? 'سير' : kindLabel(e.code);
  const bits = [`${kind} ${e.code}`];
  if (e.brand) bits.push(`(${e.brand})`);
  if (p.size) bits.push(`— المقاس ${lrm(p.size)}`);
  const msg = `مرحباً وكالة الطارق، أريد الاستفسار عن سعر وتوفر المنتج: ${bits.join(' ')}`;
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
}

function productPage(e, siblings) {
  const p = e.product;
  const url = `${SITE}/p/${e.slug}/`;
  const kind = e.category === 'أويل سيل' ? 'أويل سيل' : e.category === 'سيور' ? 'سير' : kindLabel(e.code);
  const dimText = p.size || '';

  let title, desc, lede, specRows, meaning, crumbsTail;

  if (e.category === 'رولمان بلي') {
    const d = e.dims;
    const vLabel = e.variant === 'ZZ' ? 'غطاء معدني على الوجهين' : e.variant === '2RS' ? 'سيل مطاطي على الوجهين' : '';
    title = d
      ? `${kind} ${e.code}${e.brand ? ` ${e.brand}` : ''} — مقاس ${fmtDims(d)} | وكالة الطارق`
      : `${kind} ${e.code}${e.brand ? ` ${e.brand}` : ''} | وكالة الطارق`;
    desc = `${kind} ${e.code}${e.brand ? ` من ${e.brand}` : ''}${d ? ` بمقاس ${fmtDims(d)}` : ''}${vLabel ? `، ${vLabel}` : ''}. اطلب السعر والتوفر من وكالة الطارق عبر واتساب.`;
    lede = `${esc(bearingType(e.code))}${d ? ` بمقاس ${iso(fmtDims(d))}` : ''}${vLabel ? `، ${esc(vLabel)}` : ''}${e.brand ? ` من ${esc(e.brand)}` : ''}.`;
    specRows = [
      ['النوع', bearingType(e.code)],
      ['الكود', e.code],
      e.brand ? ['الشركة المصنعة', e.brand] : null,
      d ? ['القطر الداخلي', `${d[0]} مم`] : null,
      d ? ['القطر الخارجي', `${d[1]} مم`] : null,
      d ? [/^5[1-4]\d{3}/.test(String(e.code||'')) ? 'الارتفاع' : 'العرض', `${d[2]} مم`] : null,
      vLabel ? ['الإحكام', vLabel] : null
    ].filter(Boolean);
    meaning = [];
    if (e.variant === 'ZZ') meaning.push(['ZZ', 'غطاء معدني (شيلد) على الوجهين']);
    if (e.variant === '2RS') meaning.push(['2RS', 'سيل مطاطي على الوجهين']);
    meaning.push(['C3', 'خلوص داخلي أكبر من القياسي']);
    crumbsTail = 'منتجات رولمان البلي';
  } else if (e.category === 'أويل سيل') {
    const s = e.seal;
    title = s
      ? `أويل سيل ${e.code} — ${s.d}×${s.D}×${s.h} مم | وكالة الطارق`
      : `أويل سيل ${e.code} | وكالة الطارق`;
    desc = s
      ? `أويل سيل بمقاس ${s.d}×${s.D}×${s.h} مم (قطر داخلي ${s.d} مم، خارجي ${s.D} مم، ارتفاع ${s.h} مم). اطلب السعر والتوفر من وكالة الطارق عبر واتساب.`
      : `أويل سيل ${e.code}. اطلب السعر والتوفر من وكالة الطارق عبر واتساب.`;
    lede = s
      ? `أويل سيل بمقاس ${iso(`${s.d}×${s.D}×${s.h} مم`)}: القطر الداخلي ${esc(s.d)} مم، القطر الخارجي ${esc(s.D)} مم، الارتفاع ${esc(s.h)} مم.`
      : 'أويل سيل من مخزون وكالة الطارق.';
    specRows = [
      ['النوع', 'أويل سيل (مانع تسريب زيت)'],
      ['الكود', e.code],
      s ? ['القطر الداخلي', `${s.d} مم`] : null,
      s ? ['القطر الخارجي', `${s.D} مم`] : null,
      s ? ['الارتفاع', `${s.h} مم`] : null
    ].filter(Boolean);
    meaning = s
      ? [['الرقم الأول', 'القطر الداخلي (مقاس العمود)'], ['الرقم الثاني', 'القطر الخارجي (مقاس التجويف)'], ['الرقم الثالث', 'ارتفاع السيل']]
      : [];
    crumbsTail = 'أويل سيل';
  } else {
    const b = e.belt;
    title = b
      ? `سير ${e.code} — ${b.w}×${b.L} مم | وكالة الطارق`
      : `سير ${e.code} | وكالة الطارق`;
    desc = b
      ? `سير بمقاس ${b.w}×${b.L} مم${b.profile ? `، مقطع ${b.profile}` : ''}. اطلب السعر والتوفر من وكالة الطارق عبر واتساب.`
      : `سير ${e.code}. اطلب السعر والتوفر من وكالة الطارق عبر واتساب.`;
    lede = b
      ? `سير بعرض ${esc(b.w)} مم وطول ${esc(b.L)} مم${b.profile ? `، الرمز ${esc(b.profile)}` : ''}.`
      : 'سير من مخزون وكالة الطارق.';
    specRows = [
      ['النوع', 'سير'],
      ['الكود', e.code],
      b ? ['العرض', `${b.w} مم`] : null,
      b ? ['الطول', `${b.L} مم`] : null,
      b && b.profile ? ['المقطع / الرمز', b.profile] : null
    ].filter(Boolean);
    meaning = b ? [['العرض × الطول', 'أبعاد السير بالمليمتر'], ...(b.profile ? [['الرمز', 'يحدد مقطع السير وطوله الاسمي']] : [])] : [];
    crumbsTail = 'سيور';
  }

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `${kind} ${e.code}`,
    sku: e.code,
    category: e.category,
    url,
    image: SITE + e.image,
    description: desc,
    ...(e.brand ? { brand: { '@type': 'Brand', name: e.brand } } : {}),
    ...(e.dims ? {
      additionalProperty: [
        { '@type': 'PropertyValue', name: 'القطر الداخلي', value: e.dims[0], unitCode: 'MMT' },
        { '@type': 'PropertyValue', name: 'القطر الخارجي', value: e.dims[1], unitCode: 'MMT' },
        { '@type': 'PropertyValue', name: /^5[1-4]\d{3}/.test(String(e.code||'')) ? 'الارتفاع' : 'العرض', value: e.dims[2], unitCode: 'MMT' }
      ]
    } : {})
  };
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: crumbsTail, item: SITE + (e.category === 'أويل سيل' ? '/oil-seals/' : e.category === 'سيور' ? '/belts/' : '/p/') },
      { '@type': 'ListItem', position: 3, name: e.code, item: url }
    ]
  };

  const hubHref = e.category === 'أويل سيل' ? '/oil-seals/' : e.category === 'سيور' ? '/belts/' : '/p/';
  const sibHtml = siblings.map((s) => {
    const sub = [s.product.size ? iso(s.product.size) : '', s.brand ? esc(s.brand) : ''].filter(Boolean).join(' · ');
    return `<a class="sib" href="/p/${s.slug}/"><strong>${esc(s.code)}</strong>${sub ? `<span>${sub}</span>` : ''}</a>`;
  }).join('\n        ');

  return `${head({ title, desc, url, image: e.image, extraLd: [ld, crumbs] })}
${chromeTop()}
  <nav class="crumbs" aria-label="مسار التنقل"><a href="/">الرئيسية</a> ← <a href="${hubHref}">${esc(crumbsTail)}</a> ← <span>${esc(e.code)}</span></nav>
  <div class="hero">
    <div>
      <div class="eyebrow">${esc(kind)}${e.brand ? ` · ${esc(e.brand)}` : ''}</div>
      <h1>${esc(kind)} ${esc(e.code)}</h1>
      <p class="lede">${lede}</p>
      <p class="spec-inline">الكود ${esc(e.code)}${dimText ? ` · ${iso(dimText)}` : ''}</p>
      <a class="cta" href="${waLink(e)}" target="_blank" rel="noopener">اطلب السعر عبر واتساب</a>
      <a class="cta2" href="/#products">تصفح المنتجات</a>
    </div>
    <div class="shot"><img src="${e.image}" alt="${esc(e.imageAlt)}" width="260" height="260" loading="lazy"></div>
  </div>

  <section aria-labelledby="specsTitle">
    <h2 id="specsTitle">المواصفات</h2>
    <table><tbody>
      ${specRows.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('\n      ')}
    </tbody></table>
  </section>
${meaning.length ? `
  <section aria-labelledby="codeTitle">
    <h2 id="codeTitle">كيف يُقرأ الكود</h2>
    <ul>
      ${meaning.map(([k, v]) => `<li><strong>${esc(k)}</strong>: ${esc(v)}</li>`).join('\n      ')}
    </ul>
  </section>
` : ''}${sibHtml ? `
  <section aria-labelledby="sibsTitle">
    <h2 id="sibsTitle">منتجات قريبة</h2>
    <div class="sibs">
        ${sibHtml}
    </div>
  </section>
` : ''}
  <section>
    <p class="notice">لا تعتمد على رقم الموديل وحده عند الاستبدال. أرسل صورة القطعة القديمة أو رقمها والمقاس عبر واتساب لمراجعة المطابقة قبل تأكيد الطلب.</p>
  </section>
</main>
${footer}`;
}

// ---------- write product pages ----------
fs.mkdirSync(path.join(ROOT, 'assets'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'assets', 'pages.css'), CSS + PRODUCT_CSS + HUB_CSS + '\n');

const outDir = path.join(ROOT, 'p');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const byGroup = new Map();
for (const e of entries) {
  const key = `${e.category}|${e.group}`;
  if (!byGroup.has(key)) byGroup.set(key, []);
  byGroup.get(key).push(e);
}

const urls = [];
for (const e of entries) {
  const dir = path.join(outDir, e.slug);
  fs.mkdirSync(dir, { recursive: true });
  const key = `${e.category}|${e.group}`;
  const pool = byGroup.get(key).filter((s) => s !== e);
  // keep sibling links to the same series/size band, then fill from the category
  const siblings = pool.slice(0, 5);
  fs.writeFileSync(path.join(dir, 'index.html'), productPage(e, siblings));
  urls.push(`${SITE}/p/${e.slug}/`);
}
console.log(`pages written: ${entries.length}`);

// ---------- bearing directory at /p/ ----------
const bearings = entries.filter((e) => e.category === 'رولمان بلي');
const groupOrder = [...new Set(bearings.map((e) => e.group))].sort((a, b) => (a === 'other' ? 1 : b === 'other' ? -1 : a.localeCompare(b)));
const groupTitles = {
  '60': 'سلسلة 60 — أخدود عميق (خفيف ومصغر)', '62': 'سلسلة 62 — أخدود عميق (الأكثر استخدامًا)', '63': 'سلسلة 63 — أخدود عميق (أحمال أعلى)',
  '69': 'سلسلة 69 — أخدود عميق مصغر',
  '6xx': 'أحجام مصغرة (6xx)',
  '12': 'سلسلة 12 — ذاتي الاتزان', '13': 'سلسلة 13 — ذاتي الاتزان', '220': 'سلسلة 2200 — ذاتي الاتزان',
  '222': 'سلسلة 222 — بكرات كروية', '223': 'سلسلة 223 — بكرات كروية', '230': 'سلسلة 230 — بكرات كروية', '231': 'سلسلة 231 — بكرات كروية',
  '32': 'سلسلة 32 — تلامس زاوي مزدوج', '33': 'سلسلة 33 — تلامس زاوي مزدوج', '51': 'سلسلة 51 — محورية (ثروست)',
  '71': 'سلسلة 71 — تلامس زاوي', '72': 'سلسلة 72 — تلامس زاوي', '73': 'سلسلة 73 — تلامس زاوي',
  other: 'أكواد أخرى (بكرات أسطوانية وخطي وأخرى)'
};
const groupsHtml = groupOrder.map((g) => {
  const list = bearings.filter((e) => e.group === g);
  const cards = list.map((e) => {
    const sub = [e.brand ? esc(e.brand) : '', e.product.size ? iso(e.product.size) : ''].filter(Boolean).join(' · ');
    return `<a class="card" href="/p/${e.slug}/"><strong>${esc(e.code)}</strong>${sub ? `<span>${sub}</span>` : ''}</a>`;
  }).join('\n      ');
  return `<section><h2>${esc(groupTitles[g] || `سلسلة ${g}`)} <span style="color:#64748B;font-weight:500;font-size:14px">(${list.length})</span></h2><div class="grid">\n      ${cards}\n  </div></section>`;
}).join('\n  ');

const dirUrl = `${SITE}/p/`;
const dirPage = `${head({
  title: 'منتجات رولمان البلي — أكواد ومقاسات | وكالة الطارق',
  desc: 'أكواد رولمان البلي المتوفرة لدى وكالة الطارق في سلاسل 60 و62 و63 وغيرها، مع المقاسات. اطلب السعر والتوفر عبر واتساب.',
  url: dirUrl, image: IMAGE['رولمان بلي'], extraLd: [{
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'منتجات رولمان البلي', url: dirUrl, inLanguage: 'ar'
  }]
})}
${chromeTop()}
  <h1>منتجات رولمان البلي</h1>
  <p class="lede">كل أكواد رولمان البلي المتوفرة، مرتبة بالسلسلة. اضغط على أي كود لعرض صفحته ومقاسه. الأسعار والتوفر عبر واتساب.</p>
  <p class="lede"><a href="/oil-seals/" style="color:var(--wine);font-weight:700">دليل مقاسات الأويل سيل</a> · <a href="/belts/" style="color:var(--wine);font-weight:700">دليل مقاسات السيور</a></p>
  ${groupsHtml}
</main>
${footer}`;
fs.writeFileSync(path.join(outDir, 'index.html'), dirPage);
urls.push(dirUrl);

// ---------- oil seal hub ----------
const seals = entries.filter((e) => e.category === 'أويل سيل')
  .sort((a, b) => (a.seal && b.seal ? Number(a.seal.d) - Number(b.seal.d) || Number(a.seal.D) - Number(b.seal.D) : 0));
const sealRows = seals.map((e) => {
  const s = e.seal;
  return `<tr><td><a href="/p/${e.slug}/">${esc(e.code)}</a></td><td>${s ? esc(s.d) : '—'}</td><td>${s ? esc(s.D) : '—'}</td><td>${s ? esc(s.h) : '—'}</td></tr>`;
}).join('\n      ');
const sealUrl = `${SITE}/oil-seals/`;
const sealPage = `${head({
  title: 'أويل سيل — دليل المقاسات والأكواد | وكالة الطارق',
  desc: 'أويل سيل (مانع تسريب زيت) بمقاسات متعددة: جدول كامل بالقطر الداخلي والخارجي والارتفاع. اطلب السعر والتوفر من وكالة الطارق عبر واتساب.',
  url: sealUrl, image: IMAGE['أويل سيل'], extraLd: [{
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'أويل سيل — دليل المقاسات', url: sealUrl, inLanguage: 'ar'
  }]
})}
${chromeTop()}
  <nav class="crumbs" aria-label="مسار التنقل"><a href="/">الرئيسية</a> ← <span>أويل سيل</span></nav>
  <h1>أويل سيل — دليل المقاسات</h1>
  <p class="lede">أويل سيل يمنع تسريب الزيت ويحجز الشحوم عند مخرج العمود. يُكتب مقاسه بثلاثة أرقام: القطر الداخلي × القطر الخارجي × الارتفاع.</p>

  <section aria-labelledby="howTitle">
    <h2 id="howTitle">كيف تقرأ مقاس الأويل سيل؟</h2>
    <ul>
      <li><strong>الرقم الأول</strong>: القطر الداخلي، أي مقاس العمود الذي يدخل فيه السيل.</li>
      <li><strong>الرقم الثاني</strong>: القطر الخارجي، أي مقاس التجويف في الجسم.</li>
      <li><strong>الرقم الثالث</strong>: ارتفاع السيل.</li>
    </ul>
    <p class="notice" style="margin-top:14px">مثال: ${iso('55×65×10 مم')} يعني عمود 55 مم، تجويف 65 مم، وارتفاع 10 مم. أرسل صورة السيل القديم أو المقاس المكتوب عليه للتأكد من المطابقة قبل الطلب.</p>
  </section>

  <section aria-labelledby="chartTitle">
    <h2 id="chartTitle">جدول المقاسات المتوفرة (${seals.length})</h2>
    <table class="chart"><thead><tr><th>الكود</th><th>القطر الداخلي</th><th>القطر الخارجي</th><th>الارتفاع</th></tr></thead><tbody>
      ${sealRows}
    </tbody></table>
  </section>

  <section>
    <a class="cta" href="https://wa.me/${WA_NUMBER}?text=${encodeURIComponent('مرحباً وكالة الطارق، أريد الاستفسار عن سعر وتوفر أويل سيل بالمقاس: ')}" target="_blank" rel="noopener">اطلب السعر عبر واتساب</a>
  </section>
</main>
${footer}`;
fs.mkdirSync(path.join(ROOT, 'oil-seals'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'oil-seals', 'index.html'), sealPage);
urls.push(sealUrl);

// ---------- belt hub ----------
const belts = entries.filter((e) => e.category === 'سيور');
const beltRows = belts.map((e) => {
  const b = e.belt;
  return `<tr><td><a href="/p/${e.slug}/">${esc(e.code)}</a></td><td>${b ? esc(b.w) : '—'}</td><td>${b ? esc(b.L) : '—'}</td><td>${b && b.profile ? esc(b.profile) : '—'}</td></tr>`;
}).join('\n      ');
const beltUrl = `${SITE}/belts/`;
const beltPage = `${head({
  title: 'سيور — دليل المقاسات والأكواد | وكالة الطارق',
  desc: 'سيور بعروض وأطوال ومقاطع مختلفة (A / B / FM): جدول كامل بالمقاسات. اطلب السعر والتوفر من وكالة الطارق عبر واتساب.',
  url: beltUrl, image: IMAGE['سيور'], extraLd: [{
    '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'سيور — دليل المقاسات', url: beltUrl, inLanguage: 'ar'
  }]
})}
${chromeTop()}
  <nav class="crumbs" aria-label="مسار التنقل"><a href="/">الرئيسية</a> ← <span>سيور</span></nav>
  <h1>سيور — دليل المقاسات</h1>
  <p class="lede">السيور تُكتب بعرضها وطولها بالمليمتر، ويضاف إليها رمز المقطع (A / B / FM).</p>

  <section aria-labelledby="howTitle">
    <h2 id="howTitle">كيف تقرأ مقاس السير؟</h2>
    <ul>
      <li><strong>العرض × الطول</strong>: أبعاد السير بالمليمتر، مثل ${iso('13×2125 مم')}.</li>
      <li><strong>الرمز</strong>: يحدد مقطع السير وطوله الاسمي، مثل A84 أو B108 أو FM53.</li>
    </ul>
    <p class="notice" style="margin-top:14px">عند الاستبدال، أرسل صورة السير القديم مع الرمز المكتوب عليه. قد يختلف الطول الاسمي قليلًا بين الشركات المصنعة لنفس الرمز.</p>
  </section>

  <section aria-labelledby="chartTitle">
    <h2 id="chartTitle">جدول المقاسات المتوفرة (${belts.length})</h2>
    <table class="chart"><thead><tr><th>الكود</th><th>العرض</th><th>الطول</th><th>الرمز</th></tr></thead><tbody>
      ${beltRows}
    </tbody></table>
  </section>

  <section>
    <a class="cta" href="https://wa.me/${WA_NUMBER}?text=${encodeURIComponent('مرحباً وكالة الطارق، أريد الاستفسار عن سعر وتوفر سير بالمقاس: ')}" target="_blank" rel="noopener">اطلب السعر عبر واتساب</a>
  </section>
</main>
${footer}`;
fs.mkdirSync(path.join(ROOT, 'belts'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'belts', 'index.html'), beltPage);
urls.push(beltUrl);

// ---------- bearing hubs (UCP / UCF / UCFL / UCFC / SNL) ----------
// These five guide pages are linked from the home page. They used to carry their
// own stylesheet (Tahoma, a plain text header), so a buyer who clicked one left
// the shop's look behind. They are generated here now, through the same head(),
// chromeTop() and footer as every other page, so they cannot drift again.
const SKF_UC = 'https://au.promo.skf.com/acton/media/23423/skf-mounted-ball-bearing-units-and-insert-bearings-uc-range';
const SKF_SNL_PDF = 'https://www.skf.com/binaries/pub12/Images/0901d196803969af-13186_1-EN-SKF-bearing-housings-and-roller-bearing-units_tcm_12-315185.pdf';
const SKF_SNL_PAGE = 'https://www.skf.com/ee/products/mounted-bearings/bearing-housings/split-pillow-block-housings-snl-2-3-5-6-series/productid-SNL%20524-620%20V';
const MATCH_NOTICE = 'لا تعتمد على رقم الموديل وحده عند الاستبدال؛ قد تختلف أبعاد جسم الكرسي وملحقاته باختلاف الشركة المصنعة. أرسل صورة القطعة أو رقمها وقطر العمود لمراجعة المطابقة قبل تأكيد الطلب.';

const BEARING_HUBS = [
  {
    slug: 'ucp', code: 'UCP',
    title: 'كراسي رولمان بلي UCP – كرسي قائم بقاعدة | وكالة الطارق',
    desc: 'تعرف على UCP قاعدة قائمة (Pillow Block) واختيار المقاس المناسب حسب قطر العمود وأبعاد التثبيت. اطلب السعر والتوفر من وكالة الطارق عبر واتساب.',
    h1: 'كراسي رولمان بلي UCP – كرسي قائم بقاعدة',
    lede: 'كرسي UCP وحدة رولمان بلي مركبة في جسم قائم بقاعدة للتثبيت على سطح أفقي. يُستخدم عادةً لدعم الأعمدة والمحاور في السيور الناقلة والماكينات والمعدات الصناعية.',
    shape: 'قاعدة قائمة (Pillow Block)',
    install: 'التثبيت من خلال قاعدة الكرسي على سطح الماكينة، مع مراعاة ارتفاع مركز العمود ومسافة ثقوب التثبيت.',
    choose: 'قطر العمود، رقم البلية الداخلية، أبعاد القاعدة، ارتفاع مركز العمود، نوع القفل والإحكام.',
    faqQ: 'متى أختار UCP؟',
    faqA: 'يُختار UCP عندما يكون المطلوب دعم العمود من أسفل باستخدام قاعدة تثبيت أفقية.',
    ref: 'توضح SKF أشكال وحدات UC: UCP بقاعدة قائمة، UCF بفلانشة مربعة ذات أربعة مسامير، UCFL بفلانشة بيضاوية ذات مسمارين، وUCFC بفلانشة دائرية ذات أربعة مسامير. نطاق الأقطار المتاح يختلف باختلاف السلسلة والموديل.',
    refLinks: [['مرجع SKF الرسمي لوحدات UC', SKF_UC]],
    photo: '/images/photos/housed-pillow.jpg', photoAlt: 'وحدة كرسي رولمان بلي بقاعدة قائمة UCP — صورة توضيحية'
  },
  {
    slug: 'ucf', code: 'UCF',
    title: 'كراسي رولمان بلي UCF – فلانشة مربعة | وكالة الطارق',
    desc: 'تعرف على UCF فلانشة مربعة بأربعة مسامير واختيار المقاس المناسب حسب قطر العمود وأبعاد التثبيت. اطلب السعر والتوفر من وكالة الطارق عبر واتساب.',
    h1: 'كراسي رولمان بلي UCF – فلانشة مربعة',
    lede: 'كرسي UCF وحدة فلانشة مربعة بأربع نقاط تثبيت، مناسبة لتركيب العمود على جانب هيكل أو لوح تثبيت. يسهّل شكل الفلانشة توزيع نقاط الربط حول جسم الكرسي.',
    shape: 'فلانشة مربعة بأربعة مسامير',
    install: 'التثبيت على سطح رأسي أو جانبي باستخدام ثقوب الفلانشة الأربعة، بعد مطابقة نمط الثقوب والمساحة المتاحة.',
    choose: 'قطر العمود، أبعاد الفلانشة، المسافة بين الثقوب، رقم البلية ونوع الإحكام.',
    faqQ: 'متى أختار UCF؟',
    faqA: 'يكون UCF خيارًا مناسبًا عندما تحتاج إلى فلانشة مربعة وأربع نقاط تثبيت.',
    ref: 'توضح SKF أشكال وحدات UC: UCP بقاعدة قائمة، UCF بفلانشة مربعة ذات أربعة مسامير، UCFL بفلانشة بيضاوية ذات مسمارين، وUCFC بفلانشة دائرية ذات أربعة مسامير. نطاق الأقطار المتاح يختلف باختلاف السلسلة والموديل.',
    refLinks: [['مرجع SKF الرسمي لوحدات UC', SKF_UC]],
    photo: null, ogImage: '/images/category-bearing.svg'
  },
  {
    slug: 'ucfl', code: 'UCFL',
    title: 'كراسي رولمان بلي UCFL – فلانشة بيضاوية | وكالة الطارق',
    desc: 'تعرف على UCFL فلانشة بيضاوية بنقطتي تثبيت واختيار المقاس المناسب حسب قطر العمود وأبعاد التثبيت. اطلب السعر والتوفر من وكالة الطارق عبر واتساب.',
    h1: 'كراسي رولمان بلي UCFL – فلانشة بيضاوية',
    lede: 'كرسي UCFL وحدة فلانشة بيضاوية ذات نقطتي تثبيت، وتُستخدم عندما تكون مساحة التركيب أو ترتيب المسامير مناسبًا لهذا الشكل المدمج.',
    shape: 'فلانشة بيضاوية بنقطتي تثبيت',
    install: 'التثبيت من خلال نقطتي الربط في الفلانشة. يجب التأكد من المسافة بين الثقوب وقطر العمود قبل الطلب.',
    choose: 'قطر العمود، المسافة بين مسماري التثبيت، أبعاد الفلانشة، رقم البلية والإحكام.',
    faqQ: 'متى أختار UCFL؟',
    faqA: 'يُستخدم UCFL عندما تكون الفلانشة البيضاوية ذات نقطتي التثبيت هي الأنسب لمساحة التركيب.',
    ref: 'توضح SKF أشكال وحدات UC: UCP بقاعدة قائمة، UCF بفلانشة مربعة ذات أربعة مسامير، UCFL بفلانشة بيضاوية ذات مسمارين، وUCFC بفلانشة دائرية ذات أربعة مسامير. نطاق الأقطار المتاح يختلف باختلاف السلسلة والموديل.',
    refLinks: [['مرجع SKF الرسمي لوحدات UC', SKF_UC]],
    photo: '/images/photos/housed-flange.jpg', photoAlt: 'وحدة كرسي رولمان بلي بفلانشة UCFL — صورة توضيحية'
  },
  {
    slug: 'ucfc', code: 'UCFC',
    title: 'كراسي رولمان بلي UCFC – فلانشة دائرية | وكالة الطارق',
    desc: 'تعرف على UCFC فلانشة دائرية واختيار المقاس المناسب حسب قطر العمود وأبعاد التثبيت. اطلب السعر والتوفر من وكالة الطارق عبر واتساب.',
    h1: 'كراسي رولمان بلي UCFC – فلانشة دائرية',
    lede: 'كرسي UCFC وحدة فلانشة دائرية بأربع نقاط تثبيت. يجب مراجعة شكل سطح التمركز وقطر الفتحة في كتالوج الموديل المطلوب، لأن التفاصيل قد تختلف حسب الشركة.',
    shape: 'فلانشة دائرية',
    install: 'مطابقة قطر التمركز إن وجد، وقطر العمود، ونمط وعدد ثقوب التثبيت مع سطح الماكينة.',
    choose: 'قطر العمود، قطر التمركز، نمط الثقوب، رقم البلية، وطريقة الإحكام.',
    faqQ: 'متى أختار UCFC؟',
    faqA: 'قبل طلب UCFC تحقّق من وجود بروز تمركز وأبعاده؛ فالتصميم قد يختلف بين الشركات.',
    ref: 'توضح SKF أشكال وحدات UC: UCP بقاعدة قائمة، UCF بفلانشة مربعة ذات أربعة مسامير، UCFL بفلانشة بيضاوية ذات مسمارين، وUCFC بفلانشة دائرية ذات أربعة مسامير. نطاق الأقطار المتاح يختلف باختلاف السلسلة والموديل.',
    refLinks: [['مرجع SKF الرسمي لوحدات UC', SKF_UC]],
    photo: null, ogImage: '/images/category-bearing.svg'
  },
  {
    slug: 'snl', code: 'SNL',
    title: 'بيوت رولمان بلي SNL – بيت مشطور | وكالة الطارق',
    desc: 'تعرف على SNL بيت مشطور (Split Plummer Block Housing) واختيار المقاس المناسب حسب قطر العمود وأبعاد التثبيت. اطلب السعر والتوفر من وكالة الطارق عبر واتساب.',
    h1: 'بيوت رولمان بلي SNL – بيت مشطور',
    lede: 'SNL هو بيت رولمان بلي مشطور يتكون من جزأين، غطاء وقاعدة، ويُستخدم مع أنواع مناسبة من البليات والمحامل. ليس هو نفس وحدة UC ذات البلية الكروية المركبة.',
    shape: 'بيت مشطور (Split Plummer Block Housing)',
    install: 'تُثبت القاعدة على هيكل الماكينة ثم يُركب المحمل وملحقاته وفق كتالوج الشركة المصنعة وتعليمات التجميع.',
    choose: 'رقم البيت، نوع ورقم المحمل، قطر العمود، جلبة التثبيت عند الحاجة، الأختام وملحقات التزييت.',
    faqQ: 'متى أختار SNL؟',
    faqA: 'تسميات SNL 2 و3 و5 و6 ترتبط بسلاسل وتصميمات مختلفة في كتالوج SKF؛ لا يكفي رقم SNL وحده لتحديد كل مكونات التجميعة.',
    ref: 'توضح كتالوجات SKF أن سلسلة SNL تشمل بيوتًا مشطورة للسلاسل 2 و3 و5 و6، وتُستخدم مع أنواع وأبعاد مختلفة من المحامل. يجب تحديد رقم البيت والمحمل والأختام والملحقات من الكتالوج قبل اعتماد المقاس.',
    refLinks: [['كتالوج SKF الرسمي لبيوت المحامل (PDF)', SKF_SNL_PDF], ['مثال صفحة مواصفات SNL من SKF', SKF_SNL_PAGE]],
    photo: null, ogImage: '/images/category-bearing.svg'
  }
];

const hubOthers = (self) => BEARING_HUBS
  .filter((h) => h.slug !== self)
  .map((h) => `<a class="sib" href="/bearings/${h.slug}/">${h.code}<span>${esc(h.shape)}</span></a>`)
  .join('\n      ');

for (const h of BEARING_HUBS) {
  const url = `${SITE}/bearings/${h.slug}/`;
  const waMsg = `مرحباً وكالة الطارق، أريد الاستفسار عن ${h.code}، برجاء تأكيد المقاسات المتاحة والسعر. قطر العمود: `;
  const page = `${head({
    title: h.title, desc: h.desc, url, image: h.ogImage || h.photo, extraLd: [
      { '@context': 'https://schema.org', '@type': 'CollectionPage', name: h.h1, url, inLanguage: 'ar' },
      {
        '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'كراسي رولمان بلي', item: `${SITE}/#products` },
          { '@type': 'ListItem', position: 3, name: h.code, item: url }
        ]
      }
    ]
  })}
${chromeTop()}
  <nav class="crumbs" aria-label="مسار التنقل"><a href="/">الرئيسية</a> ← <a href="/#products">رولمان بلي</a> ← <span>${h.code}</span></nav>
  <div class="hero"${h.photo ? '' : ' style="grid-template-columns:1fr"'}>
    <div>
      <p class="eyebrow">${h.code} · كراسي رولمان البلي</p>
      <h1>${esc(h.h1)}</h1>
      <p class="lede">${esc(h.lede)}</p>
      <p class="spec-inline">شكل الكرسي: ${esc(h.shape)}</p>
      <a class="cta" href="https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(waMsg)}" target="_blank" rel="noopener">اطلب السعر عبر واتساب</a>
    </div>
    ${h.photo ? `<div class="shot"><img src="${h.photo}" alt="${esc(h.photoAlt)}" width="560" height="560"></div>` : ''}
  </div>

  <section aria-labelledby="installTitle">
    <h2 id="installTitle">طريقة التثبيت</h2>
    <p>${esc(h.install)}</p>
  </section>

  <section aria-labelledby="chooseTitle">
    <h2 id="chooseTitle">كيف تختار المقاس الصحيح؟</h2>
    <p>${esc(h.choose)}</p>
    <p class="notice" style="margin-top:14px">${esc(MATCH_NOTICE)}</p>
  </section>

  <section aria-labelledby="faqTitle">
    <h2 id="faqTitle">سؤال شائع</h2>
    <p><strong>${esc(h.faqQ)}</strong></p>
    <p>${esc(h.faqA)}</p>
  </section>

  <section aria-labelledby="refTitle">
    <h2 id="refTitle">مرجع فني من الشركة المصنعة</h2>
    <p>${esc(h.ref)}</p>
    <p>${h.refLinks.map(([label, href]) => `<a href="${href}" target="_blank" rel="noopener nofollow" style="color:var(--wine);font-weight:700">${esc(label)}</a>`).join(' · ')}</p>
  </section>

  <section aria-labelledby="othersTitle">
    <h2 id="othersTitle">أنواع أخرى من كراسي الرولمان بلي</h2>
    <div class="sibs">
      ${hubOthers(h.slug)}
    </div>
  </section>
</main>
${footer}`;
  fs.mkdirSync(path.join(ROOT, 'bearings', h.slug), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'bearings', h.slug, 'index.html'), page);
}

// ---------- sitemap ----------
const smPath = path.join(ROOT, 'sitemap.xml');
let sm = fs.readFileSync(smPath, 'utf8');
sm = sm.replace(/\s*<url><loc>[^<]*\/(?:p|oil-seals|belts)\/[^<]*<\/loc>[\s\S]*?<\/url>/g, '');
// lastmod is the build date: these pages are regenerated whenever the catalogue
// or the verified dimensions change, which is the only thing that alters them.
const buildDate = new Date().toISOString().slice(0, 10);
sm = sm.replace('</urlset>', urls.map((u) => `  <url><loc>${u}</loc><lastmod>${buildDate}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`).join('\n') + '\n</urlset>');
fs.writeFileSync(smPath, sm);
console.log(`sitemap: ${urls.length} URLs`);

const sample = entries.find((e) => e.code === '6205ZZC3') || entries[0];
console.log('sample page:', `${SITE}/p/${sample.slug}/`);
