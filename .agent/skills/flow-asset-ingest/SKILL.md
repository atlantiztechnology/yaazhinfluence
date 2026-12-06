---
name: flow-asset-ingest
description: Turns a file downloaded from Google Flow (or any generator) into optimized, verified website assets and records its status safely when several agents work at once. Use right after any image or video download, before wiring assets into the site, when the manifest status needs updating, or when asked to optimize, rename, compress or deduplicate generated assets.
---

# Flow Asset Ingest

All work is done by `tools/assets.mjs`. Do not hand-rename, hand-compress, or hand-edit `manifest.json`.

## Requirements
- Node 20+, `npm i -D sharp`
- `ffmpeg` and `ffprobe` on PATH for video (`winget install Gyan.FFmpeg`, then reopen the terminal)

## Commands
```
node tools/assets.mjs status
node tools/assets.mjs claim  --id=<id> --agent=<lane>
node tools/assets.mjs ingest --id=<id> --file="<path>" [--scrub] [--agent=<lane>]
node tools/assets.mjs release --id=<id>      # give up an asset without generating it
node tools/assets.mjs merge                  # integrator only
```

## What ingest does
- Rejects missing or tiny files, and ids that are not in the manifest.
- Rejects byte-identical duplicates of another asset (exit 4). Regenerate instead.
- Images: writes `public/images/<id>-640|1280|1920.webp` and a tiny blur placeholder. Warns if the source is under 1280 px.
- Videos: writes `public/videos/<id>.mp4` (H.264, no audio, faststart), `<id>.webm`, and `public/images/<id>-poster.jpg`. `--scrub` uses a keyframe every 2 frames so scroll-scrubbing is smooth. Warns if the MP4 is over 6 MB or the clip is over 12 s.
- Writes `creative-assets/.status/<id>.json`. Per-asset files mean parallel agents never overwrite each other.

## Rules
- Original downloads stay in `creative-assets/incoming/`. Add that folder to `.gitignore`.
- If ingest warns about size or resolution, tell the generating agent to regenerate; do not ship the asset.
- Use `<id>-poster.jpg` as the `poster` and as the `prefers-reduced-motion` fallback.
