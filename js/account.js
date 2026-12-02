(() => {
  const KEYS = {
    name: "jibAccountName",
    phone: "jibAccountPhone",
    email: "jibAccountEmail",
    passwordHash: "jibAccountPasswordHash",
    loggedIn: "jibAccountLoggedIn"
  };

  const accountMarkup = `
    <dialog id="site-account-dialog" class="site-dialog" aria-labelledby="account-dialog-title">
      <div class="site-dialog-shell">
        <button type="button" class="site-dialog-close" data-dialog-close aria-label="ปิด">×</button>
        <img class="site-dialog-brand" src="assets/images/logo_c.png" alt="JIB">

        <section class="account-view" data-account-view="login">
          <h2 id="account-dialog-title">เข้าสู่ระบบ</h2>
          <p class="site-dialog-lead">เข้าสู่ระบบด้วยบัญชีที่สมัครไว้ในเบราว์เซอร์นี้</p>
          <form id="site-login-form" class="account-form">
            <label class="account-field"><span>อีเมล</span><input id="site-login-email" type="email" autocomplete="email" required></label>
            <label class="account-field"><span>รหัสผ่าน</span><input id="site-login-password" type="password" autocomplete="current-password" required></label>
            <label class="account-remember"><input id="site-login-remember" type="checkbox" checked> จดจำการเข้าสู่ระบบ</label>
            <button class="account-primary" type="submit">เข้าสู่ระบบ</button>
          </form>
          <p class="account-switch">ยังไม่มีบัญชี? <button type="button" data-account-switch="signup">สมัครสมาชิก</button></p>
          <p id="site-login-message" class="account-message" role="status"></p>
        </section>

        <section class="account-view" data-account-view="signup" hidden>
          <h2>สมัครสมาชิก</h2>
          <p class="site-dialog-lead">สร้างบัญชีตัวอย่างสำหรับใช้งานบนอุปกรณ์นี้</p>
          <form id="site-signup-form" class="account-form">
            <div class="account-form-row">
              <label class="account-field"><span>ชื่อที่แสดง</span><input id="site-signup-name" type="text" autocomplete="name" minlength="2" required></label>
              <label class="account-field"><span>เบอร์โทรศัพท์</span><input id="site-signup-phone" type="tel" autocomplete="tel" inputmode="tel" required></label>
            </div>
            <label class="account-field"><span>อีเมล</span><input id="site-signup-email" type="email" autocomplete="email" required></label>
            <div class="account-form-row">
              <label class="account-field"><span>รหัสผ่าน</span><input id="site-signup-password" type="password" autocomplete="new-password" minlength="6" required></label>
              <label class="account-field"><span>ยืนยันรหัสผ่าน</span><input id="site-signup-confirm" type="password" autocomplete="new-password" minlength="6" required></label>
            </div>
            <button class="account-primary" type="submit">สมัครสมาชิก</button>
          </form>
          <p class="account-switch">เป็นสมาชิกแล้ว? <button type="button" data-account-switch="login">เข้าสู่ระบบ</button></p>
          <p id="site-signup-message" class="account-message" role="status"></p>
          <p class="account-demo-note">บัญชีนี้เป็นระบบสาธิตและเก็บข้อมูลเฉพาะในเบราว์เซอร์ของคุณ ไม่ได้ส่งข้อมูลไปยังระบบสมาชิก JIB Online</p>
        </section>

        <section class="account-view" data-account-view="account" hidden>
          <h2>บัญชีของฉัน</h2>
          <p class="site-dialog-lead">ข้อมูลบัญชีที่บันทึกไว้ในเบราว์เซอร์นี้</p>
          <div class="account-profile">
            <div class="account-profile-row"><span>ชื่อ</span><strong id="site-account-name">-</strong></div>
            <div class="account-profile-row"><span>อีเมล</span><strong id="site-account-email">-</strong></div>
            <div class="account-profile-row"><span>โทรศัพท์</span><strong id="site-account-phone">-</strong></div>
          </div>
          <button id="site-logout-button" class="account-secondary" type="button">ออกจากระบบ</button>
          <p id="site-account-message" class="account-message" role="status"></p>
        </section>
      </div>
    </dialog>

    <dialog id="site-tracking-dialog" class="site-dialog tracking-dialog" aria-labelledby="tracking-dialog-title">
      <div class="site-dialog-shell">
        <button type="button" class="site-dialog-close" data-dialog-close aria-label="ปิด">×</button>
        <img class="site-dialog-brand" src="assets/images/logo_c.png" alt="JIB">
        <h2 id="tracking-dialog-title">เช็กสถานะการจัดส่ง</h2>
        <p class="site-dialog-lead">กรอกหมายเลขพัสดุหรือหมายเลขคำสั่งซื้อ เพื่อตรวจสอบสถานะตัวอย่าง</p>
        <form id="site-tracking-form" class="tracking-form">
          <input id="site-tracking-input" type="text" placeholder="เช่น JIB111, JIB222, JIB333 หรือ JIB444" autocomplete="off" required>
          <button class="tracking-search-button" type="submit">ค้นหา</button>
        </form>
        <p id="site-tracking-message" class="account-message" role="status"></p>
        <section id="site-tracking-result" class="tracking-result" hidden>
          <div class="tracking-result-head">
            <div><span>หมายเลขพัสดุ</span><strong id="site-tracking-number">-</strong></div>
            <div id="site-tracking-status" class="tracking-status-badge">เตรียมสินค้า</div>
          </div>
          <div class="tracking-steps" aria-label="ลำดับสถานะการจัดส่ง">
            <div class="tracking-step"><span class="tracking-step-circle">1</span><span>เตรียมสินค้า</span></div>
            <div class="tracking-step"><span class="tracking-step-circle">2</span><span>ส่งออกจากคลัง</span></div>
            <div class="tracking-step"><span class="tracking-step-circle">3</span><span>อยู่ระหว่างขนส่ง</span></div>
            <div class="tracking-step"><span class="tracking-step-circle">4</span><span>จัดส่งสำเร็จ</span></div>
          </div>
        </section>
        <p class="account-demo-note">สถานะนี้เป็นข้อมูลตัวอย่าง สำหรับคำสั่งซื้อจริงกรุณาตรวจสอบผ่าน JIB Online หรือโทร 02-017-4444</p>
      </div>
    </dialog>`;

  document.body.insertAdjacentHTML("beforeend", accountMarkup);

  const currentPage = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const mobileHeader = `
    <header class="site-mobile-top-header">
      <div class="site-mobile-top-row">
        <a class="site-mobile-brand" href="index.html" aria-label="หน้าแรก JIB">
          <img src="assets/images/logo_c.png" alt="JIB">
        </a>
        <a class="site-mobile-nearby" href="contact.html">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-12A7 7 0 1 0 5 9c0 5.8 7 12 7 12Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="9" r="2.3" fill="currentColor"/></svg>
          <span>ค้นหาร้านค้าใกล้คุณ</span>
          <svg class="site-mobile-nearby-chevron" viewBox="0 0 20 20" aria-hidden="true"><path d="m7.5 4 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </a>
      </div>
      <form id="site-mobile-search" class="site-mobile-search" role="search">
        <button type="submit" aria-label="ค้นหา"><img src="assets/images/icons/search.svg" alt=""></button>
        <input id="site-mobile-search-input" type="search" placeholder="ค้นหาสินค้า" aria-label="ค้นหาสินค้า">
      </form>
    </header>`;
  document.body.insertAdjacentHTML("beforeend", mobileHeader);

  const mobileCategoryData = [
    { key: "diy", label: "จัดสเปกคอม", icon: "tools.svg", children: ["จัดสเปกคอมตามงบ", "เลือกอุปกรณ์ด้วยตัวเอง", "ดูชุดคอมแนะนำ"] },
    { key: "computer-set", label: "คอมพิวเตอร์เซต\nโปรโมชั่น", icon: "pc-display.svg", children: ["เซตรายเดือน", "เซตโปรโมชั่น", "คอมพร้อมจอ", "ดูทั้งหมด"] },
    { key: "notebook", label: "โน้ตบุ๊ก", icon: "laptop2.svg", children: ["โน้ตบุ๊กเล่นเกม", "โน้ตบุ๊กบางเบา", "โน้ตบุ๊กสำหรับองค์กร", "ดูทั้งหมด"] },
    { key: "desktop", label: "คอมพิวเตอร์ตั้งโต๊ะ", icon: "display.svg", children: ["คอมพิวเตอร์สำหรับบ้าน", "คอมพิวเตอร์สำนักงาน", "เกมมิ่งเดสก์ท็อป", "ดูทั้งหมด"] },
    { key: "tablet", label: "แท็บเล็ต", icon: "phone.svg", children: ["แท็บเล็ต Android", "แท็บเล็ตสำหรับทำงาน", "อุปกรณ์เสริมแท็บเล็ต", "ดูทั้งหมด"] },
    { key: "cpu", label: "ซีพียู", icon: "cpu.svg", children: ["ซีพียู Intel", "ซีพียู AMD", "Socket AM4 / AM5", "ดูทั้งหมด"] },
    { key: "gpu", label: "การ์ดจอ", icon: "gpu-card.svg", children: ["NVIDIA GeForce", "AMD Radeon", "การ์ดจอสำหรับทำงาน", "ดูทั้งหมด"] },
    { key: "mainboard", label: "เมนบอร์ด", icon: "motherboard.svg", children: ["เมนบอร์ด Intel", "เมนบอร์ด AMD", "ATX / Micro ATX", "ดูทั้งหมด"] },
    { key: "ram", label: "แรม", icon: "memory.svg", children: ["DDR4", "DDR5", "แรมโน้ตบุ๊ก", "ดูทั้งหมด"] },
    { key: "storage", label: "ฮาร์ดดิสก์ และ เอสเอสดี", icon: "safe2.svg", children: ["SSD M.2", "SSD SATA", "Harddisk", "ดูทั้งหมด"] },
    { key: "psu", label: "พาวเวอร์ซัพพลาย", icon: "plugin.svg", children: ["80 Plus Bronze", "80 Plus Gold", "Modular", "ดูทั้งหมด"] },
    { key: "case", label: "เคส", icon: "case.svg", children: ["ATX Case", "Micro ATX Case", "Mini ITX Case", "ดูทั้งหมด"] },
    { key: "cooling", label: "ชุดระบายความร้อน", icon: "fan.svg", children: ["ชุดน้ำปิด", "ซิงค์ลม", "พัดลมเคส", "ดูทั้งหมด"] },
    { key: "gaming", label: "เกมมิ่งเกียร์", icon: "controller.svg", children: ["เกมมิ่งคีย์บอร์ด", "เกมมิ่งเมาส์", "เกมคอนโทรลเลอร์", "ดูทั้งหมด"] },
    { key: "monitor", label: "จอมอนิเตอร์", icon: "display.svg", children: ["จอเกมมิ่ง", "จอทำงาน", "จอ 2K / 4K", "ดูทั้งหมด"] },
    { key: "keyboard", label: "คีย์บอร์ด", icon: "keyboard.svg", children: ["Mechanical Keyboard", "Wireless Keyboard", "Keyboard Set", "ดูทั้งหมด"] },
    { key: "mouse", label: "เมาส์", icon: "mouse2.svg", children: ["Gaming Mouse", "Wireless Mouse", "Mouse Pad", "ดูทั้งหมด"] },
    { key: "speaker", label: "ลำโพง", icon: "youtubecolor.svg", children: ["ลำโพงคอมพิวเตอร์", "Bluetooth Speaker", "Headset", "ดูทั้งหมด"] },
    { key: "chair", label: "เก้าอี้เกมมิ่ง", icon: "controller.svg", children: ["Gaming Chair", "Ergonomic Chair", "อุปกรณ์เสริมเก้าอี้", "ดูทั้งหมด"] },
    { key: "desk", label: "โต๊ะเกมมิ่ง", icon: "display.svg", children: ["Gaming Desk", "โต๊ะปรับระดับ", "อุปกรณ์จัดโต๊ะ", "ดูทั้งหมด"] },
    { key: "streaming", label: "อุปกรณ์สตรีมมิ่ง", icon: "youtube.svg", children: ["Webcam", "Capture Card", "Microphone", "ดูทั้งหมด"] },
    { key: "accessory", label: "อุปกรณ์เสริม", icon: "plugin.svg", children: ["อุปกรณ์สำรองไฟ", "สายเชื่อมต่อ", "USB Hub", "ดูทั้งหมด"] },
    { key: "software", label: "ซอฟต์แวร์", icon: "_grid-fill.svg", children: ["Windows", "Microsoft Office", "โปรแกรมรักษาความปลอดภัย", "ดูทั้งหมด"] },
    { key: "smartwatch", label: "สมาร์ทวอทช์", icon: "alarm-clock.svg", children: ["Smart Watch", "Fitness Tracker", "อุปกรณ์เสริม", "ดูทั้งหมด"] }
  ];

  const mobileCategoryGrid = mobileCategoryData.map((item) => `
    <button class="mobile-category-tile" type="button" data-mobile-category="${item.key}">
      <img src="assets/images/icons/${item.icon}" alt="">
      <span>${item.label.replace("\n", "<br>")}</span>
    </button>`).join("");

  const mobileCategoryExplorer = `
    <section id="site-mobile-category-explorer" class="site-mobile-category-explorer" aria-label="หมวดหมู่สินค้า" hidden>
      <div class="mobile-category-grid-view">
        <div class="mobile-category-grid">${mobileCategoryGrid}</div>
      </div>
      <div class="mobile-category-sub-view" hidden>
        <aside class="mobile-category-rail" aria-label="เลือกหมวดหมู่"></aside>
        <main class="mobile-category-sub-list" aria-live="polite"></main>
      </div>
    </section>`;
  document.body.insertAdjacentHTML("beforeend", mobileCategoryExplorer);

  const mobileNavigation = `
    <nav class="site-mobile-bottom-nav" aria-label="เมนูหลักมือถือ">
      <a href="index.html" class="site-mobile-nav-item ${currentPage === "index.html" ? "is-active" : ""}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.8 12 3l9 7.8v9.7a.5.5 0 0 1-.5.5h-5.2v-6.2H8.7V21H3.5a.5.5 0 0 1-.5-.5v-9.7Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
        <span>หน้าหลัก</span>
      </a>
      <button type="button" class="site-mobile-nav-item site-mobile-category-button ${currentPage === "category.html" ? "is-active" : ""}" aria-label="เปิดหมวดหมู่สินค้า">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/></svg>
        <span>หมวดหมู่</span>
      </button>
      <a href="diy.html" class="site-mobile-nav-item ${currentPage === "diy.html" ? "is-active" : ""}">
        <img src="assets/images/icons/tools.svg" alt="">
        <span>จัดสเปกคอม</span>
      </a>
      <a href="cart.html" class="site-mobile-nav-item site-mobile-cart-button ${currentPage === "cart.html" || currentPage === "checkout.html" ? "is-active" : ""}" aria-label="ตะกร้าสินค้า">
        <img src="assets/images/icons/bag.svg" alt="">
        <span>ตะกร้า</span>
      </a>
      <button type="button" class="site-mobile-nav-item" aria-label="เข้าสู่ระบบ">
        <img src="assets/images/icons/user.svg" alt="">
        <span>บัญชี</span>
      </button>
    </nav>`;
  document.body.insertAdjacentHTML("beforeend", mobileNavigation);

  const mobileSearchForm = document.getElementById("site-mobile-search");
  const mobileSearchInput = document.getElementById("site-mobile-search-input");
  mobileSearchForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = mobileSearchInput.value.trim();
    if (!query) return;
    const targetInput = Array.from(document.querySelectorAll('input[type="search"], input.search-field'))
      .find((input) => input !== mobileSearchInput && !input.closest(".site-mobile-top-header"));
    if (!targetInput) {
      window.location.assign(`index.html?q=${encodeURIComponent(query)}`);
      return;
    }
    targetInput.value = query;
    targetInput.dispatchEvent(new Event("input", { bubbles: true }));
    const targetForm = targetInput.closest("form");
    if (targetForm) targetForm.requestSubmit();
    else targetInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  });

  const mobileCategoryButton = document.querySelector(".site-mobile-category-button");
  const mobileCategoryPanel = document.getElementById("site-mobile-category-explorer");
  const mobileCategoryGridView = mobileCategoryPanel?.querySelector(".mobile-category-grid-view");
  const mobileCategorySubView = mobileCategoryPanel?.querySelector(".mobile-category-sub-view");
  const mobileCategoryRail = mobileCategoryPanel?.querySelector(".mobile-category-rail");
  const mobileCategorySubList = mobileCategoryPanel?.querySelector(".mobile-category-sub-list");

  const categoryUrl = (category, child) => `category.html?category=${encodeURIComponent(category.key)}&sub=${encodeURIComponent(child)}`;

  const renderMobileSubcategory = (categoryKey) => {
    const selected = mobileCategoryData.find((item) => item.key === categoryKey) || mobileCategoryData[2];
    mobileCategoryRail.innerHTML = mobileCategoryData.map((item) => `
      <button type="button" class="mobile-category-rail-item ${item.key === selected.key ? "is-active" : ""}" data-mobile-rail="${item.key}">
        <img src="assets/images/icons/${item.icon}" alt=""><span>${item.label.replace("\n", " ")}</span>
      </button>`).join("");
    mobileCategorySubList.innerHTML = `
      <h2>${selected.label.replace("\n", " ")}</h2>
      <div class="mobile-category-sub-links">
        ${selected.children.map((child) => `<a href="${categoryUrl(selected, child)}">${child}<span>›</span></a>`).join("")}
      </div>`;
    mobileCategoryGridView.hidden = true;
    mobileCategorySubView.hidden = false;
    mobileCategoryRail.querySelectorAll("[data-mobile-rail]").forEach((button) => {
      button.addEventListener("click", () => renderMobileSubcategory(button.dataset.mobileRail));
    });
  };

  const closeMobileCategories = () => {
    mobileCategoryPanel.hidden = true;
    mobileCategoryGridView.hidden = false;
    mobileCategorySubView.hidden = true;
    mobileCategoryButton?.classList.remove("is-active");
    mobileCategoryButton?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("mobile-category-open");
  };

  mobileCategoryPanel?.querySelectorAll("[data-mobile-category]").forEach((button) => {
    button.addEventListener("click", () => renderMobileSubcategory(button.dataset.mobileCategory));
  });

  mobileCategoryButton?.addEventListener("click", () => {
    if (!mobileCategoryPanel.hidden) {
      closeMobileCategories();
      return;
    }
    mobileCategoryPanel.hidden = false;
    mobileCategoryGridView.hidden = false;
    mobileCategorySubView.hidden = true;
    mobileCategoryButton.classList.add("is-active");
    mobileCategoryButton.setAttribute("aria-expanded", "true");
    document.body.classList.add("mobile-category-open");
  });

  window.addEventListener("pageshow", () => {
    if (innerWidth > 900) closeMobileCategories();
  });

  const accountDialog = document.getElementById("site-account-dialog");
  const trackingDialog = document.getElementById("site-tracking-dialog");
  const accountViews = [...accountDialog.querySelectorAll("[data-account-view]")];
  const loginMessage = document.getElementById("site-login-message");
  const signupMessage = document.getElementById("site-signup-message");
  const accountMessage = document.getElementById("site-account-message");

  const setMessage = (element, text = "", type = "") => {
    element.textContent = text;
    element.className = `account-message${type ? ` is-${type}` : ""}`;
  };

  const isLoggedIn = () => localStorage.getItem(KEYS.loggedIn) === "true"
    || sessionStorage.getItem(KEYS.loggedIn) === "true";

  const openDialog = (dialog) => {
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  };

  const closeDialog = (dialog) => {
    if (typeof dialog.close === "function" && dialog.open) dialog.close();
    else dialog.removeAttribute("open");
  };

  const showAccountView = (name) => {
    accountViews.forEach((view) => { view.hidden = view.dataset.accountView !== name; });
    setMessage(loginMessage);
    setMessage(signupMessage);
    setMessage(accountMessage);
    if (name === "account") {
      document.getElementById("site-account-name").textContent = localStorage.getItem(KEYS.name) || "-";
      document.getElementById("site-account-email").textContent = localStorage.getItem(KEYS.email) || "-";
      document.getElementById("site-account-phone").textContent = localStorage.getItem(KEYS.phone) || "-";
    }
  };

  const accountTriggers = [...document.querySelectorAll('[aria-label="Toggle User Dialog"], [aria-label="เข้าสู่ระบบ"]')];
  const trackingTriggers = [...document.querySelectorAll('#checkTrackingNumber, [aria-label="บริการจัดส่ง"]')];

  const initialsFor = (name) => Array.from(name.trim()).filter((char) => char !== " ").slice(0, 2).join("").toUpperCase();

  const updateAccountTriggers = () => {
    const loggedIn = isLoggedIn();
    const initials = initialsFor(localStorage.getItem(KEYS.name) || "JIB");
    accountTriggers.forEach((trigger) => {
      trigger.classList.toggle("account-logged-in", loggedIn);
      trigger.setAttribute("aria-label", loggedIn ? "บัญชีของฉัน" : "เข้าสู่ระบบ");
      let badge = trigger.querySelector(".account-trigger-initials");
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "account-trigger-initials";
        trigger.appendChild(badge);
      }
      badge.textContent = initials;
    });
  };

  accountTriggers.forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      showAccountView(isLoggedIn() ? "account" : "login");
      const savedEmail = localStorage.getItem(KEYS.email);
      if (savedEmail) document.getElementById("site-login-email").value = savedEmail;
      openDialog(accountDialog);
    });
  });

  trackingTriggers.forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      setMessage(document.getElementById("site-tracking-message"));
      document.getElementById("site-tracking-result").hidden = true;
      openDialog(trackingDialog);
    });
  });

  document.querySelectorAll("[data-dialog-close]").forEach((button) => {
    button.addEventListener("click", () => closeDialog(button.closest("dialog")));
  });

  [accountDialog, trackingDialog].forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog(dialog);
    });
  });

  accountDialog.querySelectorAll("[data-account-switch]").forEach((button) => {
    button.addEventListener("click", () => showAccountView(button.dataset.accountSwitch));
  });

  const hashPassword = async (password) => {
    const bytes = new TextEncoder().encode(password);
    const hash = await crypto.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(hash)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  };

  document.getElementById("site-signup-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = document.getElementById("site-signup-name").value.trim();
    const phone = document.getElementById("site-signup-phone").value.trim();
    const email = document.getElementById("site-signup-email").value.trim().toLowerCase();
    const password = document.getElementById("site-signup-password").value;
    const confirmPassword = document.getElementById("site-signup-confirm").value;

    if (password !== confirmPassword) {
      setMessage(signupMessage, "รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน", "error");
      return;
    }

    try {
      localStorage.setItem(KEYS.name, name);
      localStorage.setItem(KEYS.phone, phone);
      localStorage.setItem(KEYS.email, email);
      localStorage.setItem(KEYS.passwordHash, await hashPassword(password));
      document.getElementById("site-login-email").value = email;
      document.getElementById("site-login-password").value = "";
      showAccountView("login");
      setMessage(loginMessage, "สมัครสมาชิกสำเร็จ กรุณาเข้าสู่ระบบ", "success");
    } catch (error) {
      console.error("Account signup failed", error);
      setMessage(signupMessage, "ไม่สามารถสมัครสมาชิกได้ กรุณาลองใหม่", "error");
    }
  });

  document.getElementById("site-login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.getElementById("site-login-email").value.trim().toLowerCase();
    const password = document.getElementById("site-login-password").value;
    const remember = document.getElementById("site-login-remember").checked;
    try {
      const correctEmail = localStorage.getItem(KEYS.email);
      const correctHash = localStorage.getItem(KEYS.passwordHash);
      const enteredHash = await hashPassword(password);
      if (!correctHash || email !== correctEmail || enteredHash !== correctHash) {
        setMessage(loginMessage, "อีเมลหรือรหัสผ่านไม่ถูกต้อง", "error");
        return;
      }
      localStorage.removeItem(KEYS.loggedIn);
      sessionStorage.removeItem(KEYS.loggedIn);
      (remember ? localStorage : sessionStorage).setItem(KEYS.loggedIn, "true");
      updateAccountTriggers();
      showAccountView("account");
      setMessage(accountMessage, "เข้าสู่ระบบสำเร็จ", "success");
    } catch (error) {
      console.error("Account login failed", error);
      setMessage(loginMessage, "ไม่สามารถเข้าสู่ระบบได้ กรุณาลองใหม่", "error");
    }
  });

  document.getElementById("site-logout-button").addEventListener("click", () => {
    localStorage.removeItem(KEYS.loggedIn);
    sessionStorage.removeItem(KEYS.loggedIn);
    updateAccountTriggers();
    showAccountView("login");
    setMessage(loginMessage, "ออกจากระบบเรียบร้อยแล้ว", "success");
  });

  document.getElementById("site-tracking-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = document.getElementById("site-tracking-input");
    const trackingNumber = input.value.trim().toUpperCase();
    const message = document.getElementById("site-tracking-message");
    if (!trackingNumber) {
      setMessage(message, "กรุณากรอกหมายเลขพัสดุ", "error");
      return;
    }

    const demoStatus = { JIB111: 1, JIB222: 2, JIB333: 3, JIB444: 4 };
    const statusNames = ["เตรียมสินค้า", "ส่งออกจากคลัง", "อยู่ระหว่างขนส่ง", "จัดส่งสำเร็จ"];
    const currentStep = demoStatus[trackingNumber] || 1;
    document.getElementById("site-tracking-number").textContent = trackingNumber;
    document.getElementById("site-tracking-status").textContent = `${statusNames[currentStep - 1]} (ข้อมูลตัวอย่าง)`;
    document.querySelectorAll(".tracking-step").forEach((step, index) => {
      step.classList.toggle("is-active", index < currentStep);
    });
    document.getElementById("site-tracking-result").hidden = false;
    setMessage(message, `พบข้อมูลตัวอย่างสำหรับ ${trackingNumber}`, "success");
  });

  updateAccountTriggers();
})();
