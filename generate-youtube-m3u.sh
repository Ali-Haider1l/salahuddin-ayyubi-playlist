#!/usr/bin/env bash
# Convert YouTube entries in an existing M3U into VLC-compatible direct media URLs.
# The generated URLs are temporary; rerun this script when they expire.
set -Eeuo pipefail

INPUT="${1:-playlist.m3u}"
OUTPUT="${2:-playlist-local.m3u}"

if ! command -v yt-dlp >/dev/null 2>&1; then
  echo "Error: yt-dlp is not installed. Install it first: python3 -m pip install -U yt-dlp" >&2
  exit 1
fi
if [[ ! -f "$INPUT" ]]; then
  echo "Error: input playlist not found: $INPUT" >&2
  exit 1
fi
if [[ "$INPUT" == "$OUTPUT" ]]; then
  echo "Error: output must differ from input; the source playlist is never overwritten." >&2
  exit 1
fi

OUT_DIR="$(dirname "$OUTPUT")"
mkdir -p "$OUT_DIR"
TMP="$(mktemp "${OUT_DIR%/}/.m3u-refresh.XXXXXX")"
trap 'rm -f "$TMP"' EXIT

converted=0
while IFS= read -r line || [[ -n "$line" ]]; do
  # Remove Windows CRLF without changing other playlist lines.
  line="${line%$'\r'}"

  if [[ "$line" =~ ^https?://(www\.)?(youtube\.com/watch\?|youtu\.be/) ]]; then
    echo "Resolving YouTube entry $((converted + 1))..." >&2
    media_url="$(yt-dlp --no-warnings --no-playlist --format 'best[protocol^=https]/best' --get-url "$line" 2>/dev/null | head -n 1 || true)"
    if [[ -z "$media_url" ]]; then
      echo "Error: yt-dlp could not resolve: $line" >&2
      echo "No output playlist was written. Check access/cookies and try again." >&2
      exit 1
    fi
    printf '%s\n' "$media_url" >> "$TMP"
    converted=$((converted + 1))
  else
    printf '%s\n' "$line" >> "$TMP"
  fi
done < "$INPUT"

if (( converted == 0 )); then
  echo "No YouTube watch URLs were found in $INPUT; nothing changed." >&2
  exit 1
fi

mv "$TMP" "$OUTPUT"
trap - EXIT
echo "Done: converted $converted YouTube entries."
echo "Created: $OUTPUT"
echo "Note: YouTube media URLs expire. Rerun this script to refresh them."
