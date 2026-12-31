package io.github.tahajsa.sarfiyati;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Color;
import android.graphics.Insets;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.speech.RecognizerIntent;
import android.util.Base64;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends Activity {
    private static final String APP_HOST = "sarfiyati.local";
    private static final String APP_START_URL = "https://" + APP_HOST + "/index.html";
    private static final String OTA_BASE_URL = "https://tahajsa-jpg.github.io/sarfiyati/";
    private static final int REQ_FILE_CHOOSER = 1001;
    private static final int REQ_AUDIO_PERM = 1002;
    private static final int REQ_VOICE_RECOG = 1003;
    private static final int REQ_DIRECT_BACKUP_PICK = 1004;
    private static final String VAULT_FILE = "sarfiyati_vault.json";
    private static final String VAULT_BAK = "sarfiyati_vault.bak.json";

    private FrameLayout rootLayout;
    private WebView webView;
    private ValueCallback<Uri[]> filePathCallback;
    private PermissionRequest pendingWebPermission;
    private String pendingVoiceTarget = "smart";
    private volatile boolean pageReady = false;
    private volatile String pendingIncomingImport = null;
    private volatile boolean useOtaOverlay = false;
    private volatile boolean otaUpdating = false;

    private final Object vaultLock = new Object();
    private final Object otaLock = new Object();
    private volatile String latestVaultCache = null;
    private final ExecutorService vaultExecutor = Executors.newSingleThreadExecutor();
    private final ExecutorService ioExecutor = Executors.newFixedThreadPool(2);

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        evaluateOtaOverlay();

        rootLayout = new FrameLayout(this);
        rootLayout.setLayoutParams(new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));

        rootLayout.setOnApplyWindowInsetsListener((v, insets) -> {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.ime());
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            } else {
                v.setPadding(
                        insets.getSystemWindowInsetLeft(),
                        insets.getSystemWindowInsetTop(),
                        insets.getSystemWindowInsetRight(),
                        insets.getSystemWindowInsetBottom()
                );
            }
            return insets;
        });

        webView = new WebView(this);
        webView.setLayoutParams(new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        rootLayout.addView(webView);
        setContentView(rootLayout);

        configureWebView();
        handleIncomingIntent(getIntent());

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(APP_START_URL);
        }
    }

    private void evaluateOtaOverlay() {
        synchronized (otaLock) {
            try {
                File otaDir = new File(getFilesDir(), "ota_www");
                File otaVerFile = new File(otaDir, "version.json");
                File otaHtml = new File(otaDir, "index.html");
                File otaJs = new File(otaDir, "app.js");
                if (!otaVerFile.exists() || !otaHtml.exists() || !otaJs.exists()
                        || otaHtml.length() < 15000 || otaJs.length() < 15000) {
                    useOtaOverlay = false;
                    return;
                }
                String bundledRaw = readStreamToUtf8(getAssets().open("www/version.json"));
                String otaRaw = readStreamToUtf8(new FileInputStream(otaVerFile));
                String bundledVer = new JSONObject(bundledRaw).optString("version", "0.0");
                String otaVer = new JSONObject(otaRaw).optString("version", "0.0");
                if (compareVersionStrings(otaVer, bundledVer) >= 0) {
                    useOtaOverlay = true;
                } else {
                    useOtaOverlay = false;
                    deleteDirRecursive(otaDir);
                }
            } catch (Exception e) {
                useOtaOverlay = false;
            }
        }
    }

    private int compareVersionStrings(String a, String b) {
        String[] pa = (a == null ? "0" : a).replaceAll("[^0-9.]", "").split("\\.");
        String[] pb = (b == null ? "0" : b).replaceAll("[^0-9.]", "").split("\\.");
        int len = Math.max(pa.length, pb.length);
        for (int i = 0; i < len; i++) {
            int va = (i < pa.length && !pa[i].isEmpty()) ? Integer.parseInt(pa[i]) : 0;
            int vb = (i < pb.length && !pb[i].isEmpty()) ? Integer.parseInt(pb[i]) : 0;
            if (va != vb) return Integer.compare(va, vb);
        }
        return 0;
    }

    private void deleteDirRecursive(File f) {
        if (f == null || !f.exists()) return;
        if (f.isDirectory()) {
            File[] children = f.listFiles();
            if (children != null) {
                for (File c : children) deleteDirRecursive(c);
            }
        }
        f.delete();
    }

    private byte[] httpGetBytes(String urlStr) throws Exception {
        HttpURLConnection conn = (HttpURLConnection) new URL(urlStr).openConnection();
        conn.setConnectTimeout(12000);
        conn.setReadTimeout(20000);
        conn.setRequestProperty("Cache-Control", "no-cache");
        conn.setRequestProperty("Pragma", "no-cache");
        conn.setUseCaches(false);
        int code = conn.getResponseCode();
        if (code != 200) {
            conn.disconnect();
            throw new Exception("HTTP " + code);
        }
        try (InputStream is = conn.getInputStream(); ByteArrayOutputStream bos = new ByteArrayOutputStream()) {
            byte[] buf = new byte[16384];
            int n;
            while ((n = is.read(buf)) > 0) bos.write(buf, 0, n);
            return bos.toByteArray();
        } finally {
            conn.disconnect();
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleIncomingIntent(intent);
    }

    private void handleIncomingIntent(Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();
        if (Intent.ACTION_SEND.equals(action)) {
            Uri streamUri = intent.getParcelableExtra(Intent.EXTRA_STREAM);
            if (streamUri != null) {
                readUriAndDispatchImport(streamUri);
                return;
            }
            String extraText = intent.getStringExtra(Intent.EXTRA_TEXT);
            if (extraText != null && !extraText.trim().isEmpty()) {
                deliverIncomingImport(extraText);
            }
        } else if (Intent.ACTION_VIEW.equals(action)) {
            Uri dataUri = intent.getData();
            if (dataUri != null) {
                readUriAndDispatchImport(dataUri);
            }
        }
    }

    private void readUriAndDispatchImport(final Uri uri) {
        ioExecutor.execute(() -> {
            try {
                InputStream is = getContentResolver().openInputStream(uri);
                String text = readStreamToUtf8(is);
                if (text != null && !text.trim().isEmpty()) {
                    deliverIncomingImport(text);
                } else {
                    runOnUiThread(() -> Toast.makeText(MainActivity.this, "تعذّرت قراءة الملف المختار", Toast.LENGTH_SHORT).show());
                }
            } catch (Exception e) {
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "تعذّر فتح الملف — جرّب النسخ واللصق السريع", Toast.LENGTH_SHORT).show());
            }
        });
    }

    private void deliverIncomingImport(final String rawText) {
        if (rawText == null || rawText.trim().isEmpty()) return;
        pendingIncomingImport = rawText;
        runOnUiThread(() -> {
            if (pageReady && webView != null) {
                String toSend = pendingIncomingImport;
                pendingIncomingImport = null;
                if (toSend != null) {
                    webView.evaluateJavascript("window.__onNativePickedBackup && window.__onNativePickedBackup(" + JSONObject.quote(toSend) + ")", null);
                }
            }
        });
    }

    private void configureWebView() {
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);

        webView.addJavascriptInterface(new NativeBridge(), "SarfiyatiNative");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                pageReady = true;
                String pending = pendingIncomingImport;
                if (pending != null) {
                    pendingIncomingImport = null;
                    view.evaluateJavascript("window.__onNativePickedBackup && window.__onNativePickedBackup(" + JSONObject.quote(pending) + ")", null);
                }
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri != null && APP_HOST.equalsIgnoreCase(uri.getHost())) {
                    return serveLocalAsset(uri.getPath());
                }
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri == null) return false;
                if (APP_HOST.equalsIgnoreCase(uri.getHost())) {
                    return false;
                }
                openExternalSafely(uri.toString());
                return true;
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (filePathCallback != null) {
                    try { filePathCallback.onReceiveValue(null); } catch (Exception ignored) {}
                    filePathCallback = null;
                }
                filePathCallback = callback;

                boolean wantImageOnly = false;
                if (params != null && params.getAcceptTypes() != null) {
                    String[] accepts = params.getAcceptTypes();
                    if (accepts.length == 1 && accepts[0] != null && accepts[0].trim().startsWith("image/")) {
                        wantImageOnly = true;
                    }
                }

                Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType(wantImageOnly ? "image/*" : "*/*");
                intent.putExtra(Intent.EXTRA_LOCAL_ONLY, true);

                try {
                    startActivityForResult(intent, REQ_FILE_CHOOSER);
                    return true;
                } catch (Exception e) {
                    try {
                        Intent fallback = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                        fallback.addCategory(Intent.CATEGORY_OPENABLE);
                        fallback.setType(wantImageOnly ? "image/*" : "*/*");
                        startActivityForResult(fallback, REQ_FILE_CHOOSER);
                        return true;
                    } catch (Exception e2) {
                        if (filePathCallback != null) {
                            filePathCallback.onReceiveValue(null);
                            filePathCallback = null;
                        }
                        Toast.makeText(MainActivity.this, "تعذّر فتح مدير الملفات", Toast.LENGTH_SHORT).show();
                        return false;
                    }
                }
            }

            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                runOnUiThread(() -> {
                    String[] resources = request.getResources();
                    boolean wantsAudio = false;
                    for (String r : resources) {
                        if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r)) {
                            wantsAudio = true;
                            break;
                        }
                    }
                    if (!wantsAudio) {
                        request.deny();
                        return;
                    }
                    if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                        request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                    } else {
                        pendingWebPermission = request;
                        requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, REQ_AUDIO_PERM);
                    }
                });
            }
        });
    }

    private WebResourceResponse serveLocalAsset(String rawPath) {
        String path = (rawPath == null || rawPath.isEmpty() || "/".equals(rawPath)) ? "index.html" : rawPath;
        if (path.startsWith("/")) path = path.substring(1);
        if (path.contains("..")) return null;
        try {
            InputStream stream = null;
            if (useOtaOverlay) {
                synchronized (otaLock) {
                    File otaDir = new File(getFilesDir(), "ota_www");
                    File otaFile = new File(otaDir, path);
                    if (otaFile.exists() && otaFile.isFile()) {
                        String dirCanon = otaDir.getCanonicalPath();
                        String fileCanon = otaFile.getCanonicalPath();
                        if (fileCanon.startsWith(dirCanon + File.separator)) {
                            stream = new FileInputStream(otaFile);
                        }
                    }
                }
            }
            if (stream == null) {
                stream = getAssets().open("www/" + path);
            }
            String mime = guessMimeType(path);
            String encoding = isTextMime(mime) ? "UTF-8" : null;
            Map<String, String> headers = new HashMap<>();
            headers.put("Cache-Control", "no-store");
            headers.put("X-Content-Type-Options", "nosniff");
            return new WebResourceResponse(mime, encoding, 200, "OK", headers, stream);
        } catch (Exception e) {
            return null;
        }
    }

    private String guessMimeType(String path) {
        String lower = path.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".html") || lower.endsWith(".htm")) return "text/html";
        if (lower.endsWith(".js")) return "application/javascript";
        if (lower.endsWith(".json") || lower.endsWith(".sarfiyati")) return "application/json";
        if (lower.endsWith(".css")) return "text/css";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".webp")) return "image/webp";
        return "application/octet-stream";
    }

    private String cleanMimeType(String mimeType, String filename) {
        if (mimeType != null && !mimeType.trim().isEmpty()) {
            String base = mimeType.split(";")[0].trim().toLowerCase(Locale.ROOT);
            if (!base.isEmpty()) return base;
        }
        return guessMimeType(filename != null ? filename : "");
    }

    private boolean isTextMime(String mime) {
        return mime.startsWith("text/") || mime.contains("javascript") || mime.contains("json") || mime.contains("svg");
    }

    private String sanitizeFilename(String name) {
        if (name == null || name.trim().isEmpty()) return "sarfiyati-file.json";
        String clean = name.replaceAll("[\\\\/:*?\"<>|]", "_").replace("..", "_").trim();
        return clean.isEmpty() ? "sarfiyati-file.json" : clean;
    }

    private void openExternalSafely(String url) {
        if (url == null) return;
        if (!(url.startsWith("https://github.com/tahajsa-jpg/sarfiyati")
                || url.startsWith("https://raw.githubusercontent.com/tahajsa-jpg/sarfiyati")
                || url.startsWith("https://tahajsa-jpg.github.io/sarfiyati"))) {
            return;
        }
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            startActivity(i);
        } catch (Exception ignored) {}
    }

    private boolean writeBytesToDownloadsSync(String filename, String mimeType, byte[] data) {
        try {
            String safeName = sanitizeFilename(filename);
            String safeMime = cleanMimeType(mimeType, safeName);

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues values = new ContentValues();
                values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                values.put(MediaStore.Downloads.MIME_TYPE, safeMime);
                values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                values.put(MediaStore.Downloads.IS_PENDING, 1);

                ContentResolver resolver = getContentResolver();
                Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (uri == null) return false;
                try {
                    try (OutputStream os = resolver.openOutputStream(uri)) {
                        if (os == null) {
                            resolver.delete(uri, null, null);
                            return false;
                        }
                        os.write(data);
                        os.flush();
                    }
                    values.clear();
                    values.put(MediaStore.Downloads.IS_PENDING, 0);
                    resolver.update(uri, values, null, null);
                    return true;
                } catch (Exception writeErr) {
                    try { resolver.delete(uri, null, null); } catch (Exception ignored) {}
                    return false;
                }
            } else {
                File dlDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                if (!dlDir.exists()) dlDir.mkdirs();
                if (!dlDir.canWrite()) {
                    dlDir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                    if (dlDir != null && !dlDir.exists()) dlDir.mkdirs();
                }
                File out = new File(dlDir, safeName);
                try (FileOutputStream fos = new FileOutputStream(out)) {
                    fos.write(data);
                    fos.flush();
                }
                try {
                    MediaScannerConnection.scanFile(MainActivity.this, new String[]{out.getAbsolutePath()}, new String[]{safeMime}, null);
                } catch (Exception ignored) {}
                return true;
            }
        } catch (Exception e) {
            return false;
        }
    }

    private String readStreamToUtf8(InputStream is) {
        if (is == null) return "";
        try (InputStream in = is; ByteArrayOutputStream bos = new ByteArrayOutputStream()) {
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) bos.write(buf, 0, n);
            return new String(bos.toByteArray(), StandardCharsets.UTF_8);
        } catch (Exception e) {
            return "";
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_FILE_CHOOSER) {
            ValueCallback<Uri[]> cb = filePathCallback;
            filePathCallback = null;
            if (cb == null) return;
            Uri[] results = null;
            if (resultCode == RESULT_OK && data != null) {
                Uri single = data.getData();
                if (single != null) {
                    results = new Uri[]{single};
                }
            }
            cb.onReceiveValue(results);
        } else if (requestCode == REQ_DIRECT_BACKUP_PICK) {
            if (resultCode == RESULT_OK && data != null && data.getData() != null) {
                readUriAndDispatchImport(data.getData());
            }
        } else if (requestCode == REQ_VOICE_RECOG) {
            String spoken = "";
            if (resultCode == RESULT_OK && data != null) {
                ArrayList<String> matches = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
                if (matches != null && !matches.isEmpty() && matches.get(0) != null) {
                    spoken = matches.get(0).trim();
                }
            }
            final String target = pendingVoiceTarget != null ? pendingVoiceTarget : "smart";
            final String jsTarget = JSONObject.quote(target);
            final String jsText = JSONObject.quote(spoken);
            runOnUiThread(() -> {
                if (webView != null) {
                    webView.evaluateJavascript("window.__onNativeVoiceResult && window.__onNativeVoiceResult(" + jsTarget + "," + jsText + ")", null);
                }
            });
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQ_AUDIO_PERM && pendingWebPermission != null) {
            boolean granted = grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED;
            if (granted) {
                pendingWebPermission.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            } else {
                pendingWebPermission.deny();
            }
            pendingWebPermission = null;
        }
    }

    @Override
    public void onBackPressed() {
        if (webView == null) {
            super.onBackPressed();
            return;
        }
        webView.evaluateJavascript("window.__handleAndroidBack ? window.__handleAndroidBack() : false", value -> {
            if (!"true".equals(value)) {
                runOnUiThread(() -> MainActivity.super.onBackPressed());
            }
        });
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) webView.saveState(outState);
    }

    @Override
    protected void onDestroy() {
        vaultExecutor.shutdown();
        ioExecutor.shutdown();
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    private class NativeBridge {
        @JavascriptInterface
        public boolean isNativeApp() {
            return true;
        }

        @JavascriptInterface
        public boolean hasOtaUpdater() {
            return true;
        }

        // Instant 1-tap Over-The-Air self-update inside the Android app (ZERO APK reinstall needed!)
        @JavascriptInterface
        public boolean applyOtaUpdate() {
            if (otaUpdating) return true;
            otaUpdating = true;
            ioExecutor.execute(() -> {
                File staging = new File(getFilesDir(), "ota_staging");
                try {
                    deleteDirRecursive(staging);
                    if (!staging.mkdirs()) throw new Exception("mkdir failed");
                    long ts = System.currentTimeMillis();

                    byte[] verBytes = httpGetBytes(OTA_BASE_URL + "version.json?t=" + ts);
                    JSONObject verObj = new JSONObject(new String(verBytes, StandardCharsets.UTF_8));
                    String newVer = verObj.optString("version", "").trim();
                    if (newVer.isEmpty()) throw new Exception("Invalid version.json");

                    byte[] htmlBytes = httpGetBytes(OTA_BASE_URL + "index.html?t=" + ts);
                    String htmlStr = new String(htmlBytes, StandardCharsets.UTF_8);
                    if (htmlBytes.length < 20000 || !htmlStr.contains("<html") || !htmlStr.contains("</html>")) {
                        throw new Exception("Incomplete index.html");
                    }

                    byte[] jsBytes = httpGetBytes(OTA_BASE_URL + "app.js?t=" + ts);
                    String jsStr = new String(jsBytes, StandardCharsets.UTF_8);
                    if (jsBytes.length < 20000 || !jsStr.contains("APP_VERSION")) {
                        throw new Exception("Incomplete app.js");
                    }

                    try (FileOutputStream f1 = new FileOutputStream(new File(staging, "version.json"))) { f1.write(verBytes); }
                    try (FileOutputStream f2 = new FileOutputStream(new File(staging, "index.html"))) { f2.write(htmlBytes); }
                    try (FileOutputStream f3 = new FileOutputStream(new File(staging, "app.js"))) { f3.write(jsBytes); }

                    try {
                        byte[] manBytes = httpGetBytes(OTA_BASE_URL + "manifest.json?t=" + ts);
                        new JSONObject(new String(manBytes, StandardCharsets.UTF_8));
                        try (FileOutputStream f4 = new FileOutputStream(new File(staging, "manifest.json"))) { f4.write(manBytes); }
                    } catch (Exception ignored) {}

                    synchronized (otaLock) {
                        File otaDir = new File(getFilesDir(), "ota_www");
                        File otaOld = new File(getFilesDir(), "ota_old");
                        deleteDirRecursive(otaOld);
                        if (otaDir.exists()) otaDir.renameTo(otaOld);
                        if (!staging.renameTo(otaDir)) {
                            if (otaOld.exists()) otaOld.renameTo(otaDir);
                            throw new Exception("Swap failed");
                        }
                        deleteDirRecursive(otaOld);
                        useOtaOverlay = true;
                    }

                    final String doneVer = newVer;
                    runOnUiThread(() -> {
                        otaUpdating = false;
                        if (webView != null) {
                            webView.clearCache(false);
                            webView.evaluateJavascript("window.__onOtaUpdateResult && window.__onOtaUpdateResult(true," + JSONObject.quote(doneVer) + ",\"\")", null);
                            webView.postDelayed(() -> {
                                if (webView != null) {
                                    pageReady = false;
                                    webView.loadUrl(APP_START_URL);
                                }
                            }, 450);
                        }
                    });
                } catch (Exception e) {
                    deleteDirRecursive(staging);
                    final String msg = e.getMessage() != null ? e.getMessage() : "network";
                    runOnUiThread(() -> {
                        otaUpdating = false;
                        if (webView != null) {
                            webView.evaluateJavascript("window.__onOtaUpdateResult && window.__onOtaUpdateResult(false,\"\"," + JSONObject.quote(msg) + ")", null);
                        }
                    });
                }
            });
            return true;
        }

        @JavascriptInterface
        public boolean saveVault(final String json) {
            if (json == null || json.isEmpty()) return false;
            latestVaultCache = json;
            vaultExecutor.execute(() -> {
                synchronized (vaultLock) {
                    try {
                        File dir = getFilesDir();
                        File mainFile = new File(dir, VAULT_FILE);
                        File bakFile = new File(dir, VAULT_BAK);
                        File tmpFile = new File(dir, VAULT_FILE + ".tmp");

                        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
                        try (FileOutputStream fos = new FileOutputStream(tmpFile)) {
                            fos.write(bytes);
                            fos.flush();
                        }

                        if (mainFile.exists()) {
                            if (bakFile.exists()) bakFile.delete();
                            mainFile.renameTo(bakFile);
                        }
                        tmpFile.renameTo(mainFile);
                    } catch (Exception ignored) {}
                }
            });
            return true;
        }

        @JavascriptInterface
        public String loadVault() {
            if (latestVaultCache != null && !latestVaultCache.isEmpty()) return latestVaultCache;
            synchronized (vaultLock) {
                File dir = getFilesDir();
                String primary = readUtf8File(new File(dir, VAULT_FILE));
                if (primary != null && !primary.trim().isEmpty()) {
                    latestVaultCache = primary;
                    return primary;
                }
                String backup = readUtf8File(new File(dir, VAULT_BAK));
                if (backup != null && !backup.trim().isEmpty()) {
                    latestVaultCache = backup;
                    return backup;
                }
                return "";
            }
        }

        private String readUtf8File(File f) {
            if (f == null || !f.exists() || !f.isFile()) return null;
            try {
                return readStreamToUtf8(new FileInputStream(f));
            } catch (Exception e) {
                return null;
            }
        }

        @JavascriptInterface
        public boolean pickBackupFileNative() {
            runOnUiThread(() -> {
                try {
                    Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
                    intent.addCategory(Intent.CATEGORY_OPENABLE);
                    intent.setType("*/*");
                    intent.putExtra(Intent.EXTRA_LOCAL_ONLY, true);
                    startActivityForResult(intent, REQ_DIRECT_BACKUP_PICK);
                } catch (Exception e) {
                    try {
                        Intent fallback = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                        fallback.addCategory(Intent.CATEGORY_OPENABLE);
                        fallback.setType("*/*");
                        startActivityForResult(fallback, REQ_DIRECT_BACKUP_PICK);
                    } catch (Exception e2) {
                        Toast.makeText(MainActivity.this, "تعذّر فتح مدير الملفات — استخدم النقل بالنسخ واللصق", Toast.LENGTH_SHORT).show();
                    }
                }
            });
            return true;
        }

        @JavascriptInterface
        public boolean copyText(final String text) {
            if (text == null) return false;
            runOnUiThread(() -> {
                try {
                    ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                    if (cm != null) {
                        cm.setPrimaryClip(ClipData.newPlainText("Sarfiyati Backup", text));
                    }
                } catch (Exception ignored) {}
            });
            return true;
        }

        @JavascriptInterface
        public String readClipboard() {
            final String[] res = new String[]{""};
            final boolean[] done = new boolean[]{false};
            final Object lock = new Object();
            runOnUiThread(() -> {
                try {
                    ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                    if (cm != null && cm.hasPrimaryClip()) {
                        ClipData clip = cm.getPrimaryClip();
                        if (clip != null && clip.getItemCount() > 0) {
                            CharSequence cs = clip.getItemAt(0).coerceToText(MainActivity.this);
                            if (cs != null) res[0] = cs.toString();
                        }
                    }
                } catch (Exception ignored) {}
                synchronized (lock) {
                    done[0] = true;
                    lock.notifyAll();
                }
            });
            synchronized (lock) {
                long deadline = System.currentTimeMillis() + 800;
                while (!done[0]) {
                    long rem = deadline - System.currentTimeMillis();
                    if (rem <= 0) break;
                    try { lock.wait(rem); } catch (InterruptedException ignored) { break; }
                }
            }
            return res[0];
        }

        @JavascriptInterface
        public boolean exportTextToDownloads(final String filename, final String mimeType, final String textContent) {
            if (textContent == null) return false;
            ioExecutor.execute(() -> {
                byte[] data = textContent.getBytes(StandardCharsets.UTF_8);
                boolean ok = writeBytesToDownloadsSync(filename, mimeType, data);
                if (!ok) {
                    runOnUiThread(() -> Toast.makeText(MainActivity.this, "تعذّر حفظ الملف في التنزيلات", Toast.LENGTH_SHORT).show());
                }
            });
            return true;
        }

        @JavascriptInterface
        public boolean exportToDownloads(final String filename, final String mimeType, final String base64Data) {
            if (base64Data == null) return false;
            ioExecutor.execute(() -> {
                try {
                    byte[] data = Base64.decode(base64Data, Base64.DEFAULT);
                    boolean ok = writeBytesToDownloadsSync(filename, mimeType, data);
                    if (!ok) {
                        runOnUiThread(() -> Toast.makeText(MainActivity.this, "تعذّر حفظ الملف في التنزيلات", Toast.LENGTH_SHORT).show());
                    }
                } catch (Exception e) {
                    runOnUiThread(() -> Toast.makeText(MainActivity.this, "تعذّر تجهيز الملف للحفظ", Toast.LENGTH_SHORT).show());
                }
            });
            return true;
        }

        @JavascriptInterface
        public String listSavedBackups() {
            JSONArray arr = new JSONArray();
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    String[] proj = new String[]{
                            MediaStore.Downloads._ID,
                            MediaStore.Downloads.DISPLAY_NAME,
                            MediaStore.Downloads.SIZE,
                            MediaStore.Downloads.DATE_MODIFIED
                    };
                    String sel = MediaStore.Downloads.DISPLAY_NAME + " LIKE ? OR " + MediaStore.Downloads.DISPLAY_NAME + " LIKE ?";
                    String[] args = new String[]{"%.json", "%.sarfiyati"};
                    String sort = MediaStore.Downloads.DATE_MODIFIED + " DESC";
                    try (Cursor c = getContentResolver().query(MediaStore.Downloads.EXTERNAL_CONTENT_URI, proj, sel, args, sort)) {
                        if (c != null) {
                            int idCol = c.getColumnIndexOrThrow(MediaStore.Downloads._ID);
                            int nameCol = c.getColumnIndexOrThrow(MediaStore.Downloads.DISPLAY_NAME);
                            int sizeCol = c.getColumnIndexOrThrow(MediaStore.Downloads.SIZE);
                            int modCol = c.getColumnIndexOrThrow(MediaStore.Downloads.DATE_MODIFIED);
                            int count = 0;
                            while (c.moveToNext() && count < 25) {
                                String name = c.getString(nameCol);
                                if (name == null) continue;
                                long id = c.getLong(idCol);
                                Uri uri = ContentUris.withAppendedId(MediaStore.Downloads.EXTERNAL_CONTENT_URI, id);
                                JSONObject o = new JSONObject();
                                o.put("ref", uri.toString());
                                o.put("name", name);
                                o.put("size", c.getLong(sizeCol));
                                o.put("modified", c.getLong(modCol) * 1000L);
                                arr.put(o);
                                count++;
                            }
                        }
                    }
                } else {
                    ArrayList<File> files = new ArrayList<>();
                    File rootDl = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                    File subDl = new File(rootDl, "Sarfiyati");
                    for (File dir : new File[]{rootDl, subDl}) {
                        if (dir != null && dir.exists() && dir.isDirectory()) {
                            File[] list = dir.listFiles();
                            if (list != null) {
                                for (File f : list) {
                                    String n = f.getName().toLowerCase(Locale.ROOT);
                                    if (f.isFile() && (n.endsWith(".json") || n.endsWith(".sarfiyati"))) {
                                        files.add(f);
                                    }
                                }
                            }
                        }
                    }
                    files.sort((a, b) -> Long.compare(b.lastModified(), a.lastModified()));
                    for (int i = 0; i < Math.min(25, files.size()); i++) {
                        File f = files.get(i);
                        JSONObject o = new JSONObject();
                        o.put("ref", "file:" + f.getAbsolutePath());
                        o.put("name", f.getName());
                        o.put("size", f.length());
                        o.put("modified", f.lastModified());
                        arr.put(o);
                    }
                }
            } catch (Exception ignored) {}
            return arr.toString();
        }

        @JavascriptInterface
        public String readSavedBackup(String ref) {
            if (ref == null || ref.trim().isEmpty()) return "";
            try {
                if (ref.startsWith("content://")) {
                    InputStream is = getContentResolver().openInputStream(Uri.parse(ref));
                    return readStreamToUtf8(is);
                } else if (ref.startsWith("file:")) {
                    File f = new File(ref.substring(5));
                    if (f.exists() && f.isFile()) {
                        return readStreamToUtf8(new FileInputStream(f));
                    }
                }
            } catch (Exception ignored) {}
            return "";
        }

        @JavascriptInterface
        public boolean shareFile(final String filename, final String mimeType, final String base64Data, final String title) {
            if (base64Data == null) return false;
            ioExecutor.execute(() -> {
                try {
                    String safeName = sanitizeFilename(filename);
                    String safeMime = cleanMimeType(mimeType, safeName);
                    byte[] data = Base64.decode(base64Data, Base64.DEFAULT);

                    File sharedDir = new File(getCacheDir(), "shared");
                    if (!sharedDir.exists()) sharedDir.mkdirs();
                    File out = new File(sharedDir, safeName);
                    try (FileOutputStream fos = new FileOutputStream(out)) {
                        fos.write(data);
                        fos.flush();
                    }

                    Uri contentUri = new Uri.Builder()
                            .scheme("content")
                            .authority(VaultFileProvider.AUTHORITY)
                            .appendPath(safeName)
                            .build();

                    runOnUiThread(() -> {
                        try {
                            Intent shareIntent = new Intent(Intent.ACTION_SEND);
                            shareIntent.setType(safeMime);
                            shareIntent.putExtra(Intent.EXTRA_STREAM, contentUri);
                            if (title != null && !title.trim().isEmpty()) {
                                shareIntent.putExtra(Intent.EXTRA_SUBJECT, title);
                            }
                            shareIntent.setClipData(ClipData.newRawUri(safeName, contentUri));
                            shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                            startActivity(Intent.createChooser(shareIntent, title != null ? title : "مشاركة ملف"));
                        } catch (Exception e) {
                            Toast.makeText(MainActivity.this, "تعذّر فتح قائمة المشاركة", Toast.LENGTH_SHORT).show();
                        }
                    });
                } catch (Exception e) {
                    runOnUiThread(() -> Toast.makeText(MainActivity.this, "تعذّر تجهيز الملف للمشاركة", Toast.LENGTH_SHORT).show());
                }
            });
            return true;
        }

        @JavascriptInterface
        public boolean startNativeVoice(final String target) {
            pendingVoiceTarget = (target != null && !target.trim().isEmpty()) ? target : "smart";
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                    i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                    i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "ar-IQ");
                    i.putExtra(RecognizerIntent.EXTRA_PROMPT, "تكلّم بالعراقي: مثلاً 25 ألف مسواق");
                    startActivityForResult(i, REQ_VOICE_RECOG);
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "خدمة التعرف الصوتي غير مثبّتة على هذا الجهاز — استخدم مايك الكيبورد", Toast.LENGTH_LONG).show();
                }
            });
            return true;
        }

        @JavascriptInterface
        public void printCurrentPage(String jobName) {
            final String safeJob = (jobName != null && !jobName.trim().isEmpty()) ? jobName : "تقرير صرفياتي";
            runOnUiThread(() -> {
                try {
                    if (webView == null) return;
                    PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                    if (pm == null) return;
                    PrintDocumentAdapter adapter = webView.createPrintDocumentAdapter(safeJob);
                    pm.print(safeJob, adapter, new PrintAttributes.Builder().build());
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "تعذّر فتح الطباعة", Toast.LENGTH_SHORT).show();
                }
            });
        }

        @JavascriptInterface
        public void setStatusBarColor(String hex, boolean isDark) {
            runOnUiThread(() -> {
                try {
                    int color = Color.parseColor(hex);
                    Window window = getWindow();
                    window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
                    window.setStatusBarColor(color);
                    if (rootLayout != null) rootLayout.setBackgroundColor(color);
                    double lum = 0.299 * Color.red(color) + 0.587 * Color.green(color) + 0.114 * Color.blue(color);
                    boolean lightBg = lum > 170.0;
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                        WindowInsetsController ctrl = window.getInsetsController();
                        if (ctrl != null) {
                            int mask = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS;
                            ctrl.setSystemBarsAppearance(lightBg ? mask : 0, mask);
                        }
                    }
                } catch (Exception ignored) {}
            });
        }

        @JavascriptInterface
        public void openExternalUrl(String url) {
            runOnUiThread(() -> openExternalSafely(url));
        }
    }
}
