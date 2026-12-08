/* Adapt verified JIB records to the existing page's cards and interactions. */
function getPcSetSpecs(title) {
  if (!/^COMPUTER SET\b/i.test(title)) return null;
  const parts = title.split(/\s*\/\s*/);
  const cpu = parts.map(part => part.match(/\b(?:RYZEN\s+[3579]\s+\d{4}[A-Z0-9]*|(?:CORE\s+)?I[3579]\s*-\s*\d{4,5}[A-Z]*|(?:CORE\s+)?ULTRA\s+[3579]\s+\d{3}[A-Z]*)\b/i)?.[0]).find(Boolean);
  const gpu = parts.find(part => /^(?:ON\s*BOARD\b|(?:GEFORCE\s+)?(?:RTX|GTX)\s*\d|(?:RADEON\s+)?RX\s*\d|(?:INTEL\s+)?ARC\s+[AB]\d)/i.test(part));
  return { cpu: cpu || 'ไม่ระบุ', gpu: gpu || 'ไม่ระบุ' };
}

function renderPcSetSpecs(specs) {
  const escape = value => value.replace(/[&<>]/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;'})[char]);
  return `<div class="pc-set-specs"><div><strong>CPU:</strong> ${escape(specs.cpu)}</div><div><strong>การ์ดจอ:</strong> ${escape(specs.gpu)}</div></div>`;
}

function getCpuCardSpecs(product) {
  if (!/^CPU\s*\(/i.test(product.title)) return null;
  const [counts = '', clock = ''] = window.JIB_CPU_SPECS?.[product.id] || [];
  const pair = counts.match(/(\d+)(?:\s*\([^)]*\))?\s*Cores?\s*\/\s*(\d+)\s*Threads?/i)
    || counts.match(/Cores\s*:\s*(\d+).*Threads\s*:\s*(\d+)/i)
    || product.title.match(/\b(\d+)\s*C\s*\/?\s*(\d+)\s*T\b/i);
  const frequency = clock.match(/([\d.]+)\s*GHz/i)?.[1];
  return [pair ? `${pair[1]} Cores / ${pair[2]} Threads` : 'ไม่ระบุ',
    frequency ? `${frequency} GHz` : 'ไม่ระบุ'];
}

function renderCpuCardSpecs([counts, frequency]) {
  return `<div class="gTDBwi cpu-card-specs"><div class="fZHvio"><span class="label">Cores/Threads</span><span class="value">${counts}</span></div><div class="fZHvio"><span class="label">Base Frequency</span><span class="value">${frequency}</span></div></div>`;
}

function applyJibContent() {
  const data = window.JIB_SNAPSHOT;
  if (!data?.products?.length) return;
  const catalog = window.JIBCatalog;
  const products = data.products.map(p => {
    const product = catalog.get(p.id);
    return {
      id: product.id, name_th: product.title, image: product.image, url: product.url,
      price_sale: product.price || null, price_before: product.original || null,
      size_guide_th: '', property: [], discount: '', pcSpecs: getPcSetSpecs(p.title),
      notebookSpecs: window.JIB_NOTEBOOK_SPECS?.[p.id] || '',
      cpuSpecs: getCpuCardSpecs(p)
    };
  });
  // Keep each category in a predictable order: available prices first, then price.
  products.sort((a,b)=>(a.price_sale == null)-(b.price_sale == null)
    || (a.price_sale ?? Infinity)-(b.price_sale ?? Infinity)
    || a.name_th.localeCompare(b.name_th,'th'));
  products.forEach(p=>{
    if(p.price_before>p.price_sale && p.price_sale>0)
      p.discount='-'+Math.round((1-p.price_sale/p.price_before)*100)+'%';
  });
  const counters = new Map();
  function pick(title = '') {
    const key = /^(?:OCT\d|COMPUTER SET)/i.test(title) ? 'COMPUTER SET' : title.match(/^[A-Za-z]+(?: [A-Za-z]+)?(?=\s*\()/)?.[0]?.trim().toUpperCase() || '';
    const aliases={PSU:'POWER SUPPLY',RAM:'RAM',FAN:'FAN', 'AIR COOLER':'AIR COOLER', 'LIQUID COOLER':'LIQUID COOLER'};
    const pool = products.filter(p => key && (aliases[key] ? p.name_th.toUpperCase().includes(aliases[key]) : p.name_th.toUpperCase().startsWith(key)));
    const list = key === 'CPU' ? pool.filter(p => p.cpuSpecs && p.price_sale > 0)
      : pool.length ? pool : products;
    const i = counters.get(key) || 0; counters.set(key, i + 1);
    return list[i % list.length];
  }
  function replaceBundle(value) {
    if (!value || typeof value !== 'object') return value;
    if (value.name_th && value.image && 'price_sale' in value) return {...pick(value.name_th)};
    if (Array.isArray(value)) return value.map(replaceBundle);
    return Object.fromEntries(Object.entries(value).map(([k,v]) => [k,replaceBundle(v)]));
  }
  window.IHAVECPU_BUNDLE = replaceBundle(window.IHAVECPU_BUNDLE || {});
  const bundle=window.IHAVECPU_BUNDLE;
  bundle.notebooksDefault=products.filter(p=>/^NOTEBOOK/i.test(p.name_th)).slice(0,9);
  (bundle.categorySetBrandNotebook || []).forEach(b=>{
    const brand=b.brand_name_th.toUpperCase();
    bundle.notebooksByBrandId[b.brandID]=products.filter(p=>/^NOTEBOOK/i.test(p.name_th)&&p.name_th.toUpperCase().includes(brand)).slice(0,9);
  });
  const notebookBrands = new Set(bundle.categorySetBrandNotebook.map(brand => brand.imgUrl));
  (bundle.categorySetComputer || []).forEach(g=>g.itemsData.forEach((c,i)=>{
    const series=i%2?'ZARUKON':'MARU';c.title_th='JIB '+series;
    const list=products.filter(p=>p.name_th.includes('COMPUTER SET JIB '+series)).slice(0,9);
    c.icon=list[0]?.image || 'assets/images/logo.png';
    bundle.pcSetsByCategoryId[c.categoryID]=list;
  }));
  document.querySelectorAll('.product-category-title').forEach(el=>{
    if(!/PROMOTION DDR|READY TO PLAY/.test(el.textContent))return;
    const group=bundle.categorySetComputer?.find(g=>g.campaign_type==='M');
    const siblings=[...el.parentElement.parentElement.querySelectorAll('.product-category-title')];
    const item=group?.itemsData[siblings.indexOf(el)];
    if(item){
      el.textContent=item.title_th;
      const img=el.parentElement.querySelector('img:not([aria-hidden="true"])');
      if(img){img.src=item.icon;img.alt=item.title_th;img.removeAttribute('srcset');}
    }
  });
  window.IHAVECPU_BUNDLE.listStore = data.branches.map(b => ({stockists_name_th:b.title, stockists_desc_th:''}));
  counters.clear();
  // The original cards identify these models, but their titles differ from the JIB snapshot.
  const verifiedCardModels = new Map([
    ["products194372_150.jpg", { id: "88495", model: "M-N507N/D712G-M3634" }],
    ["products194314_150.jpg", { id: "87781", model: "LOQ 32Q-10" }]
  ]);
  // These exact models have a JIB listing, but no record in the local catalog.
  const officialCardPages = new Map([
    ["products194356_150.jpg", ["VM240FA-WPC006WA", "https://www.jib.co.th/web/product/readProduct/87746/145/ALL-IN-ONE--ออลอินวัน--ASUS-V200-AiO-VM240FA-WPC006WA---WHITE"]],
    ["products194345_150.jpg", ["XQ2766X", "https://www.jib.co.th/web/index.php/product/readProduct/88984/1"]],
    ["products194316_150.jpg", ["A31 PLUS TG ARGB (WHITE)", "https://www.jib.co.th/web/product/readProduct/79952/184/CASE--เคส--ASUS-A31-PLUS---ATX-WHITE"]],
    ["products194315_150.jpg", ["A31 PLUS TG ARGB (BLACK)", "https://www.jib.co.th/web/product/readProduct/79951/184/CASE--เคส--ASUS-A31-PLUS---ATX-BLACK"]],
    ["products194313_150.jpg", ["LEGION 27-1r", "https://www.jib.co.th/web/product/readProduct/87783"]],
    ["products89941_800.jpg", ["AD18XL-52-B-F", "https://jib.co.th/web/product/readProduct/68743/1263/GAMING-CHAIR--"]],
    ["products89948_800.jpg", ["AD18XL-52-B-PV/C", "https://www.jib.co.th/web/product/readProduct/68742/1263/GAMING-CHAIR--"]],
    ["products89775_800.jpg", ["AD12YXL-17-B-PV", "https://www.jib.co.th/web/product/readProduct/62259/1657/GAMING-CHAIR--เก้าอี้เกมมิ่ง--ANDA-SEAT-KAISER-FRONTIER-SIZE-XL--AD12YXL-17-B-PV---BLACK---สินค้าต้องประกอบก่อนใช้งาน-"]],
    ["products100042_800.jpg", ["AD-WY-01-GGF", "https://www.jib.co.th/web/product/readProduct/68741/61/GAMING-CHAIR--%E0%B9%80%E0%B8%81%E0%B9%89%E0%B8%B2%E0%B8%AD%E0%B8%B5%E0%B9%89%E0%B9%80%E0%B8%81%E0%B8%A1%E0%B8%A1%E0%B8%B4%E0%B9%88%E0%B8%87--ANDASEAT-X-AIR-MEGA-ERGONOMIC-MESH--AD-WY-01-GGF---GRAY---ASSEMBLY-REQUIRED-"]],
    ["products100109_800.jpg", ["AD-D-DD1-1600L-01-B", "https://www.jib.co.th/web/product/readProduct/71936/2970/GAMING-DESK--โต๊ะเกมมิ่ง--ANDA-SEAT-TERMINATOR--BLACK---AD-D-DD1-1600L-01-B-"]],
    ["products102329_800.jpg", ["AD18YC-06-B-PV/C-D01", "https://www.jib.co.th/web/product/readProduct/76308/1657/GAMING-CHAIR--%E0%B9%80%E0%B8%81%E0%B9%89%E0%B8%B2%E0%B8%AD%E0%B8%B5%E0%B9%89%E0%B9%80%E0%B8%81%E0%B8%A1%E0%B8%A1%E0%B8%B4%E0%B9%88%E0%B8%87--ANDA-SEAT-PHANTOM-3-PRO---BLACK--AD18YC-06-B-PV-C-D01-"]],
    ["products102435_800.jpg", ["ONEX-GX3-BK", "https://www.jib.co.th/web/product/readProduct/34626/1814/GAMING-CHAIR--เก้าอี้เกมมิ่ง--ONEX-GX3--BLACK-"]],
    ["products102468_800.jpg", ["EP-OC0004", "https://jib.co.th/web/product/readProduct/60590/2436/GAMING-CHAIR--"]],
    ["products118789_800.jpg", ["EP-OC0003", "https://www.jib.co.th/web/product/readProduct/60589/2436/GAMING-CHAIR--เก้าอี้เกมมิ่ง--ERGOPIXEL-GAMING-VIRTUOSO-SOLIDA--EP-OC0003---BLACK---สินค้าต้องประกอบก่อนใช้งาน-"]],
    ["products118976_800.jpg", ["AD12YXL-17-G-F-G01", "https://www.jib.co.th/web/product/readProduct/76300/1657/GAMING-CHAIR--เก้าอี้เกมมิ่ง--ANDA-SEAT-KAISER-2-PRO-XL---GREY-FABRIC--AD12YXL-17-G-F-G01-"]],
    ["products119000_800.jpg", ["AD12YXL-17-WB-PV-B01", "https://www.jib.co.th/web/product/readProduct/79680"]],
    ["products119380_800.jpg", ["AD-D-DD1-1600L-02-B", "https://jib.co.th/web/product/readProduct/71938"]],
    ["products124431_800.jpg", ["9103-53974", "https://jib.co.th/web/product/readProduct/70800/UPS--"]],
    ["products124435_800.jpg", ["9103-83A46", "https://www.jib.co.th/web/product/readProduct/70601/"]]
  ]);
  const comparableTitle = (title) => title.replace(/^\[BY ORDER\]\s*/i, "").replace(/\s+/g, " ").trim().toLowerCase();
  document.querySelectorAll('.sc-9450aca3-0').forEach(card => {
    const heading = card.querySelector('h3');
    if (!heading) return;
    if (card.closest('.by-order-carousel, #new-arrivals-carousel, .wAZkf')) {
      const title = comparableTitle(heading.textContent);
      const matches = catalog.products.filter((product) => comparableTitle(product.title) === title);
      const image = card.querySelector('img');
      const imageName = image?.getAttribute('src')?.split('/').pop();
      const verified = verifiedCardModels.get(imageName);
      const catalogProduct = verified && catalog.get(verified.id);
      const confirmedProduct = catalogProduct && title.includes(verified.model.toLowerCase())
        && comparableTitle(catalogProduct.title).includes(verified.model.toLowerCase());
      const product = confirmedProduct ? catalogProduct : (matches.length === 1 ? matches[0] : null);
      const [officialModel, officialUrl] = officialCardPages.get(imageName) || [];
      const destination = product?.url || (officialModel && title.includes(officialModel.toLowerCase()) ? officialUrl : "");
      if (confirmedProduct) {
        heading.textContent = heading.title = product.title;
        image.src = product.image;
        image.alt = product.title;
        image.removeAttribute('srcset');
      }
      card.querySelectorAll('a').forEach((link) => {
        if (destination) link.href = destination;
        else link.removeAttribute('href');
        if (destination && !product) {
          link.target = '_blank';
          link.rel = 'noopener';
        }
      });
      const wishlist = card.querySelector('.wishlist-btn');
      if (wishlist) {
        if (product) wishlist.dataset.wishlistId = product.id;
        else wishlist.disabled = true;
      }
      if (!product) {
        if (!destination) card.classList.add('product-card-unavailable');
        card.querySelectorAll('del, .sc-950339a4-0').forEach((element) => element.remove());
      }
      const price = card.querySelector('.dXeyHt span');
      if (price) price.textContent = product ? (product.price ? formatBaht(product.price) : "สอบถามราคา")
        : destination ? "ดูข้อมูลที่ JIB" : "ไม่พร้อมจำหน่าย";
      return;
    }
    const p=pick(heading.textContent); heading.textContent=p.name_th;
    const img=card.querySelector('img'); if(img){img.src=p.image;img.alt=p.name_th;img.removeAttribute('srcset');}
    card.querySelectorAll('a').forEach(a => {a.href=p.url;});
    const wishlist = card.querySelector('.wishlist-btn');
    if (wishlist) wishlist.dataset.wishlistId = p.id;
    const price=card.querySelector('.dXeyHt span');
    heading.title=p.name_th;

    const isSpecialDeals = card.closest('#special-deals-carousel') || card.closest('.bDTyuX');
    if (isSpecialDeals) {
      if (price) price.textContent = p.price_sale ? formatBaht(p.price_sale) : "สอบถามราคา";
      
      const discount = card.querySelector('.sc-950339a4-0, .dxjDKr');
      if (discount) discount.textContent = p.discount;
      
      const original = card.querySelector('del');
      if (original) original.textContent = p.discount ? formatBaht(p.price_before) : "";
      
      const flashSale = card.querySelector('.flash-sale-container');
      if (flashSale) {
        flashSale.innerHTML = '<span class="toJUj">เหลือเวลาอีก</span> <span class="flash-sale-right">9D 16:09:31</span>';
      }
      
      card.querySelectorAll('.hTkHfd, .fZHvio').forEach(n => { n.textContent = ''; });
    } else {
      if(price) price.textContent=p.price_sale == null ? 'ตรวจสอบราคาที่ JIB' : formatBaht(p.price_sale);
      card.querySelectorAll('del,.sc-950339a4-0,.flash-sale-container,.hTkHfd,.fZHvio').forEach(n=>{n.textContent='';});
    const details = card.querySelector(':scope > a + a');
    if (details && p.pcSpecs) details.innerHTML = renderPcSetSpecs(p.pcSpecs);
    if (details && p.cpuSpecs) details.innerHTML = renderCpuCardSpecs(p.cpuSpecs);
      const discount=card.querySelector('.sc-950339a4-0');
      if(discount)discount.textContent=p.discount;
      const original=card.querySelector('del');
      if(original && p.discount)original.textContent=formatBaht(p.price_before);
    }
  });
  const seenBanners=new Set();
  const banners=data.banners.filter(b=>{
    const key=b.image.split('?')[0];
    if(!b.image.includes('/banner/') || seenBanners.has(key))return false;
    seenBanners.add(key);return true;
  });
  document.querySelectorAll('img[alt^="banner_"]').forEach((img,i)=>{
    const b=banners[i % banners.length]; if(!b)return;
    img.src=b.image;img.alt=b.title;img.removeAttribute('srcset');
    if(img.closest('a'))img.closest('a').href=b.url;
  });
  const branchCards=[...document.querySelectorAll('div[style*="height:80px"],div[style*="height: 80px"]')].filter(c=>c.querySelector('h3'));
  branchCards.forEach((card,i)=>{
    const b=data.branches[i];if(!b)return;
    card.querySelector('h3').textContent=b.title;
    const phone=card.querySelector('span');if(phone)phone.textContent='โทร. '+b.phone;
    card.querySelectorAll('a').forEach(a=>{a.href=b.url;});
    card.title=b.detail;
  });
  const seo=document.querySelector('.styles_container__tomjW');
  if(seo){
    const h=seo.querySelector('h1');if(h)h.textContent='JIB คอมพิวเตอร์ โน้ตบุ๊ก และอุปกรณ์ไอที';
    const p=seo.querySelector('p');if(p)p.textContent='เลือกซื้อคอมพิวเตอร์เซ็ต JIB Maru และ JIB Zarukon โน้ตบุ๊ก อุปกรณ์ประกอบคอม จอภาพ เกมมิ่งเกียร์ สมาร์ทโฟน และแท็บเล็ต พร้อมดูโปรโมชั่นและค้นหาสาขาได้ที่ JIB Online';
    const b=seo.querySelector('button');if(b){b.textContent='ติดต่อ JIB';b.onclick=()=>window.location.assign('https://page.line.me/jibonline');}
  }
  document.querySelectorAll('h2').forEach(h=>{
    if(h.textContent.includes('สาขา iHAVECPU'))h.textContent='สาขา JIB';
    if(h.textContent.includes('สินค้า DIY ของ iHAVECPU'))h.textContent='สินค้า DIY ของ JIB';
  });
  const loc=document.querySelector('.ModalStoreLocator_name__VeUPS');
  if(loc){loc.textContent=data.branches[0].title;}
  const tel=document.querySelector('.ModalStoreLocator_tel__Zn4IT');if(tel)tel.textContent=data.branches[0].phone;
  const detail=document.querySelector('.ModalStoreLocator_storeDetail__4LHoI p');if(detail)detail.textContent=data.branches[0].detail;
  const locTitle=document.querySelector('.ModalStoreLocator_titlestore__SZG_W');if(locTitle)locTitle.textContent='สาขา JIB';
  document.querySelectorAll('.fxiIXh').forEach((h,i)=>{
    const article = window.JIB_BLOG_ARTICLES?.[i];
    if (!article) return;
    h.textContent = article.title;
    const card=h.closest('.sc-a8a7b0bb-0');if(!card)return;
    const img=card.querySelector('img');if(img){img.src=article.image;img.alt=article.title;img.removeAttribute('srcset');}
    const desc=card.querySelector('.iFqTkC');if(desc)desc.textContent=article.category;
    const date=card.querySelector('.eaFmUZ');if(date)date.textContent=new Intl.DateTimeFormat('th-TH', {dateStyle:'medium'}).format(new Date(article.date + 'T00:00:00'));
    card.querySelectorAll('a').forEach(a=>a.href=article.url);
  });
  document.querySelectorAll('p').forEach(p=>{
    if(p.textContent.includes('iHAVECPU'))p.textContent='เลือกอุปกรณ์ประกอบคอมพิวเตอร์และตรวจสอบรายละเอียดสินค้าได้ที่ JIB Online';
  });
  document.querySelectorAll('img').forEach((img,i)=>{
    if (img.closest('.diy-banner-row')) return;
    // Product-set category icons are deliberately rendered as 30px thumbnails.
    // Keep them out of the broad legacy iHAVECPU image replacement below.
    if (img.closest('.bQkqWd')) return;
    if (img.closest('.by-order-carousel')) return;
    if(img.closest('.brand-showcase-container') || img.classList.contains('brand-logo-img') || img.closest('#new-arrivals-carousel') || img.closest('.wAZkf'))return;
    if(!/ihcupload|ihavecpu/i.test(img.src))return;
    const b=banners[i%banners.length];
    const isBanner=/banner|slide|article|popup/i.test(img.src);
    img.src=isBanner?b.image:'assets/images/logo.png';img.alt=isBanner?b.title:'JIB';img.removeAttribute('srcset');
    if(img.closest('a'))img.closest('a').href=isBanner?b.url:data.source;
  });
  document.querySelector('meta[property="og:image"]')?.setAttribute('content','assets/images/logo.png');
}
