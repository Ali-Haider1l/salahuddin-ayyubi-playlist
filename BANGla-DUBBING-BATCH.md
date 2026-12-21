# Bangla dubbing batch output

This folder documents a **local batch finishing step** for videos you own or are authorized to adapt. It does not download or unlock third-party streams, and it does not manufacture translations or voices.

## Input folder layout

Put your authorized source videos in `media/` and the completed Bangladeshi Bangla dialogue mixes in `audio/`:

```
media/episode-01.mp4 ... episode-30.mp4
audio/episode-01-bn.wav ... episode-30-bn.wav
```

Each WAV should already contain the finished Bangla dialogue mix, synchronized to its episode. If preserving music/effects, prepare that mix with the music/effects retained or supplied separately under a license that permits use.

## Run

Requires FFmpeg:

```bash
bash scripts/mux-bangla-batch.sh .
```

The script creates `output/episode-01-bangla.mp4` etc. and `output/playlist-bangla.m3u`. Missing episode pairs are skipped rather than producing broken entries.

## Important limitation

The existing repository playlist contains player-page URLs, not video files. A browser-playable page is not itself an editable media file. This workflow deliberately does not extract protected streams or bypass access controls. You need authorized local source files and separately prepared Bangla audio mixes before this finishing step can produce dubbed MP4s.
