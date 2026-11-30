#!/bin/bash
# Rebuilds the Dunhollow Item Ledger from index.html into tools/ledger/out/ (icons, renders, tooltips, sources).
# Then publish out/index.html with all of out/ as the artifact (see CLAUDE.md).
set -e; cd "$(dirname "$0")"; rm -rf out; mkdir -p out/r
node extract.js          # items, game tooltips, icon atlas, render sheets (each piece worn alone, 8 views x her/him)
node shops.js >/dev/null # talks to every NPC and records what each shop stocks
python3 sshops.py >/dev/null   # shop lists read straight from the code (merchants the crawl can't reach)
python3 build_src.py     # "How to get it": shops + sources.py + loot tables
cp page.html out/index.html
ls out/r | wc -l | xargs echo "render sheets:"
