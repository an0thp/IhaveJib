import { registerRootComponent } from "expo";
import { useEffect, useRef, useState } from "react";
import { BackHandler, Button, StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

const storeUrl = process.env.EXPO_PUBLIC_STORE_URL ?? "http://10.0.2.2:3100/";
const source = { uri: storeUrl };

function Storefront() {
  const webView = useRef(null);
  const canGoBack = useRef(false);
  const [reloadCount, setReloadCount] = useState(0);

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
    setReloadCount((count) => count + 1);
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <WebView
        key={reloadCount}
        ref={webView}
        source={source}
        domStorageEnabled
        onNavigationStateChange={(state) => { canGoBack.current = state.canGoBack; }}
        renderError={() => (
          <View style={styles.error}>
            <Text>เปิดเว็บ IhaveJib ไม่ได้ ตรวจสอบว่าตัวรัน Expo ยังทำงานอยู่</Text>
            <Button title="ลองอีกครั้ง" onPress={retry} />
          </View>
        )}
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
  error: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 16 },
});

registerRootComponent(App);
