(() => {
  const ORDERS_KEY = "jibOrders";
  const money = (value) => new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB", minimumFractionDigits: 2 }).format(value);
  const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);

  document.addEventListener("DOMContentLoaded", () => {
    const cart = window.JIBCart;
    const form = document.getElementById("checkout-form");
    const list = document.getElementById("checkout-items");
    const submitButton = document.getElementById("checkout-submit");
    const consent = document.getElementById("checkout-consent");
    const errorMessage = document.getElementById("checkout-error");
    let submitting = false;
    let completed = false;

    const canOrder = (items) => items.length > 0 && items.every((item) => item.available);
    const totalFor = (items) => items.reduce((sum, item) => sum + (item.available ? item.price * item.quantity : 0), 0);
    const render = () => {
      const items = cart.getItems();
      const total = totalFor(items);
      list.innerHTML = items.length ? items.map((item) => `<article class="checkout-item">
        <img src="${escapeHtml(item.image)}" alt=""><div><h3>${escapeHtml(item.title)}</h3>
        <span>${item.available ? `${money(item.price)} × ${item.quantity}` : "ไม่พร้อมสั่งซื้อ กรุณาลบออกจากตะกร้า"}</span></div>
        <strong>${item.available ? money(item.price * item.quantity) : ""}</strong></article>`).join("") : "<p>ไม่มีสินค้าในตะกร้า</p>";
      const beforeTax = total / 1.07;
      document.getElementById("checkout-before-tax").textContent = money(beforeTax);
      document.getElementById("checkout-vat").textContent = money(total - beforeTax);
      document.getElementById("checkout-total").textContent = money(total);
      submitButton.disabled = submitting || completed || !consent.checked || !canOrder(items);
    };

    const validateCustomer = () => {
      for (const field of form.querySelectorAll("input[required], textarea[required]")) {
        field.value = field.value.trim();
        field.setCustomValidity(field.value ? "" : "กรุณากรอกข้อมูลในช่องนี้");
      }
      const phone = form.elements.phone;
      const normalized = phone.value.replace(/[\s()-]/g, "");
      if (phone.value) phone.setCustomValidity(/^(?:0|\+66)[1-9][0-9]{7,8}$/.test(normalized)
        ? "" : "กรุณากรอกเบอร์โทรศัพท์ไทยที่ถูกต้อง เช่น 0812345678 หรือ +66812345678");
      return form.reportValidity();
    };
    form.addEventListener("input", (event) => event.target.setCustomValidity?.(""));
    form.addEventListener("invalid", (event) => {
      const section = event.target.closest("details");
      if (section) section.open = true;
    }, true);

    const saveOrder = (expectedItems, customer, accountEmail) => {
      const items = cart.getItems();
      if (window.JIBAccount.current() !== accountEmail || !canOrder(items) || JSON.stringify(items) !== JSON.stringify(expectedItems)) {
        return null;
      }
      const now = new Date();
      const date = now.toISOString();
      const suffix = Array.from(crypto.getRandomValues(new Uint8Array(4)), (byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase();
      const orderNumber = `JIB${date.slice(2, 10).replaceAll("-", "")}${suffix}`;
      const order = { orderNumber, createdAt: date, accountEmail, customer, items, total: totalFor(items), simulated: true };
      const orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
      localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...orders]));
      cart.clear();
      return orderNumber;
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (submitting || completed || !consent.checked || !validateCustomer()) return;
      const expectedItems = cart.getItems();
      if (!canOrder(expectedItems)) {
        render();
        return;
      }
      const customer = Object.fromEntries(new FormData(form));
      const accountEmail = window.JIBAccount.current();
      submitting = true;
      errorMessage.textContent = "";
      render();
      try {
        const orderNumber = navigator.locks?.request
          ? await navigator.locks.request("jib-demo-checkout", () => saveOrder(expectedItems, customer, accountEmail))
          : saveOrder(expectedItems, customer, accountEmail);
        if (!orderNumber) {
          errorMessage.textContent = "ตะกร้ามีการเปลี่ยนแปลง กรุณาตรวจสอบรายการอีกครั้ง";
          return;
        }
        completed = true;
        document.getElementById("checkout-content").hidden = true;
        document.getElementById("checkout-success").hidden = false;
        document.getElementById("checkout-order-number").textContent = orderNumber;
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (error) {
        console.error("Unable to save demo order", error);
        errorMessage.textContent = "บันทึกคำสั่งซื้อตัวอย่างไม่สำเร็จ กรุณาลองใหม่";
      } finally {
        submitting = false;
        render();
      }
    });

    consent.addEventListener("change", render);
    document.addEventListener("jibcartchange", render);
    render();
  });

  document.querySelectorAll("[data-checkout-next]").forEach((button) => button.addEventListener("click", () => {
    const target = document.getElementById(button.dataset.checkoutNext);
    if (target) {
      target.open = true;
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }));
})();
