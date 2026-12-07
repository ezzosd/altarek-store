(function () {
  'use strict';

  var ICON_WHATSAPP = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.173-1.289.173-1.413a1 1 0 0 0-.439-.786m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413"/></svg>';
  var ICON_FACEBOOK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>';
  var ICON_PLAY = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  var ICON_EMPTY = '<svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" style="margin:0 auto 16px;opacity:0.4;"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35M8 11h6"/></svg>';

  var CATEGORY_IMAGE = {
    'رولمان بلي': 'images/category-bearing.svg',
    'أويل سيل': 'images/category-oil-seal.svg',
    'سيور': 'images/category-belts.svg'
  };
  function getCategorySVG(category) {
    var p='#8B1E3F', g='#C9A961';
    if (category === 'رولمان بلي') return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;padding:15%"><circle cx="100" cy="100" r="78" fill="#F5F1EB" stroke="'+p+'" stroke-width="3"/><circle cx="100" cy="100" r="66" fill="none" stroke="'+g+'" stroke-width="2"/><circle cx="100" cy="100" r="30" fill="none" stroke="'+p+'" stroke-width="3"/><circle cx="100" cy="52" r="6" fill="'+g+'"/><circle cx="100" cy="148" r="6" fill="'+g+'"/><circle cx="52" cy="100" r="6" fill="'+g+'"/><circle cx="148" cy="100" r="6" fill="'+g+'"/></svg>';
    if (category === 'أويل سيل') return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;padding:15%"><circle cx="100" cy="100" r="78" fill="none" stroke="'+p+'" stroke-width="4"/><circle cx="100" cy="100" r="60" fill="none" stroke="'+g+'" stroke-width="3"/><circle cx="100" cy="100" r="28" fill="none" stroke="'+p+'" stroke-width="3"/></svg>';
    if (category === 'سيور') return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%;padding:15%"><path d="M50 60 Q100 40 150 60 L150 140 Q100 160 50 140Z" fill="none" stroke="'+p+'" stroke-width="4"/><circle cx="50" cy="100" r="25" fill="none" stroke="'+g+'" stroke-width="3"/><circle cx="150" cy="100" r="25" fill="none" stroke="'+g+'" stroke-width="3"/></svg>';
    return '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="'+p+'" stroke-width="1"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33A1.65 1.65 0 0 0 14 21h-4a1.65 1.65 0 0 0-1.02-1.52 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15 1.65 1.65 0 0 0 3 14v-4a1.65 1.65 0 0 0 1.6-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6 1.65 1.65 0 0 0 10 3h4a1.65 1.65 0 0 0 1 1.6 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9 1.65 1.65 0 0 0 21 10v4a1.65 1.65 0 0 0-1.6 1z"/></svg>';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function normalize(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[ًٌٍَُِّْـ]/g,'')
      .replace(/[٠-٩]/g,function(d){return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d));})
      .replace(/[۰-۹]/g,function(d){return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d));})
      .replace(/[أإآ]/g,'ا')
      .replace(/ى/g,'ي')
      .replace(/[×*]/g,'x')
      .replace(/[‐‑‒–—−]/g,'-')
      .replace(/\s+/g,' ')
      .trim();
  }
  function compactSearch(s) {
    return normalize(s).replace(/[\s._/\\-]+/g,'');
  }

  var allProducts=[], currentCategory='all', currentSearch='', currentBrand='all', currentSort='default';
  var currentFamily='all', currentClosure='all';
  var brandFilter=document.getElementById('brandFilter');
  var familyFilter=document.getElementById('familyFilter');
  var closureFilter=document.getElementById('closureFilter');
  var sortFilter=document.getElementById('sortFilter');
  var resultsCount=document.getElementById('resultsCount');
  var clearFilters=document.getElementById('clearFilters');
  var cart=[];
  var CART_KEY='altarek_cart_v1';
  var PAGE_SIZE=24, shown=PAGE_SIZE;
  var grid=document.getElementById('storeProducts');
  var searchInput=document.getElementById('searchInput');
  var categoryCards=document.querySelectorAll('.category-card[data-category]');
  var cartOverlay=document.getElementById('cartOverlay');
  var cartList=document.getElementById('cartList');
  var cartCount=document.getElementById('cartCount');
  var sendCartButton=document.getElementById('sendCart');
  var loadMoreBtn=document.getElementById('loadMore');

  try { cart=JSON.parse(localStorage.getItem(CART_KEY)||'[]'); if(!Array.isArray(cart)) cart=[]; }
  catch(e) { cart=[]; }

  function saveCart() {
    try { localStorage.setItem(CART_KEY,JSON.stringify(cart)); } catch(e) {}
  }
  function findProduct(id) {
    return allProducts.find(function(p){return String(p.id)===String(id);});
  }
  function updateCartUI() {
    var total=cart.reduce(function(sum,item){return sum+item.qty;},0);
    if(cartCount) cartCount.textContent=String(total);
    if(!cartList) return;
    if(!cart.length) {
      cartList.innerHTML='<div class="cart-empty">سلة الطلبات فارغة حالياً</div>';
    } else {
      cartList.innerHTML=cart.map(function(item) {
        var p=findProduct(item.id);
        var name=p ? p.name : item.name;
        return '<div class="cart-row"><div><h3>'+esc(name)+'</h3><small>اطلب السعر عبر واتساب</small><div class="cart-controls"><button type="button" data-cart-action="dec" data-id="'+esc(item.id)+'" aria-label="تقليل الكمية">−</button><strong>'+item.qty+'</strong><button type="button" data-cart-action="inc" data-id="'+esc(item.id)+'" aria-label="زيادة الكمية">+</button><button type="button" class="cart-remove" data-cart-action="remove" data-id="'+esc(item.id)+'">حذف</button></div></div></div>';
      }).join('');
    }
    if(sendCartButton) sendCartButton.disabled=cart.length===0;
  }
  function addToCart(id) {
    var p=findProduct(id);
    if(!p || p.stock===false) return;
    var found=cart.find(function(item){return String(item.id)===String(id);});
    if(found) found.qty=Math.min(99,found.qty+1);
    else cart.push({id:String(p.id),name:String(p.name||''),qty:1});
    saveCart(); updateCartUI();
    var button=document.getElementById('openCart');
    if(button) button.setAttribute('aria-label','سلة الطلبات، '+cart.reduce(function(s,x){return s+x.qty;},0)+' منتجات');
  }
  function openCart() { if(cartOverlay) {cartOverlay.hidden=false; updateCartUI();} }
  function closeCart() { if(cartOverlay) cartOverlay.hidden=true; }
  function productBrand(p) { return String(p.brand || p.badge || '').trim(); }
  function populateBrandFilter() {
    if(!brandFilter) return;
    var brands=[];
    allProducts.forEach(function(p){var b=productBrand(p);if(b && !brands.some(function(x){return normalize(x)===normalize(b);}))brands.push(b);});
    brands.sort(function(a,b){return a.localeCompare(b,'ar');});
    brandFilter.innerHTML='<option value="all">كل الشركات والعلامات</option>'+brands.map(function(b){return '<option value="'+esc(b)+'">'+esc(b)+'</option>';}).join('');
    brandFilter.value=currentBrand;
    if(brandFilter.value!==currentBrand){currentBrand='all';brandFilter.value='all';}
  }
  // family and closure come from photo-map.js, the same classification that
  // picks the product photo, so the filter and the picture never disagree.
  function familyKeyOf(p) {
    if(p.category==='أويل سيل') return 'oilseal';
    if(p.category==='سيور') return 'belt';
    try { return (window.photoMap && window.photoMap.familyOf) ? window.photoMap.familyOf(p.code||p.name) : null; }
    catch(e) { return null; }
  }
  function closureKeyOf(p) {
    try { return (window.photoMap && window.photoMap.closureOf) ? window.photoMap.closureOf(p.code||p.name) : 'open'; }
    catch(e) { return 'open'; }
  }
  function populateFamilyFilter() {
    if(!familyFilter) return;
    var counts={};
    allProducts.forEach(function(p){ var k=familyKeyOf(p); if(k) counts[k]=(counts[k]||0)+1; });
    var keys=Object.keys(counts).sort(function(a,b){ return counts[b]-counts[a] || a.localeCompare(b); });
    var labels=(window.photoMap && window.photoMap.FAMILY) || {};
    familyFilter.innerHTML='<option value="all">كل الأنواع</option>'+keys.map(function(k){
      return '<option value="'+esc(k)+'">'+esc(labels[k]||k)+' ('+counts[k]+')</option>';
    }).join('');
    familyFilter.value=currentFamily;
    if(familyFilter.value!==currentFamily){currentFamily='all';familyFilter.value='all';}
  }
  function filterProducts() {
    var filtered=allProducts.filter(function(p) {
      if(currentCategory!=='all' && (p.category||'')!==currentCategory) return false;
      if(currentBrand!=='all' && normalize(productBrand(p))!==normalize(currentBrand)) return false;
      if(currentFamily!=='all' && familyKeyOf(p)!==currentFamily) return false;
      if(currentClosure!=='all') {
        // closure only means something for a bearing; seals and belts are neither
        if((p.category||'')!=='رولمان بلي') return false;
        if(closureKeyOf(p)!==currentClosure) return false;
      }
      if(currentSearch) {
        var fields=[p.name,p.id,p.category,p.description,p.badge,p.code,p.size,p.brand,p.type];
        var haystack=fields.map(normalize).join(' ');
        var compactHaystack=compactSearch(fields.join(' '));
        var terms=currentSearch.split(/\s+/).filter(Boolean);
        var matches=terms.every(function(term){
          return haystack.indexOf(term)!==-1 || compactHaystack.indexOf(compactSearch(term))!==-1;
        });
        if(!matches) return false;
      }
      return true;
    });
    if(currentSort==='name') filtered.sort(function(a,b){return String(a.name||'').localeCompare(String(b.name||''),'ar');});
    else if(currentSort==='name-desc') filtered.sort(function(a,b){return String(b.name||'').localeCompare(String(a.name||''),'ar');});
    return filtered;
  }
  function updateLoadMore(visibleCount,totalCount) {
    if(!loadMoreBtn) return;
    var wrap=loadMoreBtn.parentNode;
    if(visibleCount<totalCount) {
      loadMoreBtn.textContent='عرض المزيد ('+(totalCount-visibleCount)+' متبقي)';
      if(wrap) wrap.hidden=false;
    } else if(wrap) wrap.hidden=true;
  }
  function render() {
    if(!grid) return;
    var filtered=filterProducts();
    var visible=filtered.slice(0,shown);
    if(resultsCount) resultsCount.textContent='عرض '+visible.length+' من '+filtered.length+' منتج';
    if(!filtered.length) {
      var empty=allProducts.length===0;
      if(empty) {
        grid.innerHTML='<div class="empty-state">'+ICON_EMPTY+'<h3>لا توجد منتجات حالياً</h3><p>يرجى العودة لاحقاً أو التواصل معنا للاستفسار</p></div>';
        updateLoadMore(0,0);
        return;
      }
      // a code we do not carry still has a buyer behind it: hand the exact
      // search term to WhatsApp instead of leaving a dead end
      var term=(searchInput&&searchInput.value.trim())||'';
      var waHref='https://wa.me/201110666981?text='+encodeURIComponent('مرحباً، أريد الاستفسار عن سعر وتوفر: '+(term||'قطعة غير موجودة في الموقع'));
      var emptyActions=term
        ? '<div class="empty-actions"><a class="btn-order btn-whatsapp" href="'+waHref+'" target="_blank" rel="noopener">'+ICON_WHATSAPP+'<span>ابعت الكود على واتساب</span></a><button class="btn-clear-search" type="button" data-clear-search>امسح البحث</button></div>'
        : '';
      grid.innerHTML='<div class="empty-state">'+ICON_EMPTY+'<h3>'+(term?'لا توجد نتائج لـ «'+esc(term)+'»':'لا توجد نتائج مطابقة')+'</h3><p>'+(term?'جرّب كتابة الكود بدون مسافات أو بالحروف الإنجليزية، أو ابعتلنا الكود على واتساب ونساعدك تلاقيه.':'جرّب تغيير كلمة البحث أو القسم')+'</p>'+emptyActions+'</div>';
      updateLoadMore(0,0);
      return;
    }
    grid.innerHTML=visible.map(renderCard).join('');
    updateLoadMore(visible.length,filtered.length);
  }
  function productSlug(p) {
    return String(p.code||p.name||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  }
  function renderCard(p) {
    var inStock=p.stock!==false;
    var slug=productSlug(p), href=slug?'/p/'+slug+'/':'';
    // photo by family AND closure type (open / metal shielded / rubber sealed),
    // so a 6205ZZC3 and a 6205-2RS never show the same picture. Category SVG
    // stays as the fallback when the designation is one we cannot name.
    var code=p.code||p.name||'';
    var photo=(typeof window!=='undefined'&&window.photoFor)?window.photoFor(p.category,code):null;
    var fallback=CATEGORY_IMAGE[p.category]||'';
    var imageUrl=p.image || (photo&&photo.src) || fallback;
    var imageAlt=photo
      ? photo.family+(code?' '+code:'')+(photo.seal?' — '+photo.seal:'')+' - صورة توضيحية'
      : (p.name||'')+' - صورة توضيحية لفئة '+(p.category||'قطع غيار');
    var onErr=fallback?'this.onerror=null;this.src=\''+fallback+'\';':'this.onerror=null;this.src=\'logo.png\';';
    var imageHtml=imageUrl
      ? '<img src="'+esc(imageUrl)+'" alt="'+esc(imageAlt)+'" loading="lazy" width="560" height="560" onerror="'+onErr+'" />'
      : '<div class="img-placeholder">'+getCategorySVG(p.category)+'</div>';
    var badgeHtml=p.badge?'<span class="badge">'+esc(p.badge)+'</span>':'';
    var stockHtml=!inStock?'<span class="out-of-stock">غير متوفر</span>':'';
    var videoBtn=p.video && /^https?:\/\//.test(p.video)?'<a href="'+esc(p.video)+'" target="_blank" rel="noopener" class="btn-video" title="فيديو">'+ICON_PLAY+'</a>':'';
    var specs=[];
    if(p.code) specs.push('الكود: '+esc(p.code));
    if(p.size) specs.push('المقاس: <bdi dir="ltr">'+esc(p.size)+'</bdi>');
    if(p.brand) specs.push('الشركة: '+esc(p.brand));
    var specsHtml=specs.length?'<div class="product-specs" style="font-size:12px;color:#64748b;line-height:1.8;margin:7px 0;">'+specs.join(' <span aria-hidden="true">•</span> ')+'</div>':'';
    var waBtn=inStock?'<button class="btn-order btn-whatsapp" data-product-id="'+esc(p.id)+'" type="button">'+ICON_WHATSAPP+'<span>اطلب السعر عبر واتساب</span></button>':'<button class="btn-order" disabled type="button">غير متوفر</button>';
    var addBtn=inStock?'<button class="btn-add-cart" data-add-cart="'+esc(p.id)+'" type="button">أضف إلى السلة</button>':'';
    var fbBtn=inStock?'<a href="https://m.me/61562790860633" target="_blank" rel="noopener" class="btn-order btn-facebook">'+ICON_FACEBOOK+'<span>فيسبوك</span></a>':'';
    var titleHtml=href?'<a href="'+href+'">'+esc(p.name||'')+'</a>':esc(p.name||'');
    var imageBlock=href?'<a href="'+href+'" class="product-image-link" tabindex="-1" aria-hidden="true">'+imageHtml+badgeHtml+stockHtml+'</a>':imageHtml+badgeHtml+stockHtml;
    return '<div class="product-card"><div class="product-image">'+imageBlock+'</div><div class="product-info"><div class="product-category">'+esc(p.category||'')+'</div><h3 class="product-title">'+titleHtml+'</h3>'+specsHtml+'<div class="product-actions">'+waBtn+addBtn+fbBtn+videoBtn+'</div></div></div>';
  }
  function productDetails(p) {
    return [p.code?'الكود: '+p.code:'',p.size?'المقاس: \u200e'+p.size+'\u200e':'',p.brand?'الشركة المصنعة: '+p.brand:''].filter(Boolean).join(' | ');
  }
  function orderProduct(product) {
    var details=productDetails(product);
    var msg=encodeURIComponent('مرحباً، أريد الاستفسار عن سعر وتوفر المنتج: '+product.name+(details?'\n'+details:''));
    window.open('https://wa.me/201110666981?text='+msg,'_blank','noopener');
  }
  function sendCart() {
    var lines=cart.map(function(item,i){
      var p=findProduct(item.id);
      var details=p?productDetails(p):'';
      return (i+1)+'. '+(p?p.name:item.name)+(details?' ('+details+')':'')+' — الكمية: '+item.qty;
    });
    var message='مرحباً وكالة الطارق، أريد الاستفسار عن سعر وتوفر المنتجات التالية:\n'+lines.join('\n')+'\nشكراً لكم.';
    window.open('https://wa.me/201110666981?text='+encodeURIComponent(message),'_blank','noopener');
  }

  if(grid) grid.addEventListener('click',function(e) {
    var clr=e.target.closest('[data-clear-search]');
    if(clr) { currentSearch=''; if(searchInput) searchInput.value=''; shown=PAGE_SIZE; render(); if(searchInput) searchInput.focus(); return; }
    var add=e.target.closest('[data-add-cart]');
    if(add) {addToCart(add.getAttribute('data-add-cart')); add.textContent='تمت الإضافة ✓'; setTimeout(function(){if(add.isConnected)add.textContent='أضف إلى السلة';},1100); return;}
    var order=e.target.closest('.btn-order[data-product-id]');
    if(order) {
      var product=findProduct(order.getAttribute('data-product-id'));
      if(product) orderProduct(product);
    }
  });
  var initialQ='';
  try { initialQ=new URLSearchParams(location.search).get('q')||''; } catch(e) { initialQ=''; }
  if(initialQ) {
    currentSearch=normalize(initialQ);
    if(searchInput) searchInput.value=initialQ;
  }
  // deep link: /?fam=dg&clo=shield opens the catalogue already filtered
  try {
    var params=new URLSearchParams(location.search);
    var fam=params.get('fam')||'';
    var clo=params.get('clo')||'';
    if(fam) currentFamily=fam;
    if(clo==='open'||clo==='shield'||clo==='rubber') currentClosure=clo;
    if(closureFilter) closureFilter.value=currentClosure;
  } catch(e) {}
  if(searchInput) {
    var searchTimer;
    searchInput.addEventListener('input',function(e){clearTimeout(searchTimer);searchTimer=setTimeout(function(){currentSearch=normalize(e.target.value);shown=PAGE_SIZE;render();},160);});
  }
  if(brandFilter) brandFilter.addEventListener('change',function(){currentBrand=brandFilter.value;shown=PAGE_SIZE;render();});
  if(familyFilter) familyFilter.addEventListener('change',function(){currentFamily=familyFilter.value;shown=PAGE_SIZE;render();});
  if(closureFilter) closureFilter.addEventListener('change',function(){currentClosure=closureFilter.value;shown=PAGE_SIZE;render();});
  if(sortFilter) sortFilter.addEventListener('change',function(){currentSort=sortFilter.value;shown=PAGE_SIZE;render();});
  if(clearFilters) clearFilters.addEventListener('click',function(){
    currentCategory='all';currentSearch='';currentBrand='all';currentSort='default';currentFamily='all';currentClosure='all';
    if(searchInput) searchInput.value='';
    if(brandFilter) brandFilter.value='all';
    if(familyFilter) familyFilter.value='all';
    if(closureFilter) closureFilter.value='all';
    if(sortFilter) sortFilter.value='default';
    categoryCards.forEach(function(c){c.classList.remove('active');});
    render();
  });
  categoryCards.forEach(function(card) {
    card.addEventListener('click',function() {
      var cat=card.getAttribute('data-category');
      categoryCards.forEach(function(c){c.classList.remove('active');});
      if(currentCategory===cat) currentCategory='all';
      else {currentCategory=cat;card.classList.add('active');var target=document.getElementById('products');if(target)target.scrollIntoView({behavior:'smooth',block:'start'});}
      shown=PAGE_SIZE;
      render();
    });
  });
  var openButton=document.getElementById('openCart');
  var closeButton=document.getElementById('closeCart');
  if(openButton) openButton.addEventListener('click',openCart);
  if(closeButton) closeButton.addEventListener('click',closeCart);
  if(cartOverlay) cartOverlay.addEventListener('click',function(e){if(e.target===cartOverlay)closeCart();});
  if(cartList) cartList.addEventListener('click',function(e) {
    var b=e.target.closest('[data-cart-action]'); if(!b)return;
    var id=b.getAttribute('data-id'), item=cart.find(function(x){return String(x.id)===String(id);});
    if(!item)return;
    var action=b.getAttribute('data-cart-action');
    if(action==='inc') item.qty=Math.min(99,item.qty+1);
    else if(action==='dec') item.qty=Math.max(1,item.qty-1);
    else if(action==='remove') cart=cart.filter(function(x){return String(x.id)!==String(id);});
    saveCart();updateCartUI();
  });
  if(sendCartButton) sendCartButton.addEventListener('click',sendCart);
  if(loadMoreBtn) loadMoreBtn.addEventListener('click',function(){shown+=PAGE_SIZE;render();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeCart();if(e.ctrlKey&&e.shiftKey&&e.key==='A'){e.preventDefault();window.location.href='admin.html';}});
  var adminClicks=0,adminTimer=null,copyEl=document.querySelector('.footer p');
  if(copyEl){copyEl.style.userSelect='none';copyEl.addEventListener('click',function(){adminClicks++;clearTimeout(adminTimer);adminTimer=setTimeout(function(){adminClicks=0;},3000);if(adminClicks>=5){adminClicks=0;window.location.href='admin.html';}});}
  var yearEl=document.getElementById('year');if(yearEl)yearEl.textContent=new Date().getFullYear();
  updateCartUI();
  function loadProducts() {
    fetch('products.json')
      .then(function(res){if(!res.ok)throw new Error('HTTP '+res.status);return res.json();})
      .then(function(data){if(Array.isArray(data))allProducts=data;else if(data&&Array.isArray(data.products))allProducts=data.products;else allProducts=[];populateBrandFilter();populateFamilyFilter();cart=cart.filter(function(item){var p=findProduct(item.id);return p&&p.stock!==false;});saveCart();updateCartUI();render();})
      .catch(function(err){console.warn('فشل تحميل المنتجات:',err);allProducts=[];render();});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',loadProducts);else loadProducts();
})();
