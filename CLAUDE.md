# Dunhollow: working notes

## Keep the Item Ledger up to date (standing request)

Whenever a change adds, removes or alters an item (its art, icon, stats, tooltip text, price, or how it is obtained), update the Item Ledger in the same piece of work, so it always matches the game.

- Ledger: https://claude.ai/artifact/R2ua1vYUmaHvyUMgRQtNAV (Artifact tool; from a new session, `read` it first, then publish to that `url`).
- Rebuild: `tools/ledger/build.sh`. It writes `tools/ledger/out/` (index.html, items.json, icons.png, r/s*.webp, st/<id>.webp for items that change with use). This folder is gitignored.
- Publish `out/index.html` with `root` set to `tools/ledger/out` and every file in `out/` passed in `files` (items.json, icons.png, sets.webp, shops.json, sshops.json, tip.css, st/*.webp, r/s0.webp … r/sN.webp). Items that change with use are listed in `STAGED` in `extract.js`.
- "How to get it" text: shops are found automatically. Quest rewards, crafting, drops and finds are written by hand in `tools/ledger/sources.py`. When an item is added, or the way you get one changes, update its line there. `build_src.py` prints any item that has only automatic sources, so new items get noticed.
- The page layout is `tools/ledger/page.html`.

## Skeletons and bones on the floor

- Only put bones or skeletons in rooms that have enemies (a mob list that isn't empty). Rooms without foes stay clear of them.
- Always use the game's existing collapsed-skeleton object, `{type:'bones', i, j, noblock:true}` (drawn by `paintBones`). Do not draw new skeleton or bone-pile art.

## World Map page (updates PAUSED by the user, to save tokens)

The user has paused the World Map updates. Do not rebuild or republish it after each change. Instead:

- Whenever a change alters a room (its layout, props, people, size, doors, or where it sits on the map) or adds or removes one, add the room ids to `tools/mapsite/PENDING.txt` (one per line, with a few words on what changed) and commit it with the change.
- When something important has piled up (new rooms or a new area, a room rebuilt, or the list has grown long), remind the user in one line that the World Map is out of date and offer to refresh it. Refresh only when they say so: `tools/mapsite/build.sh` with the ids from PENDING.txt, publish, then empty the file.

How to refresh it, when asked:

- Page: https://claude.ai/artifact/XdzFxKTNwRJKRPEwUEaa4S (Artifact tool; from a new session, `read` it first, then publish to that `url`).
- Rebuild: `tools/mapsite/build.sh id,id,...` for just the rooms you changed, or `tools/mapsite/build.sh` with no argument for everything (about 30-40 minutes; delete `out/t` first to redo every room). It writes `tools/mapsite/out/` (index.html, rooms.json, layer*.png, t/<id>.webp). This folder is gitignored.
- Each `t/<id>.webp` holds the room at midday and at midnight side by side; the page switches between them.
- Publish `out/index.html` with `root` set to `tools/mapsite/out`, passing in `files` only what changed: rooms.json and the layer*.png files whenever room sizes or positions change, plus the changed `t/<id>.webp` files. One publish takes at most 255 files.
- The page layout is `tools/mapsite/page.html`.
