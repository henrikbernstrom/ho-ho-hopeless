#!/usr/bin/env bash
# Renders scripts/og/og-image.html to public/og-image.jpg (1200×630) with headless Chrome.
# Re-run after changing the preview design. Requires macOS (sips) and Google Chrome (path overridable via CHROME).
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
chrome="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

"$chrome" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --window-size=1200,630 --default-background-color=00000000 \
  --screenshot="$tmp/og-image.png" "file://$root/scripts/og/og-image.html" 2>/dev/null

# JPEG keeps it well under the ~300 KB some apps (e.g. WhatsApp) accept for previews.
sips -s format jpeg -s formatOptions 82 "$tmp/og-image.png" --out "$root/public/og-image.jpg" >/dev/null
echo "Wrote public/og-image.jpg ($(wc -c < "$root/public/og-image.jpg" | tr -d ' ') bytes)"
