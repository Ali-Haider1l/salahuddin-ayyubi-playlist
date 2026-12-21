#!/usr/bin/env bash
set -euo pipefail

# Batch mux already-prepared Bangla dialogue mixes into user-owned/authorized videos.
# Input layout:
#   media/episode-01.mp4 ... media/episode-30.mp4
#   audio/episode-01-bn.wav ... audio/episode-30-bn.wav
# Output:
#   output/episode-01-bangla.mp4 ... output/playlist-bangla.m3u

ROOT="${1:-.}"
VIDEO_DIR="$ROOT/media"
AUDIO_DIR="$ROOT/audio"
OUT_DIR="$ROOT/output"
mkdir -p "$OUT_DIR"

command -v ffmpeg >/dev/null 2>&1 || { echo "ffmpeg is required"; exit 1; }

printf '#EXTM3U\n' > "$OUT_DIR/playlist-bangla.m3u"
count=0

for n in $(seq -w 1 30); do
  video="$VIDEO_DIR/episode-$n.mp4"
  audio="$AUDIO_DIR/episode-$n-bn.wav"
  output="$OUT_DIR/episode-$n-bangla.mp4"

  if [[ ! -f "$video" || ! -f "$audio" ]]; then
    echo "SKIP Episode $n: missing $video or $audio"
    continue
  fi

  # Replace the source audio with the prepared Bangla mix.
  ffmpeg -hide_banner -loglevel error -y \
    -i "$video" -i "$audio" \
    -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k \
    -shortest -movflags +faststart "$output"

  printf '#EXTINF:-1 group-title="Salahuddin Ayyubi Bangla",Salahuddin Ayyubi - Episode %s (Bangla)\n' "$n" >> "$OUT_DIR/playlist-bangla.m3u"
  printf '%s\n' "$(basename "$output")" >> "$OUT_DIR/playlist-bangla.m3u"
  count=$((count + 1))
  echo "DONE Episode $n"
done

echo "Finished: $count episode(s) muxed."
echo "Playlist: $OUT_DIR/playlist-bangla.m3u"
