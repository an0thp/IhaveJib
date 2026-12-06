(() => {
  const main = document.querySelector("main");
  const menu = main.querySelector(":scope > .gArmAP");
  const loginPopup = document.getElementById("loginPopup");
  const loginForm = document.getElementById("loginForm");
  const loginEmail = document.getElementById("loginEmail");
  const signupPage = document.getElementById("signupPage");
  const trackingPage = document.getElementById("trackingPage");
  const dropdown = document.getElementById("userDropdown");
  const accountButton = document.getElementById("userAccountButton");
  const mobileAccount = document.querySelector('.site-mobile-bottom-nav button[aria-label="เข้าสู่ระบบ"]');
  const mobileNav = mobileAccount.closest("nav");
  const desktopDropdownParent = dropdown.parentElement;
  const initials = document.getElementById("userInitials");
  const accountIcon = accountButton.firstElementChild;
  const previousDisplay = new Map();
  const usesOriginalCredentials = () => {
    const currentHash = localStorage.getItem("jibAccountPasswordHash");
    return !currentHash || (currentHash === localStorage.getItem("signupPasswordHash")
      && localStorage.getItem("jibAccountEmail") === localStorage.getItem("signupEmail")?.toLowerCase());
  };
  const credential = (key, fallback) => localStorage.getItem(usesOriginalCredentials() ? key : fallback);
  const isLoggedIn = () => localStorage.getItem("isLoggedIn") === "true"
    || localStorage.getItem("jibAccountLoggedIn") === "true"
    || sessionStorage.getItem("jibAccountLoggedIn") === "true";

  function restoreStorefront() {
    previousDisplay.forEach((display, element) => { element.style.display = display; });
    previousDisplay.clear();
  }

  function showView(view) {
    if (menu.nextElementSibling !== view) main.insertBefore(view, menu.nextElementSibling);
    for (const child of main.children) {
      if (!previousDisplay.has(child)) previousDisplay.set(child, child.style.display);
      if (child !== menu) child.style.display = child === view ? "block" : "none";
    }
    window.scrollTo(0, 0);
  }

  function showLoginPopup() {
    loginEmail.value = credential("signupEmail", "jibAccountEmail") || "";
    loginPopup.style.display = "flex";
  }

  function closeLoginPopup() {
    loginPopup.style.display = "none";
    restoreStorefront();
  }

  document.getElementById("closeLogin").addEventListener("click", closeLoginPopup);
  loginPopup.addEventListener("click", (event) => {
    if (event.target === loginPopup) closeLoginPopup();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && loginPopup.style.display === "flex") closeLoginPopup();
  });

  document.getElementById("openSignup").addEventListener("click", (event) => {
    event.preventDefault();
    loginPopup.style.display = "none";
    showView(signupPage);
  });

  document.getElementById("signupLoginLink").addEventListener("click", (event) => {
    event.preventDefault();
    signupPage.style.display = "none";
    showLoginPopup();
  });

  async function hashPassword(password) {
    const bytes = new TextEncoder().encode(password);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  document.getElementById("signupForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;
    if (password !== document.getElementById("signupConfirmPassword").value) {
      alert("รหัสผ่านไม่ตรงกัน");
      return;
    }

    try {
      const hash = await hashPassword(password);
      localStorage.setItem("signupName", name);
      localStorage.setItem("signupEmail", email);
      localStorage.setItem("signupPasswordHash", hash);
      // Keep the account entry points on the other storefront pages compatible.
      localStorage.setItem("jibAccountName", name);
      localStorage.setItem("jibAccountEmail", email.toLowerCase());
      localStorage.setItem("jibAccountPasswordHash", hash);
      localStorage.setItem("jibAccountPhone", event.target.querySelector('input[type="tel"]').value.trim());
      alert("สมัครสมาชิกสำเร็จ");
      signupPage.style.display = "none";
      showLoginPopup();
    } catch (error) {
      console.error(error);
      alert("ไม่สามารถสมัครสมาชิกได้ กรุณาลองใหม่");
    }
  });

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = loginEmail.value.trim();
    const savedEmail = credential("signupEmail", "jibAccountEmail");
    const savedHash = credential("signupPasswordHash", "jibAccountPasswordHash");
    try {
      const enteredHash = await hashPassword(document.getElementById("loginPassword").value);
      const enteredEmail = usesOriginalCredentials() ? email : email.toLowerCase();
      if (!savedHash || savedEmail !== enteredEmail || savedHash !== enteredHash) {
        alert("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
        return;
      }
      localStorage.setItem("isLoggedIn", "true");
      if (!usesOriginalCredentials()) localStorage.setItem("jibAccountLoggedIn", "true");
      alert("เข้าสู่ระบบสำเร็จ");
      closeLoginPopup();
      updateUserInitials();
    } catch (error) {
      console.error(error);
      alert("ไม่สามารถเข้าสู่ระบบได้ กรุณาลองใหม่");
    }
  });

  function updateUserInitials() {
    const loggedIn = isLoggedIn();
    const name = credential("signupName", "jibAccountName")
      || credential("signupEmail", "jibAccountEmail")?.split("@")[0] || "";
    const text = Array.from(name.trim()).slice(0, 2).join("");
    initials.textContent = text;
    initials.style.display = loggedIn ? "flex" : "none";
    accountIcon.style.display = loggedIn ? "none" : "";
    accountButton.classList.toggle("account-logged-in", loggedIn);
    mobileAccount.classList.toggle("account-logged-in", loggedIn);
    mobileAccount.querySelector(".account-trigger-initials").textContent = text;
    if (!loggedIn) dropdown.style.display = "none";
  }

  const mobileInitials = document.createElement("span");
  mobileInitials.className = "account-trigger-initials";
  mobileAccount.appendChild(mobileInitials);

  function handleAccountClick(event) {
    event.stopPropagation();
    if (!isLoggedIn()) {
      showLoginPopup();
      return;
    }
    const mobile = event.currentTarget === mobileAccount;
    const parent = mobile ? mobileNav : desktopDropdownParent;
    const wasOpen = dropdown.parentElement === parent && dropdown.style.display === "block";
    if (dropdown.parentElement !== parent) parent.appendChild(dropdown);
    dropdown.style.display = wasOpen ? "none" : "block";
  }

  accountButton.addEventListener("click", handleAccountClick);
  mobileAccount.addEventListener("click", handleAccountClick);
  document.addEventListener("click", (event) => {
    if (!dropdown.contains(event.target)) dropdown.style.display = "none";
  });
  document.getElementById("myAccountBtn").addEventListener("click", () => {
    dropdown.style.display = "none";
  });
  document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("jibAccountLoggedIn");
    sessionStorage.removeItem("jibAccountLoggedIn");
    updateUserInitials();
    alert("ออกจากระบบสำเร็จ");
  });
  window.addEventListener("jib-account-changed", updateUserInitials);
  updateUserInitials();

  const trackingForm = document.getElementById("trackingForm");
  const trackingNotice = document.getElementById("trackingNotice");
  const trackingResult = document.getElementById("trackingResult");
  const trackingDescription = trackingPage.querySelector(".tracking-container > p:last-child");
  const demoStatus = new Map([["JIB111", 1], ["JIB222", 2], ["JIB333", 3], ["JIB444", 4]]);
  const statusNames = ["เตรียมสินค้า", "ส่งออกจากคลัง", "อยู่ระหว่างขนส่ง", "จัดส่งสำเร็จ"];

  document.querySelectorAll('#checkTrackingNumber, [aria-label="บริการจัดส่ง"], .site-mobile-tracking')
    .forEach((trigger) => trigger.addEventListener("click", (event) => {
      event.preventDefault();
      showView(trackingPage);
    }));

  trackingForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const number = document.getElementById("trackingInput").value.trim();
    if (!number) {
      trackingNotice.textContent = "กรุณากรอกหมายเลขพัสดุ";
      return;
    }
    const step = demoStatus.get(number.toUpperCase()) ?? 1;
    trackingNotice.textContent = `ได้รับหมายเลข ${number} แล้ว `;
    document.getElementById("resultTrackingNumber").textContent = number;
    document.getElementById("resultStatus").textContent = `${statusNames[step - 1]} (ข้อมูลตัวอย่าง)`;
    trackingResult.querySelectorAll(".tracking-step").forEach((element, index) => {
      element.classList.toggle("active", index < step);
    });
    trackingResult.style.display = "block";
    trackingDescription.style.display = "none";
  });

  if (new URLSearchParams(location.search).get("login") === "1") showLoginPopup();
})();
