#!/usr/bin/env bash
# Usage: scripts/render.sh reels/<reel-id>   (run from the project root) -> out/<reel-id>.mp4
set -euo pipefail
id=$(basename "$1"); mkdir -p out
B=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell 2>/dev/null | head -1 || true)
npx remotion render src/index.ts DynamicReel "out/$id.mp4" --codec=h264 --crf=18 --props="$1/reel-config.json" ${B:+--browser-executable="$B"}
ffprobe -v error -show_entries format=duration:stream=codec_type,width,height -of compact "out/$id.mp4"
ffmpeg -v error -y -i "out/$id.mp4" -vf "fps=1/3,scale=270:-1,tile=5x3" -frames:v 1 "out/$id-review.jpg"
