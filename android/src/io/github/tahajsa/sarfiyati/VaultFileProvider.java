package io.github.tahajsa.sarfiyati;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.util.Locale;

public class VaultFileProvider extends ContentProvider {
    public static final String AUTHORITY = "io.github.tahajsa.sarfiyati.vaultprovider";

    @Override
    public boolean onCreate() {
        return true;
    }

    private File resolveSharedFile(Uri uri) throws FileNotFoundException {
        if (getContext() == null || uri == null) throw new FileNotFoundException("Invalid context");
        String seg = uri.getLastPathSegment();
        if (seg == null || seg.trim().isEmpty() || seg.contains("..") || seg.contains("/") || seg.contains("\\")) {
            throw new FileNotFoundException("Invalid path");
        }
        File sharedDir = new File(getContext().getCacheDir(), "shared");
        File target = new File(sharedDir, seg);
        try {
            String dirCanon = sharedDir.getCanonicalPath();
            String targetCanon = target.getCanonicalPath();
            if (!targetCanon.startsWith(dirCanon + File.separator)) {
                throw new FileNotFoundException("Forbidden path");
            }
        } catch (IOException e) {
            throw new FileNotFoundException("Path resolution error");
        }
        if (!target.exists() || !target.isFile()) {
            throw new FileNotFoundException("Missing file");
        }
        return target;
    }

    @Override
    public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        File file = resolveSharedFile(uri);
        return ParcelFileDescriptor.open(file, ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public Cursor query(Uri uri, String[] projection, String selection, String[] selectionArgs, String sortOrder) {
        try {
            File file = resolveSharedFile(uri);
            String[] cols = (projection != null && projection.length > 0)
                    ? projection
                    : new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
            MatrixCursor cursor = new MatrixCursor(cols, 1);
            Object[] row = new Object[cols.length];
            for (int i = 0; i < cols.length; i++) {
                if (OpenableColumns.DISPLAY_NAME.equals(cols[i])) {
                    row[i] = file.getName();
                } else if (OpenableColumns.SIZE.equals(cols[i])) {
                    row[i] = file.length();
                } else {
                    row[i] = null;
                }
            }
            cursor.addRow(row);
            return cursor;
        } catch (FileNotFoundException e) {
            return new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE}, 0);
        }
    }

    @Override
    public String getType(Uri uri) {
        String name = uri != null && uri.getLastPathSegment() != null
                ? uri.getLastPathSegment().toLowerCase(Locale.ROOT)
                : "";
        if (name.endsWith(".pdf")) return "application/pdf";
        if (name.endsWith(".json") || name.endsWith(".sarfiyati")) return "application/json";
        if (name.endsWith(".xls")) return "application/vnd.ms-excel";
        if (name.endsWith(".doc")) return "application/msword";
        if (name.endsWith(".csv")) return "text/csv";
        if (name.endsWith(".html")) return "text/html";
        if (name.endsWith(".png")) return "image/png";
        return "application/octet-stream";
    }

    @Override
    public Uri insert(Uri uri, ContentValues values) {
        return null;
    }

    @Override
    public int delete(Uri uri, String selection, String[] selectionArgs) {
        return 0;
    }

    @Override
    public int update(Uri uri, ContentValues values, String selection, String[] selectionArgs) {
        return 0;
    }
}
