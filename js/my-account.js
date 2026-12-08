(() => {
  const account = window.JIBAccount;
  const root = document.getElementById("member-main");
  const page = document.body.dataset.accountPage;
  const pages = {
    orders: ["คำสั่งซื้อ", "bag", "สถานะการสั่งซื้อ"],
    wishlist: ["สินค้าที่ถูกใจ", "heart", "รายการสินค้าโปรด"],
    tracking: ["เช็คสถานะการจัดส่ง", "truck"],
    profile: ["ข้อมูลส่วนตัว", "user"],
    address: ["ที่อยู่สำหรับจัดส่ง", "map-pin-2"],
    "tax-address": ["ที่อยู่สำหรับออกใบกำกับภาษี", "safe2"],
    payment: ["ช่องทางชำระเงิน", "payment"]
  };
  const statuses = [
    ["completed", "เสร็จสิ้น", "feedback-thumbs-up"],
    ["shipped", "จัดส่งแล้ว", "truck"],
    ["pending", "รอดำเนินการ", "alarm-clock"],
    ["awaiting-payment", "รอชำระเงิน", "payment"]
  ];
  const profileFields = [
    ["name", "ชื่อ-นามสกุล", "text", "required maxlength=100"],
    ["email", "อีเมลสำหรับติดต่อ", "email", "required maxlength=254"],
    ["phone", "เบอร์โทรศัพท์", "tel", "maxlength=20"],
    ["birthday", "วันเดือนปีเกิด", "date", ""],
    ["line", "LINE ID", "text", "maxlength=100"],
    ["facebook", "Facebook", "text", "maxlength=200"]
  ];
  const money = new Intl.NumberFormat("th-TH", { style: "currency", currency: "THB" });
  const date = new Intl.DateTimeFormat("th-TH", { dateStyle: "long" });
  const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const icon = (name) => `<img class="member-icon" src="assets/images/icons/${name}.svg" alt="">`;
  const sidebarGroup = (label, keys) => `<div class="member-menu-group"><h2>${label}</h2>
    ${keys.map((key) => `<a href="${key}.html"${key === page ? ' aria-current="page"' : ""}><span class="member-icon sidebar-menu-icon" data-sidebar-icon="${pages[key][1]}" aria-hidden="true"></span>${pages[key][0]}</a>`).join("")}</div>`;
  const empty = (label) => `<p class="member-empty">${label}</p>`;
  const panel = () => root.querySelector("#member-panel");
  const notice = (text) => { root.querySelector("#member-notice").textContent = text; };
  const orderStatus = (order) => statuses.some(([id]) => id === order.status) ? order.status
    : order.simulated ? "pending" : "";
  const save = (field, value, refresh) => {
    try {
      if (!account.set(field, value)) return false;
      refresh?.();
      notice("บันทึกข้อมูลแล้ว");
      return true;
    } catch {
      notice("ไม่สามารถบันทึกข้อมูลในเบราว์เซอร์ได้");
      return false;
    }
  };

  function openEditor(title, fields, values, onSave) {
    const dialog = root.querySelector("dialog");
    dialog.innerHTML = `<form class="member-form">
      <h2 id="member-dialog-title">${title}</h2>
      ${fields.map(([key, label, type, attrs]) => `<label>${label}
        ${type === "textarea" ? `<textarea name="${key}" ${attrs}>${escape(values[key])}</textarea>`
          : `<input name="${key}" type="${type}" value="${escape(values[key])}" ${attrs}>`}
      </label>`).join("")}
      <p class="member-form-error" role="alert"></p>
      <div class="member-actions"><button type="button" data-cancel>ยกเลิก</button>
        <button class="member-primary" type="submit">บันทึก</button></div>
    </form>`;
    dialog.querySelector("[data-cancel]").onclick = () => dialog.close();
    dialog.querySelector("form").onsubmit = (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const values = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
      if ([...form.querySelectorAll("[required]")].some((input) => !values[input.name])) {
        dialog.querySelector(".member-form-error").textContent = "กรุณากรอกข้อมูลในช่องที่จำเป็น";
        return;
      }
      if (onSave(values)) dialog.close();
      else dialog.querySelector(".member-form-error").textContent = "ไม่สามารถบันทึกข้อมูลได้";
    };
    dialog.showModal();
  }

  function renderProfile() {
    const profile = account.profile();
    const orders = account.orders();
    const initials = Array.from((profile.name || profile.email).trim()).slice(0, 2).join("").toUpperCase();
    const birthday = profile.birthday ? new Date(profile.birthday + "T00:00:00") : null;
    panel().innerHTML = `
      <div class="member-profile-summary">
        <section class="member-card member-identity">
          <span class="member-avatar" aria-hidden="true">${escape(initials)}</span>
          <h2>${escape(profile.name || profile.email)}</h2>
        </section>
        <section class="member-card member-counts" aria-label="จำนวนคำสั่งซื้อ">
          ${statuses.map(([id, label, image]) => `<a href="orders.html?status=${id}">${icon(image)}
            <strong>${orders.filter((order) => orderStatus(order) === id).length}</strong><span>${label}</span></a>`).join("")}
        </section>
      </div>
      <dl class="member-card member-info">
        ${profileFields.map(([key, label]) => {
          const value = key === "birthday" && birthday && Number.isFinite(birthday.getTime()) ? date.format(birthday) : profile[key];
          return `<div><dt>${label}</dt><dd>${escape(value || "—")}</dd></div>`;
        }).join("")}
      </dl>`;
    root.querySelector("[data-page-action]").onclick = () => openEditor("แก้ไขข้อมูลส่วนตัว", profileFields, account.profile(), (values) => {
      if (!save("profile", values, renderProfile)) return false;
      account.changed();
      return true;
    });
  }

  function renderOrders() {
    panel().innerHTML = `<div class="member-card member-order-card">
      <label class="member-order-filter">สถานะการสั่งซื้อ
        <select id="member-order-filter"><option value="">ทั้งหมด</option>
          ${statuses.map(([id, label]) => `<option value="${id}">${label}</option>`).join("")}
        </select>
      </label><div id="member-orders"></div></div>`;
    const filter = panel().querySelector("select");
    const requested = new URLSearchParams(location.search).get("status");
    if (statuses.some(([id]) => id === requested)) filter.value = requested;
    const show = () => {
      const orders = account.orders().filter((order) => !filter.value || orderStatus(order) === filter.value);
      panel().querySelector("#member-orders").innerHTML = `<table class="member-table">
        <thead><tr><th>หมายเลขคำสั่งซื้อ</th><th>สถานะการสั่งซื้อ</th><th>เลขพัสดุ</th><th>ยอดทั้งหมด</th></tr></thead>
        <tbody>${orders.length ? orders.map((order) => `<tr><td>${escape(order.orderNumber)}</td>
          <td><span class="member-status">${statuses.find(([id]) => id === orderStatus(order))?.[1] || "—"}</span></td>
          <td>${escape(order.trackingNumber || "—")}</td><td>${Number.isFinite(order.total) ? money.format(order.total) : "—"}</td></tr>`).join("")
          : `<tr><td colspan="4">${empty("ไม่มีคำสั่งซื้อ")}</td></tr>`}</tbody></table>`;
    };
    filter.onchange = show;
    show();
  }

  function renderWishlist() {
    const wishlist = window.JIBWishlist;
    const products = wishlist.ids().map((id) => window.JIBCatalog.get(id)).filter(Boolean);
    panel().innerHTML = products.length ? `<ul class="member-card member-wishlist">
      ${products.map((product) => `<li><a class="member-wish-image" href="${escape(product.url)}">
        <img src="${escape(product.image)}" alt="${escape(product.title)}"></a><div class="member-wish-info">
        <a href="${escape(product.url)}">${escape(product.title)}</a>
        <strong>${product.price ? money.format(product.price) : "สอบถามราคา"}</strong>
        ${product.available ? "" : "<span>ไม่พร้อมสั่งซื้อ</span>"}</div>
        <div class="member-actions">
          <button class="member-primary" type="button" data-add="${escape(product.id)}"${product.available ? "" : " disabled"}>เพิ่มลงตะกร้า</button>
          <button type="button" data-remove="${escape(product.id)}">ลบ</button>
        </div></li>`).join("")}</ul>` : `<div class="member-card">${empty("ไม่มีสินค้า")}</div>`;
    panel().querySelectorAll(".member-wish-image img").forEach((image) => {
      const fallback = () => { image.src = "assets/images/icons/bag.svg"; };
      if (image.complete && !image.naturalWidth) fallback();
      else image.addEventListener("error", fallback, { once: true });
    });
    panel().onclick = (event) => {
      const button = event.target.closest("button");
      if (button?.dataset.add) window.JIBCart.addItem(button.dataset.add);
      if (button?.dataset.remove) {
        try { wishlist.remove(button.dataset.remove); notice("นำสินค้าออกจากรายการโปรดแล้ว"); }
        catch { notice("ไม่สามารถบันทึกรายการโปรดได้"); }
      }
    };
  }

  const addressFields = {
    address: [
      ["name", "ชื่อผู้รับ", "text", "required maxlength=100"],
      ["phone", "เบอร์โทรศัพท์", "tel", "required maxlength=20"],
      ["address", "รายละเอียดที่อยู่", "textarea", "required maxlength=300"],
      ["province", "จังหวัด", "text", "required maxlength=80"],
      ["postcode", "รหัสไปรษณีย์", "text", 'required inputmode="numeric" pattern="[0-9]{5}"']
    ],
    "tax-address": [
      ["name", "ชื่อบุคคลหรือบริษัท (ตัวอย่าง)", "text", "required maxlength=100"],
      ["taxId", "เลขประจำตัวผู้เสียภาษีตัวอย่าง", "text", "maxlength=30"],
      ["address", "ที่อยู่สำหรับออกใบกำกับภาษี (ตัวอย่าง)", "textarea", "required maxlength=300"],
      ["province", "จังหวัด", "text", "required maxlength=80"],
      ["postcode", "รหัสไปรษณีย์", "text", 'required inputmode="numeric" pattern="[0-9]{5}"']
    ]
  };
  function renderAddresses() {
    const shipping = page === "address";
    const records = account.get(page, []);
    const persist = (next) => save(page, next, renderAddresses);
    const edit = (record) => openEditor(record ? "แก้ไขที่อยู่" : "เพิ่มที่อยู่", addressFields[page], record || {}, (values) => {
      const latest = account.get(page, []);
      if (record) {
        if (!latest.some((item) => item.id === record.id)) return false;
        return persist(latest.map((item) => item.id === record.id ? { ...item, ...values } : item));
      }
      return persist([...latest, { ...values, id: crypto.randomUUID(), primary: shipping && !latest.length }]);
    });
    panel().innerHTML = `${shipping ? "" : '<p class="member-detail-note">ใช้ข้อมูลสมมติสำหรับใบกำกับภาษีตัวอย่าง</p>'}
      ${records.length ? `<ul class="member-address-grid">${records.map((record) => `<li class="member-card">
        <h2>${escape(record.name)}</h2>
        ${record.primary ? '<span class="member-status">ที่อยู่หลัก</span>' : ""}
        <p>${escape(record.address)} ${escape(record.province)} ${escape(record.postcode)}</p>
        <p>${escape(record.phone || record.taxId || "")}</p>
        <div class="member-actions">
          ${shipping && !record.primary ? `<button type="button" data-address-action="primary" data-id="${escape(record.id)}">ตั้งเป็นที่อยู่หลัก</button>` : ""}
          <button type="button" data-address-action="edit" data-id="${escape(record.id)}">แก้ไข</button>
          <button type="button" data-address-action="remove" data-id="${escape(record.id)}">ลบ</button>
        </div></li>`).join("")}</ul>` : `<div class="member-card">${empty("ยังไม่มีที่อยู่")}</div>`}`;
    root.querySelector("[data-page-action]").onclick = () => edit();
    panel().onclick = (event) => {
      const button = event.target.closest("[data-address-action]");
      if (!button) return;
      const current = account.get(page, []);
      const record = current.find(({ id }) => id === button.dataset.id);
      if (!record) return;
      if (button.dataset.addressAction === "edit") edit(record);
      if (button.dataset.addressAction === "primary") persist(current.map((item) => ({ ...item, primary: item.id === record.id })));
      if (button.dataset.addressAction === "remove" && window.confirm("ลบที่อยู่นี้หรือไม่?")) {
        const remaining = current.filter(({ id }) => id !== record.id);
        if (shipping && record.primary && remaining.length) remaining[0] = { ...remaining[0], primary: true };
        persist(remaining);
      }
    };
  }

  function renderPayment() {
    const methods = [["cod", "เก็บเงินปลายทาง"], ["promptpay", "พร้อมเพย์"], ["credit", "บัตรเครดิตหรือเดบิต"]];
    const selected = account.get("payment", "");
    panel().innerHTML = `<form class="member-card member-payment">
      <p class="member-detail-note">เลือกช่องทางจำลอง ระบบจะบันทึกเฉพาะชื่อช่องทางที่เลือก</p>
      ${methods.map(([id, label]) => `<label><input type="radio" name="method" value="${id}" required${id === selected ? " checked" : ""}> ${label}</label>`).join("")}
      <div class="member-actions"><button type="submit" class="member-primary">บันทึกช่องทาง</button></div>
    </form>`;
    panel().querySelector("form").onsubmit = (event) => {
      event.preventDefault();
      const value = new FormData(event.currentTarget).get("method");
      if (methods.some(([id]) => id === value)) save("payment", value);
    };
  }

  let renderedEmail;
  function renderPage() {
    renderedEmail = account.current();
    if (!renderedEmail) {
      root.innerHTML = `<section class="member-card member-guest"><h1>เข้าสู่ระบบเพื่อดูบัญชีของคุณ</h1>
        <a class="member-primary" href="index.html?login=1&amp;returnTo=${page}.html">เข้าสู่ระบบ</a></section>`;
      return;
    }
    const action = page === "profile" ? "แก้ไขข้อมูลส่วนตัว" : addressFields[page] ? "เพิ่มที่อยู่" : "";
    root.innerHTML = `<nav class="member-sidebar" aria-label="เมนูบัญชีสมาชิก">
      ${sidebarGroup("รายการ", ["orders", "wishlist", "tracking"])}
      ${sidebarGroup("บัญชี", ["profile", "address", "tax-address", "payment"])}
    </nav><section class="member-content">
      <div class="member-heading"><h1>${icon(pages[page][1])}${pages[page][2] || pages[page][0]}</h1>
        ${action ? `<button type="button" data-page-action>${action}</button>` : ""}</div>
      <p id="member-notice" role="status"></p><div id="member-panel"></div>
      <dialog class="member-dialog" aria-labelledby="member-dialog-title"></dialog>
    </section>`;
    ({ profile: renderProfile, orders: renderOrders, wishlist: renderWishlist,
      address: renderAddresses, "tax-address": renderAddresses, payment: renderPayment })[page]();
  }
  const refreshSession = () => { if (renderedEmail !== account.current()) renderPage(); };
  window.addEventListener("jib-account-changed", refreshSession);
  window.addEventListener("pageshow", refreshSession);
  if (page === "wishlist") {
    const refresh = () => { if (account.current()) renderWishlist(); };
    window.addEventListener("jib-wishlist-changed", refresh);
    window.addEventListener("storage", (event) => {
      if (event.key?.endsWith(":wishlist")) refresh();
    });
  }
  renderPage();
})();
