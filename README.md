# The World in One Day — 3 December 2026 (v5)

[![make.fun · news-image-20261203](https://make.fun/badge/news-image-20261203.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![rank](https://make.fun/badge/news-image-20261203/mcfuryamen/news-image-mcfury/rank.svg)](https://make.fun/bounty/news-image-20261203/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![reward](https://make.fun/badge/news-image-20261203/mcfuryamen/news-image-mcfury/reward.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)

## Entry

One image summing up the world's news of Thursday 3 December 2026, drawn as
a newspaper front page: 43 stories across 10 regions, 26 sources, 19 fields.
A THURSDAY IN NUMBERS strip (24 killed in Ukraine, 181,000 jobless claims —
the lowest since 1969, 2.05°C November, 20:14 UTC Clipper, 355 Sri Lanka
flood dead, 3,915 Nepal missing declared dead) sits under the masthead; the
top three stories are illustrated (a Kyiv mall hit, four killed; Kim leaves
Beijing; November tops 2°C), stories 4–13 form an illustrated grid with a
number badge on every card, stories 14–43 are listed in a ledger beside a
pin map, and a DATE CHECK strip names the near-miss stories that are *not*
3 December — including three this version corrects about itself (the
Mauritania boat toll, reported 1 Dec; the Epstein bill, passed by the
Senate 2 Dec; the India lower-house vote, 1 Dec). All 14 scene
illustrations are 3D-style vector SVGs in `assets/` (clean geometric
shapes, flat colours + gradients for depth), rasterized at render time.

`main.ts` validates `entry.png` (PNG signature, 1,000 B–1 MiB, CRC-32 of
every chunk, IHDR first at 1024 by 1024, nothing after IEND) and copies it
to `/output/entry.png` (or `$MAKEFUN_OUTPUT_DIR`).

v5 is the challenger to the submitted v4-rev: it swaps out the three
stories v4-rev carried with the wrong date (Mauritania, Epstein, the
India lower-house vote) for three verified 3 December stories (US jobless
claims at 181,000; Trump signing the BAAJA permitting law; the Rajya
Sabha passing the bills 177–65), upgrades the Europa Clipper flyby from
scheduled to completed, sharpens the Kyiv headline to the four killed in
the mall, and gives Sri Lanka a flood illustration of its own (palms,
a half-submerged house, a rescue boat) instead of reusing Gaza's tents.
The layout, the story count (43) and every other verified fact stay
exactly as v4-rev had them.
