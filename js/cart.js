(() => {
  const CART_KEY = "jibCartItems";
  const catalog = window.JIBCatalog;

  const money = (value) => new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    minimumFractionDigits: 2
  }).format(value);

  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);

  const readCart = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY));
      if (!Array.isArray(saved)) return [];
      return saved.flatMap((item) => {
        const quantity = Number(item?.quantity);
        if (!item?.id || !Number.isSafeInteger(quantity) || quantity < 1) return [];
        const product = catalog.get(item.id);
        return [{
          ...(product || {
            id: String(item.id), title: item.title || "สินค้าไม่อยู่ในแค็ตตาล็อก",
            image: "assets/images/logo_c.png", price: 0, available: false
          }),
          quantity
        }];
      });
    } catch (error) {
      console.warn("Unable to read cart", error);
      return [];
    }
  };

  let items = readCart();

  const cartMarkup = `
    <div id="site-cart-backdrop" class="site-cart-backdrop" hidden></div>
    <aside id="site-cart-drawer" class="site-cart-drawer" aria-labelledby="site-cart-title" aria-hidden="true">
      <header class="site-cart-head">
        <img src="assets/images/icons/bag.svg" alt="">
        <strong id="site-cart-title"><span id="site-cart-count">0</span> ชิ้น</strong>
        <button class="site-cart-close" type="button" aria-label="ปิดตะกร้าสินค้า">×</button>
      </header>
      <div id="site-cart-items" class="site-cart-items"></div>
      <div class="site-cart-footer">
        <button id="site-cart-checkout" class="site-cart-checkout" type="button">สั่งซื้อ (<span id="site-cart-total">฿0.00</span>)</button>
        <a class="site-cart-view" href="cart.html">ดูสินค้าในตะกร้า</a>
      </div>
    </aside>`;

  document.body.insertAdjacentHTML("beforeend", cartMarkup);

  const drawer = document.getElementById("site-cart-drawer");
  const backdrop = document.getElementById("site-cart-backdrop");
  const itemsRoot = document.getElementById("site-cart-items");
  const countRoot = document.getElementById("site-cart-count");
  const totalRoot = document.getElementById("site-cart-total");
  const cartTriggers = [...document.querySelectorAll('[aria-label="Open shopping cart"], [aria-label="ตะกร้าสินค้า"]')];

  const totalQuantity = () => items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = () => items.reduce((sum, item) => sum + (item.available ? item.price * item.quantity : 0), 0);
  const canCheckout = () => items.length > 0 && items.every((item) => item.available);
  const saveCart = () => {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    render();
    document.dispatchEvent(new Event("jibcartchange"));
  };
  const refreshCart = () => {
    items = readCart();
    render();
    document.dispatchEvent(new Event("jibcartchange"));
  };

  const updateTriggerBadges = () => {
    const count = totalQuantity();
    cartTriggers.forEach((trigger) => {
      trigger.classList.add("site-cart-trigger");
      let badge = trigger.querySelector(".site-cart-trigger-badge");
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "site-cart-trigger-badge";
        trigger.appendChild(badge);
      }
      badge.textContent = String(count);
      badge.hidden = count === 0;
    });
  };

  const itemTemplate = (item) => {
    const title = escapeHtml(item.title);
    const image = `<img src="${escapeHtml(item.image)}" alt="${title}">`;
    return `
    <article class="site-cart-item" data-cart-id="${escapeHtml(item.id)}">
      <div class="site-cart-quantity" aria-label="จำนวนสินค้า">
        <button type="button" data-cart-action="increase" aria-label="เพิ่มจำนวน" ${item.available ? "" : "disabled"}>+</button>
        <strong>${item.quantity}</strong>
        <button type="button" data-cart-action="decrease" aria-label="ลดจำนวน" ${item.quantity <= 1 ? "disabled" : ""}>−</button>
      </div>
      ${item.url ? `<a class="site-cart-image" href="${item.url}">${image}</a>` : `<div class="site-cart-image">${image}</div>`}
      <div class="site-cart-item-info">
        ${item.url ? `<a href="${item.url}">${title}</a>` : `<strong>${title}</strong>`}
        <small>${item.available ? `${money(item.price)} x ${item.quantity}` : "ไม่พร้อมสั่งซื้อ กรุณาลบออกจากตะกร้า"}</small>
        ${item.available && item.original > item.price ? `<s>${money(item.original * item.quantity)}</s>` : ""}
        ${item.available ? `<strong>${money(item.price * item.quantity)}</strong>` : ""}
      </div>
      <button class="site-cart-remove" type="button" data-cart-action="remove" aria-label="ลบสินค้า">×</button>
    </article>`;
  };

  const emptyTemplate = () => `
    <div class="site-cart-empty">
      <img src="assets/images/icons/bag.svg" alt="">
      <strong>ยังไม่มีสินค้าในตะกร้า</strong>
      <span>เลือกสินค้าที่ต้องการแล้วเพิ่มลงในตะกร้า</span>
    </div>`;

  const renderPageCart = () => {
    const pageItems = document.getElementById("cart-page-items");
    const pageCount = document.getElementById("cart-page-count");
    const pageBeforeTax = document.getElementById("cart-page-before-tax");
    const pageVat = document.getElementById("cart-page-vat");
    const pageTotal = document.getElementById("cart-page-total");
    if (!pageItems) return;
    pageItems.innerHTML = items.length ? items.map(itemTemplate).join("") : emptyTemplate();
    pageCount.textContent = `${totalQuantity()} ชิ้น`;
    const beforeTax = totalPrice() / 1.07;
    if (pageBeforeTax) pageBeforeTax.textContent = money(beforeTax);
    if (pageVat) pageVat.textContent = money(totalPrice() - beforeTax);
    pageTotal.textContent = money(totalPrice());
  };

  const render = () => {
    const count = totalQuantity();
    itemsRoot.innerHTML = items.length ? items.map(itemTemplate).join("") : emptyTemplate();
    countRoot.textContent = String(count);
    totalRoot.textContent = money(totalPrice());
    document.getElementById("site-cart-checkout").disabled = !canCheckout();
    const pageCheckout = document.getElementById("cart-page-checkout");
    if (pageCheckout) pageCheckout.disabled = !canCheckout();
    updateTriggerBadges();
    renderPageCart();
  };

  const openCart = () => {
    refreshCart();
    backdrop.hidden = false;
    drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("site-cart-open");
    requestAnimationFrame(() => drawer.classList.add("is-open"));
  };

  const closeCart = () => {
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("site-cart-open");
    window.setTimeout(() => { backdrop.hidden = true; }, 220);
  };

  const changeItem = (id, action) => {
    items = readCart();
    const item = items.find((entry) => String(entry.id) === String(id));
    if (!item) return;
    if (action === "increase" && item.available) item.quantity += 1;
    if (action === "decrease" && item.quantity > 1) item.quantity -= 1;
    if (action === "remove") items = items.filter((entry) => String(entry.id) !== String(id));
    saveCart();
  };

  const handleCartAction = (event) => {
    const button = event.target.closest("[data-cart-action]");
    if (!button) return;
    const item = button.closest("[data-cart-id]");
    if (item) changeItem(item.dataset.cartId, button.dataset.cartAction);
  };

  itemsRoot.addEventListener("click", handleCartAction);
  document.getElementById("cart-page-items")?.addEventListener("click", handleCartAction);
  cartTriggers.forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      openCart();
    });
  });
  backdrop.addEventListener("click", closeCart);
  document.querySelector(".site-cart-close").addEventListener("click", closeCart);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drawer.classList.contains("is-open")) closeCart();
  });
  document.getElementById("site-cart-checkout").addEventListener("click", () => {
    refreshCart();
    if (!canCheckout()) return;
    window.location.href = "checkout.html";
  });
  document.getElementById("cart-page-checkout")?.addEventListener("click", () => {
    refreshCart();
    if (!canCheckout()) return;
    window.location.href = "checkout.html";
  });

  window.addEventListener("storage", (event) => {
    if (event.key === CART_KEY || event.key === null) refreshCart();
  });
  window.addEventListener("pageshow", refreshCart);

  window.JIBCart = {
    open: openCart,
    close: closeCart,
    getItems: readCart,
    clear: () => {
      items = [];
      saveCart();
    },
    addItem: (id, quantity = 1) => {
      const product = catalog.get(id);
      if (!product?.available || !Number.isSafeInteger(quantity) || quantity < 1) return false;
      items = readCart();
      const existing = items.find((item) => item.id === product.id);
      if (existing) existing.quantity += quantity;
      else items.push({ ...product, quantity });
      saveCart();
      openCart();
      return true;
    }
  };

  render();
})();
