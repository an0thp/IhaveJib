(() => {
  const products = new Map();
  const bundle = window.IHAVECPU_BUNDLE || {};
  const bundleRows = (source) => Array.isArray(source) ? source : Object.values(source || {}).flat();
  const amount = (value) => {
    const number = String(value ?? "").match(/[\d,]+(?:\.\d+)?/)?.[0];
    return Number(number?.replaceAll(",", "")) || 0;
  };
  const urlFor = (id) => `product.html?id=${encodeURIComponent(id)}`;

  for (const item of window.JIB_SNAPSHOT?.products || []) {
    const id = String(item.id);
    const original = amount(item.priceFields?.find((field) => field.class === "price")?.text);
    const price = amount(item.priceFields?.find((field) => field.class.split(" ").includes("price_total"))?.text) || original;
    products.set(id, { id, code: `JIB-${id}`, title: item.title, image: item.image, price, original, available: price > 0, url: urlFor(id) });
  }

  for (const item of Object.values(window.JIB_DIY_PRODUCTS || {}).flat()) {
    const id = String(item.id);
    if (products.has(id)) continue;
    products.set(id, {
      id, code: `JIB-${id}`, title: item.name, image: item.image, price: item.price, original: 0,
      available: item.price > 0, url: urlFor(id)
    });
  }

  const bundleId = (item) => `bundle-${item.product_id || item.sku}`;
  for (const source of [bundle.pcSetsByCategoryId, bundle.notebooksByBrandId, bundle.notebooksDefault,
    bundle.diyByCategoryId, bundle.accessoriesByAddition]) {
    for (const item of bundleRows(source)) {
      const code = item.product_id || item.sku;
      if (!code) continue;
      // A listing ID can belong to a different product in the JIB snapshot.
      const id = bundleId(item);
      if (products.has(id)) continue;
      const original = amount(item.price_before);
      const price = amount(item.price_sale) || original;
      products.set(id, {
        id, code: item.sku || `BUNDLE-${code}`, title: item.name_th, image: item.image800 || item.image, price, original,
        brand: item.brand, guide: item.size_guide_th,
        available: price > 0 && item.stock !== "0" && item.stock !== 0, url: urlFor(id)
      });
    }
  }

  window.JIBCatalog = {
    products: [...products.values()],
    get: (id) => products.get(String(id)) || products.get(`bundle-${id}`),
    fromBundle: (item) => products.get(bundleId(item))
  };
})();

/* --------------------------------------------------------------------------
   รูปสินค้าที่โหลดไม่ขึ้น (ลิงก์รูปฝั่ง jib.co.th บางตัว 404) ให้สลับเป็นรูป
   placeholder แทนไอคอนรูปเสียของเบราว์เซอร์ เหมือนที่เว็บต้นแบบทำ
   -------------------------------------------------------------------------- */
(() => {
  const FALLBACK =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">' +
        '<rect width="200" height="200" fill="#f6f9fc"/>' +
        '<rect x="52" y="62" width="96" height="76" rx="8" fill="none" stroke="#dae1e7" stroke-width="4"/>' +
        '<circle cx="78" cy="88" r="9" fill="#dae1e7"/>' +
        '<path d="M60 130l26-28 20 20 14-12 20 20z" fill="#dae1e7"/>' +
      "</svg>"
    );

  document.addEventListener(
    "error",
    (event) => {
      const img = event.target;
      if (!(img instanceof HTMLImageElement) || img.dataset.imageFallback) return;
      img.dataset.imageFallback = "1";
      img.src = FALLBACK;
    },
    true
  );
})();
