package com.lilac.boutique;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Message;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import android.widget.Toast;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;

public class MainActivity extends Activity {

    private static final String START_URL = "file:///android_asset/www/index.html";
    private static final String LOCAL_PREFIX = "file:///android_asset/www/";
    private static final int PEARL_COLOR = Color.parseColor("#FAF8FC");
    private static final int VELVET_COLOR = Color.parseColor("#17121F");
    private static final Set<String> ALLOWED_EXTERNAL_SCHEMES = new HashSet<String>(
            Arrays.asList("https", "http", "whatsapp", "tel", "mailto")
    );

    FrameLayout rootLayout;
    WebView webView;
    boolean darkBars = false;

    @SuppressLint({"SetJavaScriptEnabled", "JavascriptInterface"})
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        rootLayout = new FrameLayout(this);
        rootLayout.setBackgroundColor(PEARL_COLOR);
        rootLayout.setLayoutParams(new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
        ));

        try {
            webView = new WebView(this);
            webView.setBackgroundColor(PEARL_COLOR);
            webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
            webView.setVerticalScrollBarEnabled(false);
            webView.setHorizontalScrollBarEnabled(false);
            webView.setLayoutParams(new FrameLayout.LayoutParams(
                    FrameLayout.LayoutParams.MATCH_PARENT,
                    FrameLayout.LayoutParams.MATCH_PARENT
            ));

            WebSettings settings = webView.getSettings();
            settings.setJavaScriptEnabled(true);
            settings.setDomStorageEnabled(true);
            settings.setDatabaseEnabled(true);
            settings.setAllowFileAccess(true);
            settings.setAllowContentAccess(false);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.JELLY_BEAN) {
                settings.setAllowFileAccessFromFileURLs(true);
                settings.setAllowUniversalAccessFromFileURLs(false);
            }
            settings.setGeolocationEnabled(false);
            settings.setSavePassword(false);
            settings.setSaveFormData(false);
            settings.setUseWideViewPort(true);
            settings.setLoadWithOverviewMode(true);
            settings.setSupportZoom(false);
            settings.setBuiltInZoomControls(false);
            settings.setDisplayZoomControls(false);
            settings.setCacheMode(WebSettings.LOAD_DEFAULT);
            settings.setSupportMultipleWindows(true);
            settings.setJavaScriptCanOpenWindowsAutomatically(true);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
            }

            webView.addJavascriptInterface(new AndroidBridge(), "AndroidBridge");

            webView.setWebViewClient(new WebViewClient() {
                @Override
                public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                    return handleUri(request.getUrl());
                }

                @SuppressWarnings("deprecation")
                @Override
                public boolean shouldOverrideUrlLoading(WebView view, String url) {
                    return handleUri(Uri.parse(url));
                }

                @Override
                public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                    if (request != null && request.isForMainFrame()) {
                        String desc = (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && error != null)
                                ? String.valueOf(error.getDescription())
                                : "Unknown error";
                        showErrorScreen("تعذر تحميل المتجر:\n" + desc);
                    }
                }
            });

            webView.setWebChromeClient(new WebChromeClient() {
                @Override
                public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, Message resultMsg) {
                    try {
                        WebView.HitTestResult result = view.getHitTestResult();
                        if (result != null && result.getExtra() != null) {
                            handleUri(Uri.parse(result.getExtra()));
                            return true;
                        }
                        WebView temp = new WebView(MainActivity.this);
                        temp.setWebViewClient(new WebViewClient() {
                            @Override
                            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                                return handleUri(req.getUrl());
                            }
                        });
                        WebView.WebViewTransport transport = (WebView.WebViewTransport) resultMsg.obj;
                        transport.setWebView(temp);
                        resultMsg.sendToTarget();
                        return true;
                    } catch (Throwable ignored) {
                        return false;
                    }
                }
            });

            rootLayout.addView(webView);
        } catch (Throwable t) {
            showErrorScreen("حدث خطأ أثناء تشغيل WebView:\n" + t.getClass().getSimpleName());
            setContentView(rootLayout);
            return;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT_WATCH) {
            rootLayout.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
                @Override
                public WindowInsets onApplyWindowInsets(View v, WindowInsets insets) {
                    try {
                        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                            Insets sys = insets.getInsets(
                                    WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout()
                            );
                            Insets ime = insets.getInsets(WindowInsets.Type.ime());
                            int bottom = Math.max(sys.bottom, ime.bottom);
                            v.setPadding(sys.left, sys.top, sys.right, bottom);
                            return WindowInsets.CONSUMED;
                        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                            v.setPadding(
                                    insets.getSystemWindowInsetLeft(),
                                    insets.getSystemWindowInsetTop(),
                                    insets.getSystemWindowInsetRight(),
                                    insets.getSystemWindowInsetBottom()
                            );
                            return insets.consumeSystemWindowInsets();
                        }
                    } catch (Throwable ignored) {
                    }
                    return insets;
                }
            });
        }

        setContentView(rootLayout);
        applySystemBarsSafely(false);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT_WATCH) {
            rootLayout.requestApplyInsets();
        }

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(START_URL);
        }
    }

    private void applySystemBarsSafely(boolean isDark) {
        darkBars = isDark;
        int bg = isDark ? VELVET_COLOR : PEARL_COLOR;
        try {
            if (rootLayout != null) rootLayout.setBackgroundColor(bg);
            if (webView != null) webView.setBackgroundColor(bg);
            Window window = getWindow();
            if (window == null) return;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
                window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
                window.setStatusBarColor(bg);
                window.setNavigationBarColor(bg);
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                WindowInsetsController ctrl = window.getInsetsController();
                if (ctrl != null) {
                    int mask = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                            | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                    ctrl.setSystemBarsAppearance(isDark ? 0 : mask, mask);
                }
            } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                View decor = window.getDecorView();
                if (decor != null) {
                    int flags = decor.getSystemUiVisibility();
                    if (isDark) {
                        flags &= ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                    } else {
                        flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                    }
                    decor.setSystemUiVisibility(flags);
                }
            }
        } catch (Throwable ignored) {
        }
    }

    private void showErrorScreen(final String message) {
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (rootLayout == null) return;
                rootLayout.removeAllViews();
                TextView tv = new TextView(MainActivity.this);
                tv.setText("ليلاك بوتيك\n\n" + message);
                tv.setTextColor(Color.parseColor("#4C316E"));
                tv.setTextSize(15f);
                tv.setGravity(Gravity.CENTER);
                tv.setPadding(48, 48, 48, 48);
                rootLayout.addView(tv, new FrameLayout.LayoutParams(
                        FrameLayout.LayoutParams.MATCH_PARENT,
                        FrameLayout.LayoutParams.MATCH_PARENT
                ));
            }
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (rootLayout != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT_WATCH) {
            rootLayout.requestApplyInsets();
        }
    }

    boolean handleUri(Uri uri) {
        if (uri == null) return true;
        String url = uri.toString();
        String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase(Locale.ROOT) : "";

        if ("file".equals(scheme)) {
            return !url.startsWith(LOCAL_PREFIX);
        }

        if (!ALLOWED_EXTERNAL_SCHEMES.contains(scheme)) {
            return true;
        }

        try {
            Intent intent = new Intent(Intent.ACTION_VIEW, uri);
            intent.addCategory(Intent.CATEGORY_BROWSABLE);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
            return true;
        } catch (ActivityNotFoundException e) {
            String host = uri.getHost() != null ? uri.getHost().toLowerCase(Locale.ROOT) : "";
            if ("whatsapp".equals(scheme) || host.contains("wa.me") || host.contains("whatsapp.com")) {
                Toast.makeText(this, "يرجى تثبيت تطبيق واتساب لإتمام التواصل", Toast.LENGTH_LONG).show();
            } else {
                Toast.makeText(this, "لا يوجد تطبيق متاح لفتح هذا الرابط", Toast.LENGTH_SHORT).show();
            }
            return true;
        } catch (Throwable e) {
            Toast.makeText(this, "تعذر فتح الرابط", Toast.LENGTH_SHORT).show();
            return true;
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) {
            webView.saveState(outState);
        }
    }

    private void handleBackNavigation() {
        if (webView == null) {
            finish();
            return;
        }
        webView.evaluateJavascript(
                "(function(){ return (window.closeActiveOverlay && window.closeActiveOverlay()) ? '1' : '0'; })()",
                new ValueCallback<String>() {
                    @Override
                    public void onReceiveValue(String value) {
                        if ("\"1\"".equals(value) || "1".equals(value)) {
                            return;
                        }
                        if (webView != null && webView.canGoBack()) {
                            webView.goBack();
                        } else {
                            finish();
                        }
                    }
                }
        );
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        handleBackNavigation();
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_BACK) {
            handleBackNavigation();
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.stopLoading();
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    final class AndroidBridge {
        @JavascriptInterface
        public void openExternal(final String url) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (url != null && !url.trim().isEmpty()) {
                        handleUri(Uri.parse(url));
                    }
                }
            });
        }

        @JavascriptInterface
        public void copyText(final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                    if (cm != null) {
                        cm.setPrimaryClip(ClipData.newPlainText("lilac", text == null ? "" : text));
                    }
                }
            });
        }

        @JavascriptInterface
        public void shareText(final String text) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Intent share = new Intent(Intent.ACTION_SEND);
                    share.setType("text/plain");
                    share.putExtra(Intent.EXTRA_TEXT, text == null ? "" : text);
                    startActivity(Intent.createChooser(share, "مشاركة الطلب"));
                }
            });
        }

        @JavascriptInterface
        public void setBarTheme(final boolean isDark) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    applySystemBarsSafely(isDark);
                }
            });
        }
    }
}
