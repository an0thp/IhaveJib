import { registerRootComponent } from "expo";
import { useEffect, useRef, useState } from "react";
import { BackHandler, Button, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

// ไฟล์เว็บที่ถูกคัดลอกเข้าแอปตอน prebuild (scripts/sync-web-assets.cjs)
// แบบนี้แอปเนทีฟเปิดเว็บได้เองโดยไม่ต้องพึ่งเซิร์ฟเวอร์บนคอมพิวเตอร์
const BUNDLED_STORE_URL = "file:///android_asset/www/index.html";

// ตอนพัฒนาผ่าน Expo Go จะเปิดเว็บจากเครื่องตัวเองผ่าน `adb reverse`
// ต้องเป็น 127.0.0.1 เท่านั้น เพราะตั้งแต่ Android 16 ที่อยู่ในวงแลน (เช่น 10.0.2.2)
// ต้องขอสิทธิ์ Local Network Access ก่อน ไม่งั้น WebView จะขึ้น
// net::ERR_LOCAL_NETWORK_PERMISSION_MISSING
const DEV_SERVER_URL = "http://127.0.0.1:3100/";

// ลองตามลำดับ ถ้าตัวแรกเปิดไม่ได้ก็เลื่อนไปตัวถัดไปเอง จึงใช้ได้ทั้งแอปเนทีฟ
// (ไม่มีเซิร์ฟเวอร์) และ Expo Go (มีเซิร์ฟเวอร์) โดยไม่ต้องแก้โค้ด
const storeUrls = [...new Set([process.env.EXPO_PUBLIC_STORE_URL, BUNDLED_STORE_URL, DEV_SERVER_URL].filter(Boolean))];

function Storefront() {
  const webView = useRef(null);
  const canGoBack = useRef(false);
  // เปิดหน้าแรกสำเร็จแล้วหรือยัง ใช้กันไม่ให้สลับแหล่งเว็บเพราะไฟล์ย่อยโหลดไม่ขึ้น
  const opened = useRef(false);
  const [sourceIndex, setSourceIndex] = useState(0);
  const [reloadCount, setReloadCount] = useState(0);
  const [exhausted, setExhausted] = useState(false);

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!canGoBack.current || !webView.current) return false;
      webView.current.goBack();
      return true;
    });
    return () => subscription.remove();
  }, []);

  function retry() {
    canGoBack.current = false;
    opened.current = false;
    setSourceIndex(0);
    setExhausted(false);
    setReloadCount((count) => count + 1);
  }

  function handleError() {
    // เปิดเว็บได้แล้ว ความผิดพลาดหลังจากนี้เป็นของไฟล์ย่อยหรือหน้าที่กดเข้าไป
    // ปล่อยให้ WebView จัดการเอง ไม่ต้องสลับแหล่ง
    if (opened.current) return;
    canGoBack.current = false;
    if (sourceIndex + 1 < storeUrls.length) {
      setSourceIndex((index) => index + 1);
      return;
    }
    setExhausted(true);
  }

  if (exhausted) {
    return (
      <View style={styles.error}>
        <Text style={styles.errorText}>เปิดเว็บ IhaveJib ไม่ได้</Text>
        <Text style={styles.errorHint}>
          ถ้ารันผ่าน Expo Go ให้ตรวจสอบว่า `npm run expo:android` ยังทำงานอยู่
        </Text>
        <Button title="ลองอีกครั้ง" onPress={retry} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <WebView
        key={`${sourceIndex}-${reloadCount}`}
        ref={webView}
        source={{ uri: storeUrls[sourceIndex] }}
        originWhitelist={["*"]}
        domStorageEnabled
        javaScriptEnabled
        allowFileAccess
        allowFileAccessFromFileURLs
        allowUniversalAccessFromFileURLs
        setSupportMultipleWindows={false}
        onNavigationStateChange={(state) => {
          canGoBack.current = state.canGoBack;
        }}
        onLoad={() => {
          opened.current = true;
        }}
        onError={handleError}
        onHttpError={handleError}
        renderError={() => <View style={styles.screen} />}
      />
    </SafeAreaView>
  );
}

function App() {
  return (
    <SafeAreaProvider>
      <Storefront />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#fff" },
  error: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 12, backgroundColor: "#fff" },
  errorText: { fontSize: 16, fontWeight: "600", color: "#2b3445" },
  errorHint: { fontSize: 13, color: "#7d879c", textAlign: "center" },
});

registerRootComponent(App);
