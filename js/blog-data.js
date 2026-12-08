// Article paths are copied from the JIB article index.
const makeJibArticle = (id, path, title, image, date, category) => ({
  id: String(id),
  title,
  image,
  date,
  category,
  url: `https://www.jib.co.th/web/article_news/detail/${id}/${path}`
});

window.JIB_BLOG_SOURCE = "https://www.jib.co.th/web/";
window.JIB_BLOG_ARTICLES = [
  makeJibArticle(8249, "18/7-แอป-ตรวจสอบสภาพอากาศใกล้ตัว", "7 แอป ตรวจสอบสภาพอากาศใกล้ตัว", "https://www.jib.co.th/img_master/contents/original/20260525152026_1.jpg", "2026-05-25", "ไลฟ์สไตล์"),
  makeJibArticle(8234, "19/เกมเด็ดๆ-จาก-PC-สู่-MOBILE", "เกมเด็ดจาก PC สู่มือถือที่คนนิยมเล่นในตอนนี้", "https://www.jib.co.th/img_master/contents/original/20260516135608_1.jpg", "2026-05-16", "เกมและไลฟ์สไตล์"),
  makeJibArticle(8229, "17/ช่องฟรีทีวียอดฮิตในประเทศไทย", "ช่องฟรีทีวียอดฮิตในประเทศไทย ดูฟรี ไม่ต้องสมัคร รวมรายการดังของแต่ละช่อง ดูสดตลอด 24 ชั่วโมง", "https://www.jib.co.th/img_master/contents/original/20260513161613_1.jpg", "2026-05-13", "ไลฟ์สไตล์"),
  makeJibArticle(8228, "18/เช็กลิสต์ความปัง-หนังฟอร์มยักษ์แห่งปี-2026", "เช็กลิสต์ความปัง หนังฟอร์มยักษ์แห่งปี 2026", "https://www.jib.co.th/img_master/contents/original/20260513153603_1.jpg", "2026-05-13", "เกมและไลฟ์สไตล์"),
  makeJibArticle(8217, "19/WI-FI-GENERATIONS-EVOLUTION-เทียบ-WI-FI-ในแต่ละยุคสมัย", "จาก 802.11b สู่ Wi-Fi 7 วิวัฒนาการที่แรงขึ้นเกือบ 4,000 เท่า", "https://www.jib.co.th/img_master/contents/original/20260506115828_1.jpg", "2026-05-06", "เทคโนโลยี"),
  makeJibArticle(8198, "17/PASSKEY-คืออะไร", "PASSKEY คืออะไร มาตรฐานใหม่ในการเข้าสู่ระบบที่สะดวกและปลอดภัย", "https://www.jib.co.th/img_master/contents/original/20260422171123_1.jpg", "2026-04-22", "เทคโนโลยี"),
  makeJibArticle(8194, "18/เคล็ดลับ-วิธีดูแลมือถือในหน้าร้อน", "เคล็ดลับ วิธีดูแลมือถือในหน้าร้อน", "https://www.jib.co.th/img_master/contents/original/20260421115436_1.jpg", "2026-04-21", "How-to"),
  makeJibArticle(8163, "19/คอมช้า-เครื่องค้าง--วิธีเช็คว่า-RAM-เต็มหรือไม่-และวิธีเพิ่มประสิทธิภาพ", "คอมช้า เครื่องค้างบ่อย? เช็กว่า RAM เต็มหรือไม่ พร้อมวิธีเพิ่มประสิทธิภาพ", "https://www.jib.co.th/img_master/contents/original/20260325133707_1.jpg", "2026-03-25", "How-to"),
  makeJibArticle(8158, "17/วิธีเช็ค-RAM-ในคอมพิวเตอร์-Windows---Mac-ดูความจุ--Bus--รุ่น", "เช็ค RAM ในคอมพิวเตอร์แบบง่ายๆ ทั้ง Windows และ Mac ดูความจุ ความเร็ว และรุ่นที่ใช้", "https://www.jib.co.th/img_master/contents/original/20260324130758_1.jpg", "2026-03-24", "How-to"),
  makeJibArticle(8156, "18/DDR4-vs-DDR5-ต่างกันแค่ไหน--คุ้มไหมที่จะอัปเกรดในปี-2026-", "DDR4 vs DDR5 ต่างกันแค่ไหน? คุ้มไหมที่จะอัปเกรดในปี 2026?", "https://www.jib.co.th/img_master/contents/original/20260324092450_1.jpg", "2026-03-24", "ฮาร์ดแวร์"),
  makeJibArticle(8155, "19/10-อันดับ-RAM-ยอดนิยมปี-2026-สำหรับ-PC-และ-Laptop", "10 อันดับ RAM ยอดนิยมปี 2026 รวมรุ่นแรง คุ้มค่า และเสถียร", "https://www.jib.co.th/img_master/contents/original/20260323145657_1.jpg", "2026-03-23", "ฮาร์ดแวร์"),
  makeJibArticle(8154, "17/ปี-2026-ใช้-RAM-เท่าไหร่ดี--ถึงจะพอสำหรับเล่นเกมและทำงาน", "ปี 2026 ใช้ RAM เท่าไหร่ดีสำหรับเล่นเกมและทำงาน? เปรียบเทียบ 8GB, 16GB และ 32GB", "https://www.jib.co.th/img_master/contents/original/20260323135329_1.jpg", "2026-03-23", "ฮาร์ดแวร์"),
  makeJibArticle(8151, "18/วิธีเช็คความเร็ว-CPU-และตรวจสอบสุขภาพคอมพ์ด้วยตัวเอง", "วิธีเช็คความเร็ว CPU และตรวจสอบสุขภาพคอมพ์ด้วยตัวเอง", "https://www.jib.co.th/img_master/contents/original/20260320171001_1.jpg", "2026-03-20", "How-to"),
  makeJibArticle(8150, "19/Cores-vs-Threads-ต่างกันยังไง-", "Cores vs Threads ต่างกันอย่างไร? ทำไมจำนวนคอร์จึงสำคัญ", "https://www.jib.co.th/img_master/contents/original/20260320164102_1.jpg", "2026-03-20", "ฮาร์ดแวร์"),
  makeJibArticle(8149, "17/10-อันดับ-CPU-ที่แรงที่สุดในโลกปี-2026-เจาะลึกสเปคตัวท็อป", "10 อันดับ CPU ที่แรงที่สุด วิเคราะห์สเปกและผลทดสอบล่าสุด", "https://www.jib.co.th/img_master/contents/original/20260320154430_1.jpg", "2026-03-20", "ฮาร์ดแวร์"),
  makeJibArticle(8148, "18/Intel-vs-AMD-ในปี-2026-ใครคือตัวจริงสำหรับเล่นเกมและการทำงาน-", "Intel vs AMD ในปี 2026 ใครคือตัวจริงสำหรับเล่นเกมและการทำงาน?", "https://www.jib.co.th/img_master/contents/original/20260320141925_1.jpg", "2026-03-20", "ฮาร์ดแวร์"),
  makeJibArticle(8147, "19/-อัปเดต-2026--เลือกซื้อ-CPU-รุ่นไหนดี--จัดอันดับตัวแรง-Intel-vs-AMD", "อัปเดต 2026 เลือกซื้อ CPU รุ่นไหนดี? เทียบ Intel vs AMD ตามงบและการใช้งาน", "https://www.jib.co.th/img_master/contents/original/20260320105836_1.jpg", "2026-03-20", "ฮาร์ดแวร์"),
  makeJibArticle(8143, "17/เลือกซื้อ-SSD-ความจุเท่าไหร่ดี--ถึงจะคุ้มค่าที่สุดในระยะยาว", "เลือกซื้อ SSD ความจุเท่าไหร่ดีระหว่าง 256GB, 512GB หรือ 1TB?", "https://www.jib.co.th/img_master/contents/original/20260316140101_1.jpg", "2026-03-16", "ฮาร์ดแวร์")
];
