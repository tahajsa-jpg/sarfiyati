#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ANDROID_DIR="$ROOT_DIR/android"
BUILD_DIR="$ANDROID_DIR/build"
SDK_DIR="${ANDROID_HOME:-/opt/android-sdk}"
BUILD_TOOLS="$SDK_DIR/build-tools/35.0.0"
PLATFORM_JAR="$SDK_DIR/platforms/android-35/android.jar"
KEYSTORE_DIR="${SARFIYATI_KEYSTORE_DIR:-$HOME/.sarfiyati-keystore}"
KEYSTORE_FILE="$KEYSTORE_DIR/sarfiyati-release.jks"
KEY_ALIAS="${SARFIYATI_KEY_ALIAS:-sarfiyati}"
KEY_PASS="${SARFIYATI_KEY_PASS:-changeit-local-dev}"

rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR/assets/www" "$BUILD_DIR/gen" "$BUILD_DIR/obj" "$BUILD_DIR/dex" "$BUILD_DIR/res_compiled" "$BUILD_DIR/out"

# 1. Copy latest web assets into APK bundle
cp "$ROOT_DIR/index.html" "$ROOT_DIR/app.js" "$ROOT_DIR/manifest.json" "$ROOT_DIR/version.json" "$ROOT_DIR/icon.svg" "$ROOT_DIR/icon-192.png" "$ROOT_DIR/icon-512.png" "$ROOT_DIR/icon-maskable-512.png" "$BUILD_DIR/assets/www/"

# 2. Generate crisp mipmap icons from icon-512.png & icon-maskable-512.png
python3 - "$ROOT_DIR" "$ANDROID_DIR/res" << 'PYEOF'
import os, sys
from PIL import Image, ImageDraw

root, res = sys.argv[1], sys.argv[2]
base_img = Image.open(os.path.join(root, "icon-512.png")).convert("RGBA")
mask_img = Image.open(os.path.join(root, "icon-maskable-512.png")).convert("RGBA")

densities = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}
fg_densities = {
    "mipmap-mdpi": 108,
    "mipmap-hdpi": 162,
    "mipmap-xhdpi": 216,
    "mipmap-xxhdpi": 324,
    "mipmap-xxxhdpi": 432,
}

for d, sz in densities.items():
    dpath = os.path.join(res, d)
    os.makedirs(dpath, exist_ok=True)
    sq = base_img.resize((sz, sz), Image.LANCZOS)
    sq.save(os.path.join(dpath, "ic_launcher.png"), "PNG", optimize=True)

    # Round icon
    rnd = mask_img.resize((sz, sz), Image.LANCZOS)
    mask = Image.new("L", (sz, sz), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, sz - 1, sz - 1), fill=255)
    out = Image.new("RGBA", (sz, sz), (0, 0, 0, 0))
    out.paste(rnd, (0, 0), mask)
    out.save(os.path.join(dpath, "ic_launcher_round.png"), "PNG", optimize=True)

    # Adaptive icon foreground (108dp canvas with maskable art centered)
    fsz = fg_densities[d]
    fg = mask_img.resize((fsz, fsz), Image.LANCZOS)
    fg.save(os.path.join(dpath, "ic_launcher_foreground.png"), "PNG", optimize=True)

print("Generated mipmap icons cleanly")
PYEOF

# 3. Compile Android resources with aapt2
"$BUILD_TOOLS/aapt2" compile --dir "$ANDROID_DIR/res" -o "$BUILD_DIR/res_compiled/resources.zip"

# 4. Link resources & package assets into unsigned APK
"$BUILD_TOOLS/aapt2" link \
  -I "$PLATFORM_JAR" \
  --manifest "$ANDROID_DIR/AndroidManifest.xml" \
  -A "$BUILD_DIR/assets" \
  --java "$BUILD_DIR/gen" \
  --min-sdk-version 24 \
  --target-sdk-version 35 \
  -o "$BUILD_DIR/out/unsigned.apk" \
  "$BUILD_DIR/res_compiled/resources.zip"

# 5. Compile Java sources (Java 11 bytecode for Android D8 compatibility)
javac --release 11 \
  -classpath "$PLATFORM_JAR" \
  -d "$BUILD_DIR/obj" \
  "$BUILD_DIR/gen/io/github/tahajsa/sarfiyati/R.java" \
  "$ANDROID_DIR/src/io/github/tahajsa/sarfiyati/VaultFileProvider.java" \
  "$ANDROID_DIR/src/io/github/tahajsa/sarfiyati/MainActivity.java"

# 6. Convert class files to DEX with d8
find "$BUILD_DIR/obj" -name "*.class" -print0 | xargs -0 "$BUILD_TOOLS/d8" \
  --min-api 24 \
  --lib "$PLATFORM_JAR" \
  --output "$BUILD_DIR/dex"

# 7. Inject classes.dex into APK
(cd "$BUILD_DIR/dex" && zip -q -u "$BUILD_DIR/out/unsigned.apk" classes.dex)

# 8. Zipalign APK (4-byte alignment)
"$BUILD_TOOLS/zipalign" -f -p 4 "$BUILD_DIR/out/unsigned.apk" "$BUILD_DIR/out/aligned.apk"

# 9. Create persistent signing keystore if not present (stored outside git repo)
mkdir -p "$KEYSTORE_DIR"
if [ ! -f "$KEYSTORE_FILE" ]; then
  keytool -genkeypair -v \
    -keystore "$KEYSTORE_FILE" \
    -storepass "$KEY_PASS" \
    -keypass "$KEY_PASS" \
    -alias "$KEY_ALIAS" \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000 \
    -dname "CN=Sarfiyati, OU=Personal, O=Sarfiyati, L=Baghdad, C=IQ"
fi

# 10. Sign APK with v1 + v2 + v3 schemes (Android 7 through Android 15+)
"$BUILD_TOOLS/apksigner" sign \
  --v1-signing-enabled true \
  --v2-signing-enabled true \
  --v3-signing-enabled true \
  --ks "$KEYSTORE_FILE" \
  --ks-key-alias "$KEY_ALIAS" \
  --ks-pass "pass:$KEY_PASS" \
  --key-pass "pass:$KEY_PASS" \
  --out "$BUILD_DIR/out/sarfiyati.apk" \
  "$BUILD_DIR/out/aligned.apk"

# 11. Verify APK signature
"$BUILD_TOOLS/apksigner" verify --verbose "$BUILD_DIR/out/sarfiyati.apk"
ls -lh "$BUILD_DIR/out/sarfiyati.apk"
