package com.ihavejib.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.widget.FrameLayout;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.webkit.WebViewAssetLoader;

/**
 * เปิดหน้าร้าน JIB ที่ฝังมากับแอป (app/src/main/assets/www) ด้วย WebView
 * ไม่ต้องรันเว็บเซิร์ฟเวอร์บนคอมพิวเตอร์ และไม่ติด Local Network Protection
 * ของ Android 16 ขึ้นไป เพราะไม่ได้เรียกที่อยู่ในวงแลนเลย
 *
 * ใช้ WebViewAssetLoader เสิร์ฟไฟล์ผ่าน https://appassets.androidplatform.net
 * แทนการเปิดด้วย file:// ตรง ๆ เพราะ file:// เป็น origin แบบปิด ทำให้
 * ES module (`import()` ใน js/account.js) และ localStorage ใช้งานไม่ได้
 */
public class MainActivity extends Activity {

  private static final String APP_DOMAIN = "appassets.androidplatform.net";
  private static final String STORE_URL = "https://" + APP_DOMAIN + "/assets/www/index.html";

  private WebView webView;

  @SuppressLint("SetJavaScriptEnabled")
  @Override
  protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);

    final WebViewAssetLoader assetLoader = new WebViewAssetLoader.Builder()
        .setDomain(APP_DOMAIN)
        .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
        .build();

    webView = new WebView(this);
    webView.setLayoutParams(new ViewGroup.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

    WebSettings settings = webView.getSettings();
    settings.setJavaScriptEnabled(true);
    settings.setDomStorageEnabled(true);          // ตะกร้า/บัญชี เก็บไว้ใน localStorage
    settings.setLoadWithOverviewMode(true);
    settings.setUseWideViewPort(true);
    settings.setMediaPlaybackRequiresUserGesture(false);

    webView.setWebViewClient(new WebViewClient() {
      @Override
      public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        return assetLoader.shouldInterceptRequest(request.getUrl());
      }

      @Override
      public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
        Uri url = request.getUrl();

        // หน้าเว็บของเราเองเปิดในแอปตามปกติ
        if (!request.isForMainFrame() || APP_DOMAIN.equals(url.getHost())) return false;

        // ลิงก์ออกข้างนอก (jib.co.th, LINE, โทรศัพท์) ส่งให้แอปอื่นจัดการ
        try {
          startActivity(new Intent(Intent.ACTION_VIEW, url));
        } catch (ActivityNotFoundException ignored) {
          return false;
        }
        return true;
      }
    });

    // ตั้งแต่ targetSdk 35 แอปวาดเต็มจอ ต้องเว้นที่ให้แถบสถานะกับแถบนำทางเอง
    // ไม่งั้นหัวเว็บจะไปทับนาฬิกาด้านบน
    FrameLayout root = new FrameLayout(this);
    root.setBackgroundColor(Color.WHITE);
    root.addView(webView);
    // ใส่ที่ว่างไว้ที่กรอบนอก ไม่ใช่ที่ WebView เพราะ padding ของ WebView
    // ไม่ขยับ element ที่เป็น position: fixed อย่างหัวเว็บกับแถบเมนูล่าง
    root.setOnApplyWindowInsetsListener((view, insets) -> {
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
        Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
        view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
      } else {
        view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
            insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
      }
      return insets;
    });

    setContentView(root);

    if (savedInstanceState == null) webView.loadUrl(STORE_URL);
    else webView.restoreState(savedInstanceState);
  }

  @Override
  protected void onSaveInstanceState(Bundle outState) {
    super.onSaveInstanceState(outState);
    webView.saveState(outState);
  }

  @Override
  public void onBackPressed() {
    if (webView.canGoBack()) webView.goBack();
    else super.onBackPressed();
  }
}
