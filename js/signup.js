const signupForm = document.getElementById("signupForm");
const signupMessage = document.getElementById("message");

signupForm.querySelectorAll(".toggle-password").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.target);
    const visible = input.type === "password";
    input.type = visible ? "text" : "password";
    button.textContent = visible ? "ซ่อน" : "แสดง";
  });
});

signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const password = document.getElementById("password").value;
  const confirmation = document.getElementById("confirmPassword").value;
  if (password.length < 8) {
    signupMessage.textContent = "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร";
    return;
  }
  if (password !== confirmation) {
    signupMessage.textContent = "รหัสผ่านไม่ตรงกัน กรุณาตรวจสอบอีกครั้ง";
    return;
  }

  const submitButton = signupForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  try {
    const bytes = new TextEncoder().encode(password);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
    const firstName = document.getElementById("firstName").value.trim();
    const lastName = document.getElementById("lastName").value.trim();
    localStorage.setItem("jibAccountName", `${firstName} ${lastName}`);
    localStorage.setItem("jibAccountPhone", document.getElementById("phone").value.trim());
    localStorage.setItem("jibAccountEmail", document.getElementById("email").value.trim().toLowerCase());
    localStorage.setItem("jibAccountPasswordHash", hash);
    localStorage.removeItem("jibAccountLoggedIn");
    localStorage.removeItem("isLoggedIn");
    sessionStorage.removeItem("jibAccountLoggedIn");
    window.location.assign("index.html?login=1&signup=success");
  } catch (error) {
    console.error("Account signup failed", error);
    signupMessage.textContent = "ไม่สามารถสมัครสมาชิกได้ กรุณาลองใหม่";
    submitButton.disabled = false;
  }
});
