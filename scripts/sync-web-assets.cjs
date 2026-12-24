/**
 * ==========================================================================
 * คัดลอกไฟล์เว็บของ JIB เข้าไปไว้ใน assets ของแอป Android
 * ==========================================================================
 * แอปเปิดเว็บจาก file:///android_asset/www/index.html ทำให้ใช้งานได้โดยไม่ต้อง
 * รันเว็บเซิร์ฟเวอร์บนคอมพิวเตอร์ และไม่ติด Local Network Protection ของ
 * Android 16 ขึ้นไป เพราะไม่ได้เรียกที่อยู่ในวงแลนเลย
 *
 * เรียกใช้ได้ 2 ทาง
 *   - ด้วยมือ:   `npm run android:sync-web` ทุกครั้งที่แก้ไฟล์เว็บแล้วอยากอัปเดตแอป
 *   - อัตโนมัติ: ตอน `npx expo prebuild` ผ่าน config plugin ใน mobile/plugins
 */
const { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } = require("node:fs");
const { dirname, join, resolve } = require("node:path");

const WEB_ROOT = resolve(__dirname, "..");

// โปรเจกต์ Android ที่จะได้ไฟล์เว็บไปด้วย (ที่ไม่มีอยู่จริงจะถูกข้ามไป)
const ASSET_TARGETS = [
  resolve(WEB_ROOT, "android/app/src/main/assets/www"),
  resolve(WEB_ROOT, "mobile/android/app/src/main/assets/www"),
];

// โฟลเดอร์ของเว็บที่ต้องมีในแอป
const WEB_DIRECTORIES = ["assets", "css", "img", "img_master", "js"];

// ไฟล์เดี่ยวที่นามสกุลเหล่านี้ที่อยู่ระดับบนสุดของโปรเจกต์
const WEB_FILE_EXTENSIONS = [".html", ".png", ".ico", ".svg", ".webmanifest"];

function collectRootFiles() {
  return readdirSync(WEB_ROOT).filter((name) => {
    const fullPath = join(WEB_ROOT, name);
    if (!statSync(fullPath).isFile()) return false;
    return WEB_FILE_EXTENSIONS.some((extension) => name.toLowerCase().endsWith(extension));
  });
}

function copyWebInto(target) {
  rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });

  let copied = 0;

  for (const directory of WEB_DIRECTORIES) {
    const from = join(WEB_ROOT, directory);
    if (!existsSync(from)) continue;
    cpSync(from, join(target, directory), { recursive: true });
    copied += 1;
  }

  for (const file of collectRootFiles()) {
    cpSync(join(WEB_ROOT, file), join(target, file));
    copied += 1;
  }

  return copied;
}

/**
 * คัดลอกไฟล์เว็บไปยังโปรเจกต์ Android ทุกตัวที่มีอยู่
 * @param {string[]} [targets] กำหนดปลายทางเองได้ ปกติใช้ค่าเริ่มต้น
 */
function syncWebAssets(targets = ASSET_TARGETS) {
  // ปลายทางจะถูกสร้างได้ก็ต่อเมื่อโปรเจกต์ Android ของมันมีอยู่จริง
  const available = targets.filter((target) =>
    existsSync(resolve(target, "../../../..")));

  if (!available.length) {
    throw new Error("ไม่พบโปรเจกต์ Android — เปิดโฟลเดอร์ `android` ใน Android Studio หรือสั่ง `npm run android:prebuild` ก่อน");
  }

  return available.map((target) => ({ target, copied: copyWebInto(target) }));
}

if (require.main === module) {
  try {
    for (const { target, copied } of syncWebAssets()) {
      console.log(`คัดลอกไฟล์เว็บ ${copied} รายการไปที่ ${target}`);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { syncWebAssets, ASSET_TARGETS };
