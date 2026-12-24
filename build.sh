#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FRONTEND_DIR="$ROOT_DIR/frontend"
DIST_DIR="$FRONTEND_DIR/dist"
BUILD_DIR="$ROOT_DIR/build"
ZIP_PATH="$BUILD_DIR/dist.zip"

echo "==> MJ Fabrication — Build & Package for Hostinger"

if [ ! -d "$FRONTEND_DIR" ]; then
  echo "Error: frontend directory not found at $FRONTEND_DIR" >&2
  exit 1
fi

echo "==> Running npm run build in frontend/"
(cd "$FRONTEND_DIR" && npm run build)

if [ ! -d "$DIST_DIR" ]; then
  echo "Error: dist folder was not created at $DIST_DIR" >&2
  exit 1
fi

# Guarantee hidden SEO / server files are present inside dist/
if [ -f "$FRONTEND_DIR/public/.htaccess" ] && [ ! -f "$DIST_DIR/.htaccess" ]; then
  cp "$FRONTEND_DIR/public/.htaccess" "$DIST_DIR/.htaccess"
fi
if [ -d "$FRONTEND_DIR/public/.well-known" ] && [ ! -d "$DIST_DIR/.well-known" ]; then
  cp -R "$FRONTEND_DIR/public/.well-known" "$DIST_DIR/.well-known"
fi

# Clear old builds so only the fresh dist.zip remains
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR"

echo "==> Creating build/dist.zip (including .htaccess and .well-known/)..."
if command -v zip >/dev/null 2>&1; then
  (
    cd "$DIST_DIR"
    zip -r -q "$ZIP_PATH" . \
      -x "api/config.php" \
      -x "api/*.sql"
  )
else
  python3 - "$DIST_DIR" "$ZIP_PATH" <<'PY'
import os, sys, zipfile
dist_dir, zip_path = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
    for root, dirs, files in os.walk(dist_dir):
        for name in files:
            full = os.path.join(root, name)
            rel = os.path.relpath(full, dist_dir).replace(os.sep, "/")
            if rel == "api/config.php" or (rel.startswith("api/") and rel.endswith(".sql")):
                continue
            zf.write(full, rel)
PY
fi

ZIP_SIZE="$(du -h "$ZIP_PATH" | cut -f1)"
echo ""
echo "==> Done!"
echo "    Zip file : $ZIP_PATH ($ZIP_SIZE)"
echo "    Excluded : api/config.php & api/*.sql"
echo ""
echo "==> Verifying hidden files inside dist.zip:"
python3 - "$ZIP_PATH" <<'PY'
import sys, zipfile
with zipfile.ZipFile(sys.argv[1]) as zf:
    names = set(zf.namelist())
    for required in [".htaccess", ".well-known/mcp/server-card.json", "llms.txt", "index.md", "sitemap.xml", "robots.txt"]:
        status = "OK" if required in names else "MISSING"
        print(f"    [{status}] {required}")
PY

echo ""
echo "==> Upload & extract dist.zip directly inside Hostinger public_html/"
echo "    Keep safe: public_html/uploads/ (and keep config.php in ../private/config.php or public_html/api/config.php)"

# Open the build folder automatically when a desktop environment is available
if command -v xdg-open >/dev/null 2>&1 && [ -n "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ]; then
  xdg-open "$BUILD_DIR" >/dev/null 2>&1 &
elif command -v open >/dev/null 2>&1; then
  open "$BUILD_DIR" >/dev/null 2>&1 &
elif command -v explorer.exe >/dev/null 2>&1; then
  explorer.exe "$(wslpath -w "$BUILD_DIR" 2>/dev/null || echo "$BUILD_DIR")" >/dev/null 2>&1 &
fi
