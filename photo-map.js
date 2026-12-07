/* photo-map.js — which product photo belongs to which product.
 *
 * One photo per family AND closure type, because a buyer judges a bearing by
 * what is on its face: an open 6205, a metal-shielded 6205ZZC3 and a
 * rubber-sealed 6205-2RS are three different parts and must never share a
 * picture. Closure comes from the designation (2RS/2RSH/2RS1/2RZ = rubber,
 * Z/ZZ/2Z = metal shield, no suffix = open).
 *
 * Loaded by index.html (browser, as window.photoFor) and by
 * scripts/build-product-pages.mjs (node, via createRequire). One file, one
 * answer, so a card and its product page can never disagree.
 *
 * Returns { src, family, seal } — Arabic family name, and the closure phrase
 * ('' when the part is open) so callers can write Arabic alt text.
 * Returns null when the designation is not one we can name; callers then fall
 * back to the category SVG.
 */
(function (root) {
  'use strict';

  var DIR = '/images/photos/';

  var FAMILY = {
    dg: 'رولمان بلي أخدود عميق',
    sph: 'رولمان بلي بكرات كروية',
    ac: 'رولمان بلي تلامس زاوي',
    dr: 'رولمان بلي تلامس زاوي مزدوج',
    thrust: 'رولمان بلي محوري (ثروست)',
    selfal: 'رولمان بلي ذاتي الاتزان',
    nu: 'رولمان بلي بكرات أسطوانية',
    nj: 'رولمان بلي بكرات أسطوانية',
    bushing: 'بوش خطي',
    block: 'بلوك دليل خطي',
    csk: 'قابض اتجاه واحد (CSK)',
    sc: 'وحدة انزلاق خطية (SC)',
    pillow: 'وحدة كرسي رولمان بلي',
    flange: 'وحدة فلانشة رولمان بلي',
    oilseal: 'أويل سيل',
    belt: 'سير'
  };

  var SEAL = {
    open: '',
    shield: 'بموانع معدنية (ZZ)',
    rubber: 'بأويل سيل مطاطي (2RS)'
  };

  /* file per family, and per closure where the face of the part changes */
  var PHOTO = {
    dg: { open: 'bearing-dg-open', shield: 'bearing-dg-shield', rubber: 'bearing-dg-rubber' },
    sph: { open: 'bearing-sph-open', shield: 'bearing-sph-open', rubber: 'bearing-sph-rubber' },
    ac: { open: 'bearing-ac-open', shield: 'bearing-ac-open', rubber: 'bearing-ac-rubber' },
    dr: { open: 'bearing-dr-open', shield: 'bearing-dr-shield', rubber: 'bearing-dr-rubber' },
    selfal: { open: 'bearing-selfal-open', shield: 'bearing-selfal-open', rubber: 'bearing-selfal-rubber' },
    thrust: { open: 'bearing-thrust' },
    nu: { open: 'bearing-cyl-nu' },
    nj: { open: 'bearing-cyl-nj' },
    bushing: { open: 'linear-bushing' },
    block: { open: 'linear-block' },
    csk: { open: 'clutch-csk', rubber: 'clutch-csk', shield: 'clutch-csk' },
    sc: { open: 'slide-sc' },
    pillow: { open: 'housed-pillow' },
    flange: { open: 'housed-flange' },
    oilseal: { open: 'oil-seal' },
    belt: { open: 'belt' }
  };

  /* rubber seal first: "2RSTN9C3" also contains no shield, but "2RZP" does
     contain neither — and "ZZC3" must not be read as sealed. */
  function closureOf(code) {
    var c = String(code || '').toUpperCase().replace(/\s+/g, '');
    if (/(2RS|2RZ|RSH|RS1|[0-9]RS[0-9A-Z]|-RS|RS$)/.test(c)) return 'rubber';
    if (/(ZZ|2Z|Z[0-9]|Z$)/.test(c)) return 'shield';
    return 'open';
  }

  function familyOf(code) {
    var c = String(code || '').toUpperCase().replace(/\s+/g, '');
    if (/^CSK/.test(c)) return 'csk';
    if (/^SC\d/.test(c)) return 'sc';
    if (/^MUFL|^UCF/.test(c)) return 'flange';
    if (/^MUP|^UCP/.test(c)) return 'pillow';
    if (/^(LLMF|LMF|LMK|LME|LM)\d/.test(c)) return 'bushing';
    if (/^(HGH|HGW|HGR|EGH|EHG|EGW|MGN)\d/.test(c)) return 'block';
    if (/^(NUP|NU)\d/.test(c)) return 'nu';
    if (/^NJ\d/.test(c)) return 'nj';
    if (/^N\d/.test(c)) return 'nu';
    if (/^(511|512|513|514)\d\d/.test(c)) return 'thrust';
    if (/^(222|223|230|231|232|240|241)\d\d/.test(c)) return 'sph';
    if (/^22\d\d/.test(c)) return 'selfal';
    if (/^1[23]\d\d/.test(c)) return 'selfal';
    if (/^(72|73)\d\d/.test(c)) return 'ac';
    if (/^(70|719)\d\d/.test(c)) return 'ac';
    if (/^B7\d\d/.test(c)) return 'ac';
    if (/^(32|33)\d\d/.test(c)) return 'dr';
    if (/^6\d{2,4}/.test(c)) return 'dg';
    return null;
  }

  function photoFor(category, code) {
    var fam;
    if (category === 'أويل سيل') fam = 'oilseal';
    else if (category === 'سيور') fam = 'belt';
    else fam = familyOf(code);
    if (!fam) return null;
    var seal = fam === 'oilseal' || fam === 'belt' ? 'open' : closureOf(code);
    var bySeal = PHOTO[fam];
    if (!bySeal) return null;
    var file = bySeal[seal] || bySeal.open;
    if (!file) return null;
    return { src: DIR + file + '.jpg', family: FAMILY[fam], seal: SEAL[seal] || '' };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { photoFor: photoFor, closureOf: closureOf, familyOf: familyOf, FAMILY: FAMILY, SEAL: SEAL };
  if (root) {
    root.photoFor = photoFor;
    root.photoMap = { photoFor: photoFor, closureOf: closureOf, familyOf: familyOf, FAMILY: FAMILY, SEAL: SEAL };
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
