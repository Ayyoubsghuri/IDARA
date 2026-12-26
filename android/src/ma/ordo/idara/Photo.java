package ma.ordo.idara;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** One place where the camera app writes the photo that will be sent. Nothing else is reachable here. */
public final class Photo extends ContentProvider {
  static final Uri AT = Uri.parse("content://ma.ordo.idara.photo/photo.jpg");
  static File file(Context c) { return new File(c.getCacheDir(), "photo.jpg"); }

  @Override public boolean onCreate() { return true; }
  @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException {
    if (!AT.equals(u)) throw new FileNotFoundException();
    return ParcelFileDescriptor.open(file(getContext()), ParcelFileDescriptor.parseMode(mode));
  }
  @Override public String getType(Uri u) { return "image/jpeg"; }
  @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
    MatrixCursor c = new MatrixCursor(new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
    c.addRow(new Object[] {"photo.jpg", file(getContext()).length()});
    return c;
  }
  @Override public Uri insert(Uri u, ContentValues v) { return null; }
  @Override public int delete(Uri u, String s, String[] a) { return 0; }
  @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
