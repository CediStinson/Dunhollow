#!/bin/bash
# Rebuilds the world-map page into tools/mapsite/out/: the layer maps, room outlines (rooms.json) and a
# midday|midnight picture of every room (t/<id>.webp). Then publish out/index.html as the map artifact (see CLAUDE.md).
#   build.sh            all rooms (about 30-40 min; rooms already in out/t are kept, delete out/t to redo them)
#   build.sh id,id,...  only those rooms (plus layers and rooms.json)
set -e; cd "$(dirname "$0")"; mkdir -p out/t
node layers.js
if [ -n "$1" ]; then rm -f $(echo "$1" | tr ',' '\n' | sed 's|^|out/t/|; s|$|.webp|'); node rooms.js "$1" 0 1
else for k in 0 1 2; do node rooms.js - $k 3 & done; wait; fi
cp page.html out/index.html
ls out/t | wc -l | xargs echo "room pictures:"
