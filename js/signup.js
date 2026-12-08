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
    const name = [document.getElementById("firstName").value, document.getElementById("lastName").value].map((part) => part.trim()).join(" ");
    const phone = document.getElementById("phone").value.trim();
    const birthday = document.getElementById("birthday").value;
    if (!await window.JIBAccount.signup(document.getElementById("email").value, password, { name, phone, birthday })) {
      signupMessage.textContent = "อีเมลนี้ถูกใช้สมัครสมาชิกแล้ว";
      submitButton.disabled = false;
      return;
    }
    window.location.assign("index.html?login=1&signup=success");
  } catch (error) {
    console.error("Account signup failed", error);
    signupMessage.textContent = "ไม่สามารถสมัครสมาชิกได้ กรุณาลองใหม่";
    submitButton.disabled = false;
  }
});
