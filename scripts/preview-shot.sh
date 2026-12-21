#!/bin/sh
# scripts/preview-shot.sh <out.png> [place-id] [port]  — headless WebGL screenshot of public/preview.html
OUT=$1; PLACE=$2; PORT=${3:-4199}
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --force-prefers-reduced-motion --hide-scrollbars --window-size=1400,900 --virtual-time-budget=12000 --screenshot="$OUT" "http://localhost:$PORT/preview.html?place=$PLACE" >/dev/null 2>&1
