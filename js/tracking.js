const trackingForm = document.getElementById("trackingForm");
const trackingInput = document.getElementById("trackingInput");
const trackingNotice = document.getElementById("trackingNotice");
const trackingResult = document.getElementById("trackingResult");
const demoStatus = new Map([["JIB111", 1], ["JIB222", 2], ["JIB333", 3], ["JIB444", 4]]);
const statusNames = ["เตรียมสินค้า", "ส่งออกจากคลัง", "อยู่ระหว่างขนส่ง", "จัดส่งสำเร็จ"];

trackingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const trackingNumber = trackingInput.value.trim();
  if (!trackingNumber) {
    trackingNotice.textContent = "กรุณากรอกหมายเลขพัสดุ";
    trackingResult.hidden = true;
    return;
  }

  const currentStep = demoStatus.get(trackingNumber.toUpperCase()) ?? 1;
  document.getElementById("resultTrackingNumber").textContent = trackingNumber;
  document.getElementById("resultStatus").textContent = `${statusNames[currentStep - 1]} (ข้อมูลตัวอย่าง)`;
  trackingResult.querySelectorAll(".tracking-step").forEach((step, index) => {
    step.classList.toggle("active", index < currentStep);
  });
  trackingNotice.textContent = `ได้รับหมายเลข ${trackingNumber} แล้ว`;
  trackingResult.hidden = false;
});
