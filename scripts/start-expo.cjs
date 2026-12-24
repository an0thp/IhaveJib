const { spawn, spawnSync } = require("node:child_process");
const { existsSync } = require("node:fs");
const { resolve } = require("node:path");
const server = require("../server.js");

const mobileDir = resolve(__dirname, "../mobile");
const expoCli = resolve(mobileDir, "node_modules/expo/bin/cli");
const storefrontPort = 3100;
const adbPath = process.env.ADB ?? resolve(process.env.LOCALAPPDATA ?? "", "Android/Sdk/platform-tools/adb.exe");

if (!existsSync(expoCli)) {
  console.error("Install Expo dependencies first: npm ci --prefix mobile");
  process.exitCode = 1;
  return;
}

server.once("error", (error) => {
  console.error(`Could not start the storefront on port ${storefrontPort}: ${error.message}`);
  process.exitCode = 1;
});

// ส่งพอร์ตเว็บเข้า emulator ผ่าน loopback ของเครื่อง Android
// (ที่อยู่วงแลนอย่าง 10.0.2.2 โดน Local Network Protection ของ Android 16+ บล็อก)
function connectReverse() {
  const reverse = spawnSync(adbPath, ["reverse", `tcp:${storefrontPort}`, `tcp:${storefrontPort}`], {
    encoding: "utf8",
    timeout: 3000,
    windowsHide: true,
  });
  return { ok: reverse.status === 0, reverse };
}

server.listen(storefrontPort, "127.0.0.1", () => {
  console.log(`Storefront ready at http://127.0.0.1:${storefrontPort}/`);

  const first = connectReverse();
  let reverseReady = first.ok;
  if (reverseReady) {
    console.log(`ADB reverse ready for http://127.0.0.1:${storefrontPort}/`);
  } else {
    console.warn("ยังไม่พบ Android Emulator — จะลองต่อ ADB reverse ให้เองทุก 3 วินาที");
    if (first.reverse.error?.code === "ETIMEDOUT") console.warn("ADB did not respond within 3 seconds.");
    else if (first.reverse.stderr) console.warn(first.reverse.stderr.trim());
  }

  // ตรวจซ้ำเรื่อย ๆ เพราะ reverse จะหายไปเมื่อ emulator เพิ่งเปิดหรือรีสตาร์ท
  const reverseTimer = setInterval(() => {
    const { ok } = connectReverse();
    if (ok && !reverseReady) console.log(`ADB reverse ready for http://127.0.0.1:${storefrontPort}/`);
    reverseReady = ok;
  }, 3000);
  if (reverseTimer.unref) reverseTimer.unref();

  console.log("After starting an Android Emulator, press A in Expo to open the app.");

  const expo = spawn(process.execPath, [expoCli, "start", "--go", "--localhost"], {
    cwd: mobileDir,
    stdio: "inherit",
    env: {
      ...process.env,
      EXPO_PUBLIC_STORE_URL: `http://127.0.0.1:${storefrontPort}/`,
    },
  });

  expo.once("error", (error) => {
    console.error(`Could not start Expo: ${error.message}`);
    process.exitCode = 1;
    clearInterval(reverseTimer);
    server.close();
  });

  expo.once("exit", (code, signal) => {
    process.exitCode = code ?? (signal === "SIGINT" ? 130 : 1);
    clearInterval(reverseTimer);
    server.close();
  });
});
