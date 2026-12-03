#!/usr/bin/env bash
# Upload dist/ to an S3 bucket configured for static website hosting.
#
#   npm run build
#   scripts/deploy-s3.sh <bucket> [key-prefix]
#
# Hashed files in assets/ are cached for a year; index.html and favicon.svg are revalidated
# on every visit so a new deploy shows up immediately. Requires the AWS CLI with credentials
# that can write to the bucket. Files no longer in dist/ are removed from the target prefix.
set -euo pipefail

bucket="${1:?usage: scripts/deploy-s3.sh <bucket> [key-prefix]}"
prefix="${2:-}"
target="s3://${bucket}${prefix:+/${prefix%/}}"
dist="$(cd "$(dirname "$0")/.." && pwd)/dist"

[[ -f "$dist/index.html" ]] || { echo "dist/ not found. Run npm run build first." >&2; exit 1; }

aws s3 sync "$dist/assets" "$target/assets" \
  --delete \
  --cache-control "public, max-age=31536000, immutable"

aws s3 sync "$dist" "$target" \
  --delete \
  --exclude "assets/*" \
  --cache-control "no-cache"

echo "Deployed to $target"
