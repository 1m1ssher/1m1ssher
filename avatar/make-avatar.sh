#!/usr/bin/env bash
# Builds avatar.png (static) and avatar.gif (animated) from avatar.svg.
# Chrome's virtual clock drives the SVG's SMIL animation, so frames are exact.
set -euo pipefail
cd "$(dirname "$0")"

CHROME="${CHROME:-/usr/bin/google-chrome}"
FRAMES="frames"
STEP_MS="${STEP_MS:-200}"     # frame interval
COUNT="${COUNT:-23}"          # 23 * 200ms = 4.6s = exactly one blink cycle
SIZE="${SIZE:-300}"
STATIC_SIZE="${STATIC_SIZE:-460}"

rm -rf "$FRAMES"; mkdir -p "$FRAMES"

echo "static frame..."
"$CHROME" --headless --disable-gpu --hide-scrollbars --window-size=460,460 \
  --virtual-time-budget=600 --screenshot=avatar.png "file://$PWD/avatar.svg" >/dev/null 2>&1
convert avatar.png -resize "${STATIC_SIZE}x${STATIC_SIZE}" -strip avatar.png

echo "rendering $COUNT animation frames..."
for i in $(seq 0 $((COUNT - 1))); do
  t=$(( i * STEP_MS + 200 ))
  "$CHROME" --headless --disable-gpu --hide-scrollbars --window-size=460,460 \
    --virtual-time-budget="$t" --screenshot="$FRAMES/f$(printf '%03d' "$i").png" \
    "file://$PWD/avatar.svg" >/dev/null 2>&1
done

echo "assembling gif..."
convert -delay $((STEP_MS / 10)) -loop 0 "$FRAMES"/*.png \
  -resize "${SIZE}x${SIZE}" -colors 128 -layers OptimizePlus avatar.gif

echo
ls -lh avatar.png avatar.gif | awk '{print "  " $9 "  " $5}'
identify avatar.gif | wc -l | awk '{print "  frames: " $1}'
