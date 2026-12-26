package ma.ordo.idara;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.webkit.MimeTypeMap;
import java.io.IOException;
import java.io.OutputStream;

/** Files that come and go: saved in Downloads/IDARA, where every app of the phone finds them. */
final class Files {
  static String type(String name) {
    int i = name.lastIndexOf('.');
    String t = i < 0 ? null : MimeTypeMap.getSingleton().getMimeTypeFromExtension(name.substring(i + 1).toLowerCase(java.util.Locale.ROOT));
    return t == null ? "application/octet-stream" : t;
  }
  static String nameOf(String path) { return path.substring(path.lastIndexOf('/') + 1); }

  static Uri fetch(Context c, String path, Link.Progress p) throws IOException {
    ContentResolver r = c.getContentResolver();
    ContentValues v = new ContentValues();
    String name = nameOf(path);
    v.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
    v.put(MediaStore.MediaColumns.MIME_TYPE, type(name));
    v.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/IDARA");
    v.put(MediaStore.MediaColumns.IS_PENDING, 1);
    Uri u = r.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
    if (u == null) throw new IOException("The phone did not let the file be saved.");
    try (OutputStream o = r.openOutputStream(u)) {
      Link.of(c).get(path, o, p);
    } catch (IOException | RuntimeException e) {
      r.delete(u, null, null);
      throw e;
    }
    v.clear();
    v.put(MediaStore.MediaColumns.IS_PENDING, 0);
    r.update(u, v, null, null);
    return u;
  }
  static Intent view(Uri u, String name) {
    return Intent.createChooser(new Intent(Intent.ACTION_VIEW).setDataAndType(u, type(name)).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION), null).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
  }
  static Intent share(Uri u, String name) {
    Intent i = new Intent(Intent.ACTION_SEND).setType(type(name)).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
    i.setClipData(android.content.ClipData.newRawUri(null, u));
    return Intent.createChooser(i, null);
  }
  /** Another app gives a file by an address of its own provider: never a path, and never a file of this app. */
  static boolean fair(Context c, Uri u) {
    return u != null && ContentResolver.SCHEME_CONTENT.equals(u.getScheme()) && u.getAuthority() != null && !u.getAuthority().contains(c.getPackageName());
  }
  static Object[] about(Context c, Uri u) {
    String name = null;
    long size = -1;
    try (Cursor q = c.getContentResolver().query(u, new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE}, null, null, null)) {
      if (q != null && q.moveToFirst()) {
        name = q.getString(0);
        if (!q.isNull(1)) size = q.getLong(1);
      }
    } catch (RuntimeException e) {
      /* without a name */
    }
    if (name == null || name.isEmpty()) {
      String e = MimeTypeMap.getSingleton().getExtensionFromMimeType(c.getContentResolver().getType(u));
      name = "phone-" + System.currentTimeMillis() + (e == null ? "" : "." + e);
    }
    return new Object[] {name, size};
  }
}
