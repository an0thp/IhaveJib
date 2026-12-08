(() => {
  const main = document.querySelector("main");
  const menu = main.querySelector(":scope > .gArmAP");
  const loginPopup = document.getElementById("loginPopup");
  const loginForm = document.getElementById("loginForm");
  const loginEmail = document.getElementById("loginEmail");
  const signupPage = document.getElementById("signupPage");
  const trackingPage = document.getElementById("trackingPage");
  const account = window.JIBAccount;
  const previousDisplay = new Map();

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
    loginEmail.value = account.lastEmail();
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

  window.addEventListener("jib-open-original-login", showLoginPopup);

  document.getElementById("signupForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const password = document.getElementById("signupPassword").value;
    if (password !== document.getElementById("signupConfirmPassword").value) {
      alert("รหัสผ่านไม่ตรงกัน");
      return;
    }
    try {
      const profile = {
        name: [...form.querySelectorAll('.signup-row input[type="text"]')].map((input) => input.value.trim()).filter(Boolean).join(" ")
          || document.getElementById("signupName").value.trim(),
        phone: form.querySelector('input[type="tel"]').value.trim(),
        birthday: form.querySelector('input[type="date"]').value
      };
      if (!await account.signup(document.getElementById("signupEmail").value, password, profile)) {
        alert("อีเมลนี้ถูกใช้สมัครสมาชิกแล้ว");
        return;
      }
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
    try {
      const password = document.getElementById("loginPassword");
      if (!await account.login(loginEmail.value, password.value)) {
        alert("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
        return;
      }
      password.value = "";
      alert("เข้าสู่ระบบสำเร็จ");
      closeLoginPopup();
      const returnTo = new URLSearchParams(location.search).get("returnTo");
      if (["profile.html", "orders.html", "wishlist.html", "address.html", "tax-address.html", "payment.html"].includes(returnTo)) {
        location.assign(returnTo);
      }
    } catch (error) {
      console.error(error);
      alert("ไม่สามารถเข้าสู่ระบบได้ กรุณาลองใหม่");
    }
  });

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

  if (!account.current() && new URLSearchParams(location.search).get("login") === "1") showLoginPopup();
})();
