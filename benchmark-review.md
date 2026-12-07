# Benchmark review — The Keeper's Last Light

Compared 2026-12-07 (before submission) against our own prior best-X-game
entries' screenshots, judged as the AI judge would: first glance, highlights
visible, UI clean.

## What I compared against
- `best-space-exploration-game-20261204-1200/screenshots/1-explore.jpg` —
  dense HUD + discovery log + planets; very information-rich, but dark and
  busy, ship small. (That entry scored round 2 ranked 5032/11434 — weak bar.)
- `best-cooking-game-20261125-0137/screenshots/1-play.jpg` — the strongest
  prior at first glance: bright, dense, every station labelled, warm palette,
  immediately reads as a playable game.
- `best-arcade-game-20261201-2000/screenshots/2-play.jpg` — sparse and dark,
  mostly empty space; charming player lantern but little to look at.

## Gaps found in the first screenshots (and what I changed)
1. **Oil drum hidden behind the fireplace** — the "LAMP OIL" drum was
   half-covered by the fireplace, so a core puzzle object was unreadable.
   Fixed: drum moved left (790–880), can hung on a hook to its left, hotspot
   rect widened to match.
2. **Empty brown wall across the top of the cottage** — the first cover was
   mostly blank planks above the furniture, dull next to the cooking entry's
   dense frame. Fixed: hanging oil lamp with warm glow (centre-top focal
   point), a shelf with jars above the desk, a framed portrait of the old
   keeper.
3. **Mara blocked the lamp in the lantern room** — she stood dead-centre in
   front of the Fresnel lens, hiding the game's focal object. Fixed: lamp
   hotspot walk-to moved to x=470; staged shots put her beside the lamp.
4. **Wrong-context dialogue in staged shots** — cover/talk shots showed
   Bram's "up the stairs already" line while still downstairs. Fixed: staged
   flags corrected (cover = opening hint line; talk = "You found your
   father's key…" memory line).
5. **Win card covered the lit lamp** — the victory card hid the beam and the
   lamp, the thing the player worked for. Fixed: card shrunk and moved to the
   left; lamp, beam, Mara and the ship's answering light stay visible.
6. **Bram's beard read as a bib** — redrawn fuller; he now reads by
   silhouette (cap + white beard + broad coat).
7. **Lantern-room sea read as window blinds** — sea lines reduced and
   softened, moon-path shimmer added; the headland blob redrawn as Gull Point
   with its watch-tower light, plus the Evening Star at sea.

## Second comparison (after fixes)
- Cover vs cooking: cooking is still brighter/denser at first glance, but the
  cover now has a clear focal triangle (hanging lamp → chart → fireplace/Bram),
  a visible character, three marked hotspots, a dialogue line and two inventory
  objects — criterion 1 is fully visible in one frame, which the cooking shot
  does not need to do. Mood is darker by design (storm, dusk).
- Cover vs space/arcade: clearly above both — warmer, more story in one
  frame, cleaner UI, no dead space in the lower half.
- Lantern shot vs priors: the unlit lens is a strong single focal object with
  the character beside it; the win shot shows the payoff (beam + card).
- Verdict: at or above mid-field look for this bounty. Remaining known
  weakness: the cottage's upper corners are still plain planks, and Bram's
  face is a flat stylised oval — acceptable at screenshot scale, not worth
  another rebuild pass before the 16:00 CST round-2 cutoff.
