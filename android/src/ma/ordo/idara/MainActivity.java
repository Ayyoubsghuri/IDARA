package ma.ordo.idara;

import android.Manifest;
import android.app.Activity;
import android.app.KeyguardManager;
import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Insets;
import android.media.MediaRecorder;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.os.SystemClock;
import android.provider.MediaStore;
import android.provider.Settings;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.FutureTask;
import org.json.JSONArray;
import org.json.JSONObject;

/** The page of the app lies in the app: nothing from the network is ever run in it, and it speaks to the computer only through this class. */
public final class MainActivity extends Activity {
  private static final String HOME = "https://idara.app/";
  private static final int SCAN = 1, PICK = 2, PHOTO = 3, LOCK = 4, OPEN = 5, CAM_SCAN = 11, CAM_PHOTO = 12, NOTES = 13, MIC = 14;
  /** The conversation on the screen: no notification for it. */
  static volatile String seen = null;

  private final ExecutorService work = Executors.newCachedThreadPool();
  private WebView web;
  private boolean ready, asking;
  private long left = -1;
  private String waiting = "", current = null;
  /** Files chosen or shared, that wait to be sent. */
  private final List<Uri> chosen = Collections.synchronizedList(new ArrayList<>());
  private Intent later;
  private String edges = "";
  /** The voice: kept in a file of the app until it is sent, then removed. */
  private MediaRecorder voice;
  private boolean held;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    web = new WebView(this);
    web.setBackgroundColor(getColor(R.color.ground));
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setGeolocationEnabled(false);
    s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
    // Only in a copy made for tests (scripts/build-apk.mjs --debug).
    WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0);
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return asset(r.getUrl()); }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
      @Override public void onPageFinished(WebView v, String url) { ready = true; js(edges); if (later != null) take(later); later = null; }
    });
    web.addJavascriptInterface(new Bridge(), "Phone");
    setContentView(web);
    web.setOnApplyWindowInsetsListener((v, in) -> {
      if (Build.VERSION.SDK_INT >= 30) {
        Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
        v.setPadding(0, 0, 0, 0);
        // The fire goes behind the clock and the bar of the phone; the page keeps its words out of them. Above the keyboard it ends.
        float k = getResources().getDisplayMetrics().density;
        int keys = in.getInsets(WindowInsets.Type.ime()).bottom;
        ((View) v.getParent()).setPadding(0, 0, 0, keys);
        edges = "document.documentElement.style.setProperty('--top','" + i.top / k + "px');document.documentElement.style.setProperty('--low','" + (keys > 0 ? 0 : i.bottom / k) + "px')";
        js(edges);
        return WindowInsets.CONSUMED;
      }
      return v.onApplyWindowInsets(in);
    });
    bars();
    web.loadUrl(HOME + "index.html");
    later = getIntent();
    Watch.start(this);
  }
  @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); bars(); web.setBackgroundColor(getColor(R.color.ground)); getWindow().setBackgroundDrawableResource(R.color.ground); }
  private void bars() {
    if (Build.VERSION.SDK_INT >= 30) {
      getWindow().setDecorFitsSystemWindows(false);
      getWindow().setStatusBarColor(0);
      getWindow().setNavigationBarColor(0);
      WindowInsetsController c = web.getWindowInsetsController();
      int l = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
      if (c != null) c.setSystemBarsAppearance(0, l);
    } else {
      getWindow().setStatusBarColor(getColor(R.color.ground));
      getWindow().setNavigationBarColor(getColor(R.color.ground));
    }
  }
  private WebResourceResponse asset(Uri u) {
    String name = u.getLastPathSegment();
    if (u.toString().startsWith(HOME) && name != null && name.matches("[a-z]+\\.(html|js|css|svg|woff2)")) {
      try {
        String t = name.endsWith("html") ? "text/html" : name.endsWith("js") ? "text/javascript" : name.endsWith("css") ? "text/css" : name.endsWith("woff2") ? "font/woff2" : "image/svg+xml";
        return new WebResourceResponse(t, "utf-8", getAssets().open(name));
      } catch (Exception e) {
        /* below */
      }
    }
    return new WebResourceResponse("text/plain", "utf-8", 404, "Not here", null, new ByteArrayInputStream(new byte[0]));
  }

  // ---------------------------------------------------------------- the lock of the phone, before the app or a dangerous yes
  @SuppressWarnings("deprecation")
  private boolean unlock(String why, int code) {
    KeyguardManager k = getSystemService(KeyguardManager.class);
    Intent i = k.isDeviceSecure() ? k.createConfirmDeviceCredentialIntent("IDARA", why) : null;
    if (i == null) return false;
    asking = true;
    startActivityForResult(i, code);
    return true;
  }
  @Override protected void onStart() {
    super.onStart();
    // Locked: not to be read in the list of open apps either.
    getWindow().setFlags(Link.of(this).locked() ? WindowManager.LayoutParams.FLAG_SECURE : 0, WindowManager.LayoutParams.FLAG_SECURE);
    if (Link.of(this).locked() && !asking && (left < 0 || SystemClock.elapsedRealtime() - left > 60_000)) {
      web.setVisibility(View.INVISIBLE);
      if (!unlock("Open IDARA", OPEN)) web.setVisibility(View.VISIBLE);
    }
  }
  @Override protected void onResume() { super.onResume(); web.onResume(); seen = current; tell("front", true); }
  @Override protected void onPause() { seen = null; tell("front", false); super.onPause(); }
  @Override protected void onStop() { hold(true); if (!asking) left = SystemClock.elapsedRealtime(); super.onStop(); }
  @Override protected void onDestroy() { quiet(); heard().delete(); work.shutdownNow(); web.destroy(); super.onDestroy(); }
  @Override public void onBackPressed() {
    web.evaluateJavascript("window.back && back()", v -> { if (!"true".equals(v)) moveTaskToBack(true); });
  }

  // ---------------------------------------------------------------- what comes from outside
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); if (ready) take(i); else later = i; }
  @SuppressWarnings("deprecation")
  private void take(Intent i) {
    String a = i.getAction();
    if (Intent.ACTION_SEND.equals(a) || Intent.ACTION_SEND_MULTIPLE.equals(a)) {
      if ((i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
      List<Uri> l = new ArrayList<>();
      try {
        if (Intent.ACTION_SEND.equals(a)) l.add(i.getParcelableExtra(Intent.EXTRA_STREAM));
        else if (i.getParcelableArrayListExtra(Intent.EXTRA_STREAM) != null) l.addAll(i.getParcelableArrayListExtra(Intent.EXTRA_STREAM));
      } catch (RuntimeException e) {
        /* not a list of files */
      }
      CharSequence t = i.getCharSequenceExtra(Intent.EXTRA_TEXT);
      // Shown to the user first: nothing leaves the phone before a tap.
      files(l, t == null ? "" : t.toString(), true);
    } else if (i.getStringExtra("chat") != null) tell("chat", i.getStringExtra("chat"));
  }
  private void files(List<Uri> l, String text, boolean shared) {
    JSONArray names = new JSONArray();
    synchronized (chosen) {
      chosen.clear();
      for (Uri u : l) if ((Photo.AT.equals(u) && !shared || Files.fair(this, u)) && chosen.size() < 10) {
        chosen.add(u);
        names.put(Files.about(this, u)[0]);
      }
    }
    try {
      if (names.length() > 0 || !text.isEmpty()) tell("files", new JSONObject().put("names", names).put("text", text.length() > 20_000 ? text.substring(0, 20_000) : text).put("shared", shared));
    } catch (Exception e) {
      /* never */
    }
  }
  @Override protected void onActivityResult(int code, int result, Intent d) {
    super.onActivityResult(code, result, d);
    boolean ok = result == RESULT_OK;
    if (code == OPEN) {
      asking = false;
      left = SystemClock.elapsedRealtime();
      if (ok) web.setVisibility(View.VISIBLE);
      else { left = -1; moveTaskToBack(true); }
    } else if (code == LOCK) {
      asking = false;
      give(waiting, ok, null);
    } else if (code == SCAN) {
      if (ok) give(waiting, d.getStringExtra("code"), null);
      else give(waiting, null, d == null ? "" : d.getStringExtra("error"));
    } else if (code == PHOTO && ok) files(Collections.singletonList(Photo.AT), "", false);
    else if (code == PICK && ok && d != null) {
      List<Uri> l = new ArrayList<>();
      ClipData c = d.getClipData();
      if (c != null) for (int i = 0; i < c.getItemCount(); i++) l.add(c.getItemAt(i).getUri());
      else if (d.getData() != null) l.add(d.getData());
      files(l, "", false);
    }
  }
  @Override public void onRequestPermissionsResult(int code, String[] p, int[] r) {
    boolean ok = r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED;
    if (code == CAM_SCAN) { if (ok) scan(); else give(waiting, null, "Without the camera: use “Paste the code”."); }
    else if (code == CAM_PHOTO) { if (ok) photo(); }
    else if (code == MIC) { if (ok) listen(); else give(waiting, null, "Let IDARA use the microphone, in the settings of the phone."); }
    else if (code == NOTES) tell("front", true);
  }
  private void scan() { startActivityForResult(new Intent(this, Scan.class), SCAN); }
  private void photo() {
    try {
      Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, Photo.AT).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
      i.setClipData(ClipData.newRawUri(null, Photo.AT));
      startActivityForResult(i, PHOTO);
    } catch (ActivityNotFoundException e) {
      tell("say", "There is no camera app.");
    }
  }

  // ---------------------------------------------------------------- the voice
  private File heard() { return new File(getCacheDir(), "voice.m4a"); }
  private void listen() {
    quiet();
    try {
      MediaRecorder r = Build.VERSION.SDK_INT >= 31 ? new MediaRecorder(this) : new MediaRecorder();
      r.setAudioSource(MediaRecorder.AudioSource.MIC);
      r.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4);
      r.setAudioEncoder(MediaRecorder.AudioEncoder.AAC);
      r.setAudioSamplingRate(44100);
      r.setAudioEncodingBitRate(96000);
      r.setOutputFile(heard());
      r.prepare();
      r.start();
      voice = r;
      held = false;
      give(waiting, true, null);
      level();
    } catch (Exception e) {
      give(waiting, null, "The microphone does not open. Another app may be using it.");
    }
  }
  private void level() {
    if (voice == null) return;
    if (!held) try { tell("level", voice.getMaxAmplitude() / 32767.0); } catch (RuntimeException e) { /* it is only starting */ }
    web.postDelayed(this::level, 90);
  }
  private void hold(boolean on) {
    if (voice == null || held == on) return;
    try { if (on) voice.pause(); else voice.resume(); held = on; tell("held", on); } catch (RuntimeException e) { /* as it was */ }
  }
  /** false: nothing was recorded. */
  private boolean quiet() {
    MediaRecorder r = voice;
    voice = null;
    if (r == null) return false;
    boolean ok = true;
    try { r.stop(); } catch (RuntimeException e) { ok = false; }
    r.release();
    return ok && heard().length() > 2000;
  }

  // ---------------------------------------------------------------- the page
  /** Also before the page is wholly loaded: it asks its first question while it loads. */
  private void js(String s) { runOnUiThread(() -> { if (!isDestroyed()) web.evaluateJavascript(s, null); }); }
  private static String q(Object v) { return (v == null ? "null" : v instanceof String ? JSONObject.quote((String) v) : String.valueOf(v)).replace("\u2028", "\\u2028").replace("\u2029", "\\u2029"); }
  private void tell(String what, Object v) { js("window.news && news(" + q(what) + "," + q(v) + ")"); }
  private void give(String id, Object v, String error) { js("window.got && got(" + q(id) + "," + q(v) + "," + q(error) + ")"); }

  private final class Bridge {
    @JavascriptInterface public void call(final String id, final String what, final String json) {
      work.execute(() -> {
        try {
          JSONObject o = new JSONObject(json);
          Object v = run(id, what, o);
          if (v != this) give(id, v, null);
        } catch (Exception e) {
          give(id, null, e.getMessage() == null ? "It did not work." : e.getMessage());
        }
      });
    }
    /** `this` = the answer comes later. */
    private Object run(final String id, String what, JSONObject o) throws Exception {
      final Link l = Link.of(MainActivity.this);
      switch (what) {
        case "state":
          return new JSONObject().put("joined", l.joined()).put("pc", l.pc()).put("locked", l.locked()).put("secure", getSystemService(KeyguardManager.class).isDeviceSecure())
              .put("notes", getSystemService(NotificationManager.class).areNotificationsEnabled()).put("awake", getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(getPackageName()));
        case "scan":
          waiting = id;
          runOnUiThread(() -> { if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) scan(); else requestPermissions(new String[] {Manifest.permission.CAMERA}, CAM_SCAN); });
          return this;
        case "join":
          l.join(o.getString("code"), name(), n -> tell("number", n));
          Watch.start(MainActivity.this);
          return true;
        case "leave":
          try { l.ask("POST", "/leave", "{}", 8000); } catch (Exception e) { /* it is off: the phone forgets it all the same */ }
          l.leave();
          Watch.stop(MainActivity.this);
          return true;
        case "ask": {
          if (!l.joined()) tell("gone", true);
          Link.Answer a = l.ask(o.getString("method"), o.getString("path"), o.has("body") ? o.getJSONObject("body").toString() : null, 45_000);
          if (a.status == 401) { Watch.stop(MainActivity.this); tell("gone", true); }
          if (a.status != 200) throw new Exception(a.error());
          return a.body;
        }
        case "seen":
          current = o.isNull("chat") ? null : o.getString("chat");
          seen = hasWindowFocus() ? current : null;
          return true;
        case "pick":
          runOnUiThread(() -> startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true), PICK));
          return true;
        case "photo":
          runOnUiThread(() -> { if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) photo(); else requestPermissions(new String[] {Manifest.permission.CAMERA}, CAM_PHOTO); });
          return true;
        case "listen":
          waiting = id;
          runOnUiThread(() -> { if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) listen(); else requestPermissions(new String[] {Manifest.permission.RECORD_AUDIO}, MIC); });
          return this;
        case "hold":
          runOnUiThread(() -> hold(o.optBoolean("on")));
          return true;
        case "quiet":
          runOnUiThread(() -> { quiet(); heard().delete(); });
          return true;
        case "voice": {
          FutureTask<Boolean> end = new FutureTask<>(MainActivity.this::quiet);
          runOnUiThread(end);
          File f = heard();
          try {
            if (!end.get()) throw new Exception("Nothing was heard.");
            try (InputStream in = new FileInputStream(f)) { return l.put("voice-" + stamp() + ".m4a", in, f.length(), true, (d, of) -> {}); }
          } finally { f.delete(); }
        }
        case "send": {
          // Those the user sees on the screen, by their number.
          JSONArray out = new JSONArray(), which = o.getJSONArray("which");
          for (int i = 0; i < which.length(); i++) {
            Uri u = chosen.get(which.getInt(i));
            Object[] about = Files.about(MainActivity.this, u);
            String name = Photo.AT.equals(u) ? "photo-" + stamp() + ".jpg" : (String) about[0];
            try (InputStream in = getContentResolver().openInputStream(u)) {
              if (in == null) throw new Exception("This file cannot be read: " + name);
              final long[] last = {0};
              out.put(l.put(name, in, (Long) about[1], o.optBoolean("chat"), (d, of) -> { if (SystemClock.elapsedRealtime() - last[0] > 200) { last[0] = SystemClock.elapsedRealtime(); tell("progress", of > 0 ? (int) (d * 100 / of) : -1); } }));
            }
          }
          Photo.file(MainActivity.this).delete();
          return out;
        }
        case "get": {
          String path = o.getString("path"), name = Files.nameOf(path);
          final long[] last = {0};
          Uri u = Files.fetch(MainActivity.this, path, (d, of) -> { if (SystemClock.elapsedRealtime() - last[0] > 200) { last[0] = SystemClock.elapsedRealtime(); tell("progress", of > 0 ? (int) (d * 100 / of) : -1); } });
          String how = o.optString("how");
          if (how.equals("open") || how.equals("share")) runOnUiThread(() -> { try { startActivity(how.equals("open") ? Files.view(u, name) : Files.share(u, name)); } catch (ActivityNotFoundException e) { tell("say", "No app of the phone opens this file. It is in Downloads/IDARA."); } });
          return true;
        }
        case "unlock":
          waiting = id;
          runOnUiThread(() -> { if (!unlock(o.optString("why"), LOCK)) give(id, true, null); });
          return this;
        case "locked":
          l.locked(o.getBoolean("on"));
          return true;
        case "notes":
          runOnUiThread(() -> {
            if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED && !o.optBoolean("settings")) requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, NOTES);
            else startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName()));
          });
          return true;
        case "awake":
          runOnUiThread(() -> { try { startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName()))); } catch (ActivityNotFoundException e) { startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)); } });
          return true;
        case "link": {
          Uri u = Uri.parse(o.getString("url"));
          if ("https".equals(u.getScheme()) || "http".equals(u.getScheme())) runOnUiThread(() -> { try { startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE)); } catch (ActivityNotFoundException e) { tell("say", "No browser."); } });
          return true;
        }
        default:
          throw new Exception("unknown");
      }
    }
  }
  private static String stamp() { return new java.text.SimpleDateFormat("yyyy-MM-dd-HHmmss", java.util.Locale.ROOT).format(new java.util.Date()); }
  private String name() {
    String n = Settings.Global.getString(getContentResolver(), Settings.Global.DEVICE_NAME);
    return n != null && !n.isEmpty() ? n : Build.MODEL;
  }
}
