# Self-test results — The Keeper's Last Light

Run 2026-12-07 ~00:48–00:50 CST, headless Chromium over CDP
(`node selftest.mjs` against `node serve.ts --port 8080`).

## Result: SELFTEST PASS (all 25 checks, 0 failures, 0 console errors)

### Staged screenshots (real renders of the game's own code)
- `1-cover.jpg` — 67.1 KiB, cottage, Bram dialogue, Oil Can (full) + Matches in pockets
- `2-talk.jpg` — 66.4 KiB, Bram's memory line ("You found your father's key…")
- `3-lantern.jpg` — 53.8 KiB, lantern room, dark lamp, Oil Can + Matches
- `4-win.jpg` — 58.1 KiB, lamp lit, beam sweeping, win card, Matches only
- All ≤ 256 KiB, 1280×720 (long side ≤ 1280, short side ≥ 480).

### Full playthrough with real mouse clicks
Intro → click to begin → Bram's first talk (key/oil/chart hint) → coat gives
brass key → desk gives matches → drum gives oil can → drum fills can →
key on drum refuses cleanly → key unlocks lantern-room door (key consumed,
scene changes) → matches on dry lamp refuses → can oils lamp (can consumed)
→ matches light lamp → win state with Bram's closing line. No console errors
or exceptions.

## Packaging check
- `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` → dossier.json written (394 KB).
- `makefun check --kit <kit> --repo .` → 4 passed (competition_open,
  snapshot, license_osi, entrypoint), 1 failed: transcripts_present (expected —
  the parent bundles transcripts at submit time), 15 skipped, 5 at-submission
  items (repo public ✓, commit pushed ✓, repo created after opening ✓, own
  work ✓; repo_owner needs either the GitHub-linked account or a claim file —
  parent to decide at submit). Note from check: local kit is level 138,
  site is at level 145 — re-download the kit before bundling/submitting.
