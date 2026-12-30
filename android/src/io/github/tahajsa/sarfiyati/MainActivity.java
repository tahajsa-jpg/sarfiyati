package io.github.tahajsa.sarfiyati;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.Window;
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

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

public class MainActivity extends Activity {
    private static final String APP_HOST = "sarfiyati.local";
    private static final String APP_START_URL = "https://" + APP_HOST + "/index.html";
    private static final int REQ_FILE_CHOOSER = 1001;
    private static final int REQ_AUDIO_PERM = 1002;
    private static final String VAULT_FILE = "sarfiyati_vault.json";
    private static final String VAULT_BAK = "sarfiyati_vault.bak.json";

    private WebView webView;
    private ValueCallback<Uri[]> filePathCallback;
    private PermissionRequest pendingWebPermission;
    private final Object vaultLock = new Object();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        FrameLayout root = new FrameLayout(this);
        root.setLayoutParams(new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));

        webView = new WebView(this);
        webView.setLayoutParams(new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
        ));
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        root.addView(webView);
        setContentView(root);

        configureWebView();

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState);
        } else {
            webView.loadUrl(APP_START_URL);
        }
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
                    filePathCallback.onReceiveValue(null);
                }
                filePathCallback = callback;
                try {
                    Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    intent.addCategory(Intent.CATEGORY_OPENABLE);
                    String[] accepts = params != null ? params.getAcceptTypes() : null;
                    if (accepts != null && accepts.length == 1 && accepts[0] != null && accepts[0].startsWith("image/")) {
                        intent.setType("image/*");
                    } else {
                        intent.setType("*/*");
                    }
                    startActivityForResult(Intent.createChooser(intent, "اختر ملف"), REQ_FILE_CHOOSER);
                    return true;
                } catch (Exception e) {
                    filePathCallback = null;
                    return false;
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
            InputStream stream = getAssets().open("www/" + path);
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
        if (lower.endsWith(".json")) return "application/json";
        if (lower.endsWith(".css")) return "text/css";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".webp")) return "image/webp";
        return "application/octet-stream";
    }

    private boolean isTextMime(String mime) {
        return mime.startsWith("text/") || mime.contains("javascript") || mime.contains("json") || mime.contains("svg");
    }

    private String sanitizeFilename(String name) {
        if (name == null || name.trim().isEmpty()) return "sarfiyati-file.dat";
        String clean = name.replaceAll("[\\\\/:*?\"<>|]", "_").replace("..", "_").trim();
        return clean.isEmpty() ? "sarfiyati-file.dat" : clean;
    }

    private void openExternalSafely(String url) {
        if (url == null) return;
        if (!(url.startsWith("https://github.com/tahajsa-jpg/sarfiyati")
                || url.startsWith("https://tahajsa-jpg.github.io/sarfiyati"))) {
            return;
        }
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            startActivity(i);
        } catch (Exception ignored) {}
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_FILE_CHOOSER) {
            if (filePathCallback == null) return;
            Uri[] results = null;
            if (resultCode == RESULT_OK && data != null) {
                Uri single = data.getData();
                if (single != null) {
                    results = new Uri[]{single};
                }
            }
            filePathCallback.onReceiveValue(results);
            filePathCallback = null;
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
        public boolean saveVault(String json) {
            if (json == null || json.isEmpty()) return false;
            synchronized (vaultLock) {
                try {
                    File dir = getFilesDir();
                    File mainFile = new File(dir, VAULT_FILE);
                    File bakFile = new File(dir, VAULT_BAK);
                    File tmpFile = new File(dir, VAULT_FILE + ".tmp");

                    byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
                    try (FileOutputStream fos = new FileOutputStream(tmpFile)) {
                        fos.write(bytes);
                        fos.getFD().sync();
                    }

                    if (mainFile.exists()) {
                        if (bakFile.exists()) bakFile.delete();
                        mainFile.renameTo(bakFile);
                    }
                    return tmpFile.renameTo(mainFile);
                } catch (Exception e) {
                    return false;
                }
            }
        }

        @JavascriptInterface
        public String loadVault() {
            synchronized (vaultLock) {
                File dir = getFilesDir();
                String primary = readUtf8File(new File(dir, VAULT_FILE));
                if (primary != null && !primary.trim().isEmpty()) return primary;
                String backup = readUtf8File(new File(dir, VAULT_BAK));
                return backup != null ? backup : "";
            }
        }

        private String readUtf8File(File f) {
            if (f == null || !f.exists() || !f.isFile()) return null;
            try (FileInputStream fis = new FileInputStream(f);
                 ByteArrayOutputStream bos = new ByteArrayOutputStream()) {
                byte[] buf = new byte[8192];
                int n;
                while ((n = fis.read(buf)) > 0) bos.write(buf, 0, n);
                return new String(bos.toByteArray(), StandardCharsets.UTF_8);
            } catch (Exception e) {
                return null;
            }
        }

        @JavascriptInterface
        public boolean exportToDownloads(String filename, String mimeType, String base64Data) {
            try {
                String safeName = sanitizeFilename(filename);
                String safeMime = (mimeType != null && !mimeType.trim().isEmpty()) ? mimeType : "application/octet-stream";
                byte[] data = Base64.decode(base64Data, Base64.DEFAULT);

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                    values.put(MediaStore.Downloads.MIME_TYPE, safeMime);
                    values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Sarfiyati");
                    values.put(MediaStore.Downloads.IS_PENDING, 1);

                    ContentResolver resolver = getContentResolver();
                    Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                    if (uri == null) return false;
                    try (OutputStream os = resolver.openOutputStream(uri)) {
                        if (os == null) return false;
                        os.write(data);
                        os.flush();
                    }
                    values.clear();
                    values.put(MediaStore.Downloads.IS_PENDING, 0);
                    resolver.update(uri, values, null, null);
                } else {
                    File dlDir = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "Sarfiyati");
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
                }
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public boolean shareFile(String filename, String mimeType, String base64Data, String title) {
            try {
                String safeName = sanitizeFilename(filename);
                String safeMime = (mimeType != null && !mimeType.trim().isEmpty()) ? mimeType : "application/octet-stream";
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
                return true;
            } catch (Exception e) {
                return false;
            }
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
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                        WindowInsetsController ctrl = window.getInsetsController();
                        if (ctrl != null) {
                            int mask = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS;
                            ctrl.setSystemBarsAppearance(0, mask);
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
