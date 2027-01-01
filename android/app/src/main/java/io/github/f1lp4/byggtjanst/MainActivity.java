package io.github.f1lp4.byggtjanst;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.OpenableColumns;
import android.util.Base64;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.JsPromptResult;
import android.webkit.JsResult;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** Visar webbappen ur appens egna filer. Inget laddas från webbplatsen. */
public class MainActivity extends Activity {
    // Samma adress som webbversionen, så att delade projektlänkar blir rätt. Alla anrop hit besvaras
    // ur appen. Byt inte adress: sparade projekt är knutna till den.
    private static final String HOST = "f1lp4.github.io", BASE = "/byggtjanst/", START = "https://" + HOST + BASE;
    private static final int REQ_OPEN = 1, REQ_SAVE = 2;
    private static final Map<String, String> MIME = Map.of("html", "text/html", "js", "text/javascript",
            "png", "image/png", "webmanifest", "application/manifest+json");

    private FrameLayout root;
    private WebView web;
    private WebView printWeb; // måste leva tills utskriften är klar
    private ValueCallback<Uri[]> fileCb;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        root = new FrameLayout(this);
        root.setBackgroundColor(getColor(R.color.bg));
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v, in) -> {
                Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(root);
        createWeb();
    }

    private long crash0;
    private int crashes;

    private void createWeb() {
        web = new WebView(this);
        web.setBackgroundColor(getColor(R.color.bg));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(new Bridge(), "AndroidApp");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.loadUrl(START);
    }

    @Override
    public void onBackPressed() {
        moveTaskToBack(true); // stäng inte: pågående ritning ligger kvar
    }

    @Override
    protected void onDestroy() {
        if (web != null) web.destroy();
        if (printWeb != null) printWeb.destroy();
        super.onDestroy();
    }

    private void js(String code) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); });
    }

    private void toast(String t) {
        runOnUiThread(() -> Toast.makeText(this, t, Toast.LENGTH_LONG).show());
    }

    private void openExternal(Uri u) {
        String sc = u.getScheme();
        if (!"https".equals(sc) && !"http".equals(sc) && !"mailto".equals(sc) && !"tel".equals(sc)) return;
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, u));
        } catch (ActivityNotFoundException e) {
            toast("Det finns ingen app som kan öppna länken.");
        }
    }

    private static byte[] read(InputStream in) throws IOException {
        try (in) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[65536];
            for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
            return o.toByteArray();
        }
    }

    private class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!HOST.equals(u.getHost())) return null; // kartor m.m. går via nätet
            String p = u.getPath() == null ? "" : u.getPath();
            try {
                if (!p.startsWith(BASE)) throw new IOException(p);
                String f = p.substring(BASE.length());
                if (f.isEmpty()) f = "index.html";
                InputStream in = getAssets().open("web/" + f);
                if (f.equals("index.html")) {
                    String html = new String(read(in), StandardCharsets.UTF_8);
                    String shim = new String(read(getAssets().open("android.js")), StandardCharsets.UTF_8);
                    int i = html.indexOf("<meta charset");
                    i = i < 0 ? html.indexOf("<head>") + 6 : html.indexOf('>', i) + 1;
                    html = html.substring(0, i) + "<script>" + shim + "</script>" + html.substring(i);
                    in = new ByteArrayInputStream(html.getBytes(StandardCharsets.UTF_8));
                }
                String m = MIME.getOrDefault(f.substring(f.lastIndexOf('.') + 1), "application/octet-stream");
                return new WebResourceResponse(m, m.startsWith("image/") ? null : "utf-8", 200, "OK",
                        Map.of("Cache-Control", "no-store"), in);
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", Map.of(), new ByteArrayInputStream(new byte[0]));
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (HOST.equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith(BASE)) return false;
            openExternal(u);
            return true;
        }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            // t.ex. slut på minne: starta om vyn i stället för att krascha
            if (v == web) {
                root.removeView(v);
                v.destroy();
                fileCb = null;
                long now = android.os.SystemClock.elapsedRealtime();
                if (now - crash0 > 60_000) {
                    crash0 = now;
                    crashes = 0;
                }
                if (++crashes > 3) { // annars startar vyn om i all oändlighet
                    web = null;
                    new AlertDialog.Builder(MainActivity.this)
                            .setMessage("Ritvyn kraschar upprepade gånger. Uppdatera Android System WebView i Google Play och starta appen igen. Dina projekt ligger kvar.")
                            .setCancelable(false)
                            .setPositiveButton("Stäng", (x, y) -> finish())
                            .show();
                    return true;
                }
                createWeb();
                toast("Programmet startades om. Senast sparade läget är öppnat.");
            }
            return true;
        }
    }

    private class Chrome extends WebChromeClient {
        private AlertDialog.Builder dlg(String m, JsResult r) {
            return new AlertDialog.Builder(MainActivity.this).setMessage(m)
                    .setPositiveButton("OK", (d, w) -> r.confirm()).setOnCancelListener(d -> r.cancel());
        }

        @Override
        public boolean onJsAlert(WebView v, String url, String m, JsResult r) {
            if (isFinishing()) return false;
            dlg(m, r).show();
            return true;
        }

        @Override
        public boolean onJsConfirm(WebView v, String url, String m, JsResult r) {
            if (isFinishing()) return false;
            dlg(m, r).setNegativeButton("Avbryt", (d, w) -> r.cancel()).show();
            return true;
        }

        @Override
        public boolean onJsPrompt(WebView v, String url, String m, String def, JsPromptResult r) {
            if (isFinishing()) return false;
            EditText e = new EditText(MainActivity.this);
            e.setSingleLine();
            e.setText(def);
            e.selectAll();
            FrameLayout box = new FrameLayout(MainActivity.this);
            int p = (int) (20 * getResources().getDisplayMetrics().density);
            box.setPadding(p, 0, p, 0);
            box.addView(e);
            dlg(m, r).setView(box).setPositiveButton("OK", (d, w) -> r.confirm(e.getText().toString()))
                    .setNegativeButton("Avbryt", (d, w) -> r.cancel()).show();
            return true;
        }

        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (fileCb != null) fileCb.onReceiveValue(null);
            fileCb = cb;
            // Filändelser som .dxf och .json saknar ofta känd typ i Android: visa då alla filer.
            List<String> types = new ArrayList<>();
            boolean all = false;
            for (String a : p.getAcceptTypes()) {
                for (String t : a.split(",")) {
                    t = t.trim();
                    if (t.startsWith(".")) all = true;
                    else if (!t.isEmpty()) types.add(t);
                }
            }
            Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE);
            i.setType(!all && types.size() == 1 ? types.get(0) : "*/*");
            if (!all && types.size() > 1) i.putExtra(Intent.EXTRA_MIME_TYPES, types.toArray(new String[0]));
            try {
                startActivityForResult(i, REQ_OPEN);
            } catch (ActivityNotFoundException e) {
                fileCb = null;
                cb.onReceiveValue(null);
                toast("Det finns ingen filhanterare på enheten.");
            }
            return true;
        }
    }

    private File pending() {
        return new File(getCacheDir(), "spara.tmp");
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        Uri u = res == RESULT_OK && data != null ? data.getData() : null;
        if (req == REQ_OPEN) {
            if (fileCb != null) fileCb.onReceiveValue(u == null ? null : new Uri[]{u});
            fileCb = null;
        } else if (req == REQ_SAVE) {
            if (u == null) {
                pending().delete();
                js("window.__saved&&__saved('')");
                return;
            }
            new Thread(() -> {
                try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) {
                    if (o == null) throw new IOException("ingen åtkomst");
                    Files.copy(pending().toPath(), o);
                } catch (Exception e) {
                    js("window.__saved&&__saved('')");
                    toast("Filen sparades inte: " + e.getMessage());
                    return;
                }
                pending().delete();
                String n = name(u);
                js("window.__saved&&__saved(" + JSONObject.quote(n) + ")");
                toast("Sparat: " + n);
            }).start();
        }
    }

    private String name(Uri u) {
        try (Cursor c = getContentResolver().query(u, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (c != null && c.moveToFirst() && c.getString(0) != null) return c.getString(0);
        } catch (RuntimeException ignored) {
        }
        return "filen";
    }

    private void print(WebView v, String title, String paper, Runnable done) {
        PrintAttributes.MediaSize m = PrintAttributes.MediaSize.ISO_A4;
        PrintAttributes.Builder a = new PrintAttributes.Builder();
        if (!paper.isEmpty()) {
            switch (paper) {
                case "A1": m = PrintAttributes.MediaSize.ISO_A1; break;
                case "A2": m = PrintAttributes.MediaSize.ISO_A2; break;
                case "A3": m = PrintAttributes.MediaSize.ISO_A3; break;
            }
            m = m.asLandscape();
            a.setMinMargins(PrintAttributes.Margins.NO_MARGINS);
        }
        a.setMediaSize(m).setColorMode(PrintAttributes.COLOR_MODE_COLOR);
        String t = title == null || title.isEmpty() ? "Byggtjänst" : title;
        PrintDocumentAdapter in = v.createPrintDocumentAdapter(t);
        PrintDocumentAdapter ad = new PrintDocumentAdapter() {
            @Override public void onStart() { in.onStart(); }

            @Override
            public void onLayout(PrintAttributes o, PrintAttributes n, CancellationSignal c, LayoutResultCallback cb, Bundle e) {
                in.onLayout(o, n, c, cb, e);
            }

            @Override
            public void onWrite(PageRange[] p, ParcelFileDescriptor d, CancellationSignal c, WriteResultCallback cb) {
                in.onWrite(p, d, c, cb);
            }

            @Override public void onFinish() { in.onFinish(); done.run(); }
        };
        try {
            ((PrintManager) getSystemService(Context.PRINT_SERVICE)).print(t, ad, a.build());
        } catch (RuntimeException e) {
            done.run();
            toast("Utskrift stöds inte på enheten.");
        }
    }

    /** Anropas från android.js. Bara appens egna sidor laddas i vyn, så inget utifrån når hit. */
    private class Bridge {
        @JavascriptInterface
        public void saveFile(String name, String mime, String b64) {
            try {
                Files.write(pending().toPath(), Base64.decode(b64, Base64.DEFAULT));
            } catch (IOException e) {
                toast("Filen sparades inte: " + e.getMessage());
                return;
            }
            runOnUiThread(() -> {
                try {
                    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                            .setType(mime).putExtra(Intent.EXTRA_TITLE, name), REQ_SAVE);
                } catch (ActivityNotFoundException e) {
                    toast("Det finns ingen filhanterare på enheten.");
                }
            });
        }

        @JavascriptInterface
        public void print(String title, String paper) {
            runOnUiThread(() -> MainActivity.this.print(web, title, paper, () -> js("window.__printDone&&__printDone()")));
        }

        @JavascriptInterface
        public void printHtml(String title, String html) {
            runOnUiThread(() -> {
                if (printWeb != null) printWeb.destroy();
                WebView w = printWeb = new WebView(MainActivity.this);
                w.setWebViewClient(new WebViewClient() {
                    private boolean sent;

                    @Override
                    public void onPageFinished(WebView v, String url) {
                        if (sent) return;
                        sent = true;
                        MainActivity.this.print(v, title, "", () -> {
                            if (printWeb == v) printWeb = null;
                            v.post(v::destroy);
                        });
                    }
                });
                w.loadDataWithBaseURL(null, html, "text/html", "utf-8", null);
            });
        }

        @JavascriptInterface
        public void openUrl(String url) {
            runOnUiThread(() -> openExternal(Uri.parse(url)));
        }

        @JavascriptInterface
        public void copy(String t) {
            runOnUiThread(() -> ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Byggtjänst", t)));
        }

        @JavascriptInterface
        public void share(String title, String text) {
            runOnUiThread(() -> startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain")
                    .putExtra(Intent.EXTRA_SUBJECT, title).putExtra(Intent.EXTRA_TEXT, text), null)));
        }
    }
}
