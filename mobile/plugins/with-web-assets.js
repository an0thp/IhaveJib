/**
 * Config plugin: หลัง prebuild สร้างโฟลเดอร์ android เสร็จ ให้คัดลอกไฟล์เว็บของ JIB
 * เข้าไปไว้ใน android/app/src/main/assets/www เพื่อให้แอปเปิดเว็บจากในตัวแอปได้เลย
 */
const { withDangerousMod } = require("expo/config-plugins");
const { syncWebAssets } = require("../../scripts/sync-web-assets.cjs");

module.exports = function withWebAssets(config) {
  return withDangerousMod(config, [
    "android",
    (modConfig) => {
      for (const { copied, target } of syncWebAssets()) {
        console.log(`with-web-assets: คัดลอกไฟล์เว็บ ${copied} รายการไปที่ ${target}`);
      }
      return modConfig;
    },
  ]);
};
