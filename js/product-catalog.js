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
