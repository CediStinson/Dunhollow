# Dunhollow: working notes

## Keep the Item Ledger up to date (standing request)

Whenever a change adds, removes or alters an item (its art, icon, stats, tooltip text, price, or how it is obtained), update the Item Ledger in the same piece of work, so it always matches the game.

- Ledger: https://claude.ai/artifact/R2ua1vYUmaHvyUMgRQtNAV (Artifact tool; from a new session, `read` it first, then publish to that `url`).
- Rebuild: `tools/ledger/build.sh`. It writes `tools/ledger/out/` (index.html, items.json, icons.png, r/s*.webp). This folder is gitignored.
- Publish `out/index.html` with `root` set to `tools/ledger/out` and every file in `out/` passed in `files` (items.json, icons.png, r/s0.webp … r/sN.webp).
- "How to get it" text: shops are found automatically. Quest rewards, crafting, drops and finds are written by hand in `tools/ledger/sources.py`. When an item is added, or the way you get one changes, update its line there. `build_src.py` prints any item that has only automatic sources, so new items get noticed.
- The page layout is `tools/ledger/page.html`.

## Skeletons and bones on the floor

- Only put bones or skeletons in rooms that have enemies (a mob list that isn't empty). Rooms without foes stay clear of them.
- Always use the game's existing collapsed-skeleton object, `{type:'bones', i, j, noblock:true}` (drawn by `paintBones`). Do not draw new skeleton or bone-pile art.
