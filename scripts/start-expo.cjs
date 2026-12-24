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

server.listen(storefrontPort, "127.0.0.1", () => {
  console.log(`Storefront ready at http://127.0.0.1:${storefrontPort}/`);
const reverse = spawnSync(adbPath, ["reverse", `tcp:${storefrontPort}`, `tcp:${storefrontPort}`], {
  encoding: "utf8",
  timeout: 3000,
  windowsHide: true,
});
  if (reverse.status !== 0) {
    console.warn("ADB port reverse is not ready yet. Start the Android Emulator, then press A in Expo again.");
    if (reverse.error?.code === "ETIMEDOUT") console.warn("ADB did not respond within 3 seconds.");
    else if (reverse.stderr) console.warn(reverse.stderr.trim());
  } else {
    console.log(`ADB reverse ready for http://127.0.0.1:${storefrontPort}/`);
  }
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
    server.close();
  });

  expo.once("exit", (code, signal) => {
    process.exitCode = code ?? (signal === "SIGINT" ? 130 : 1);
    server.close();
  });
});
