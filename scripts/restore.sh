#!/usr/bin/env bash
# Restore from backup: restore.sh <backup-dir-or-file>
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "usage: $0 <backup-dir-or-db-file>"
  exit 1
fi

SRC="$1"
BASE_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DATA_DIR="$BASE_DIR/data"

mkdir -p "$DATA_DIR/uploads"

if [ -d "$SRC" ]; then
  if [ -f "$SRC/themetrack.db" ]; then
    cp "$SRC/themetrack.db" "$DATA_DIR/themetrack.db"
    echo "✓ restored DB from $SRC/themetrack.db"
  fi
  if [ -f "$SRC/uploads.tar.gz" ]; then
    rm -rf "$DATA_DIR/uploads"
    tar -xzf "$SRC/uploads.tar.gz" -C "$DATA_DIR"
    echo "✓ restored uploads from $SRC/uploads.tar.gz"
  fi
elif [ -f "$SRC" ]; then
  cp "$SRC" "$DATA_DIR/themetrack.db"
  echo "✓ restored DB from $SRC"
else
  echo "⚠ $SRC not found"
  exit 1
fi

echo "Restore complete. Run 'pnpm prisma migrate deploy' to verify schema."
