#!/usr/bin/env bash
# Backup ThemeTrack: .db + data/uploads to data/backup/<YYYYMMDD>/
set -euo pipefail

DATE=$(date +%Y%m%d)
BASE_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DATA_DIR="$BASE_DIR/data"
BACKUP_DIR="$DATA_DIR/backup/$DATE"

mkdir -p "$BACKUP_DIR"

if [ -f "$DATA_DIR/themetrack.db" ]; then
  # 使用 sqlite3 .backup 命令获得一致性备份；若不可用退回 cp
  if command -v sqlite3 >/dev/null 2>&1; then
    sqlite3 "$DATA_DIR/themetrack.db" ".backup '$BACKUP_DIR/themetrack.db'"
  else
    cp "$DATA_DIR/themetrack.db" "$BACKUP_DIR/themetrack.db"
  fi
  echo "✓ DB backup to $BACKUP_DIR/themetrack.db"
else
  echo "⚠ themetrack.db not found; skip"
fi

if [ -d "$DATA_DIR/uploads" ]; then
  tar -czf "$BACKUP_DIR/uploads.tar.gz" -C "$DATA_DIR" uploads
  echo "✓ uploads backup to $BACKUP_DIR/uploads.tar.gz"
fi

echo "Backup complete: $BACKUP_DIR"
