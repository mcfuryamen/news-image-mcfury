# The World in One Day — 3 December 2026 (v4)

[![make.fun · news-image-20261203](https://make.fun/badge/news-image-20261203.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![rank](https://make.fun/badge/news-image-20261203/mcfuryamen/news-image-mcfury/rank.svg)](https://make.fun/bounty/news-image-20261203/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![reward](https://make.fun/badge/news-image-20261203/mcfuryamen/news-image-mcfury/reward.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)

One image summing up the world's news of Thursday 3 December 2026, drawn as
a newspaper front page: 43 stories across 10 regions, 24 sources, 18 fields.
A THURSDAY IN NUMBERS strip (24 killed in Ukraine, 224 feared dead off
Mauritania, 2.05°C November, 20:14 UTC Clipper, 355 Sri Lanka flood dead,
3,915 Nepal missing declared dead) sits under the masthead; the top three
stories are illustrated (Kyiv struck again; Kim leaves Beijing; November
tops 2°C), stories 4–13 form an illustrated grid with a number badge on
every card, stories 14–43 are listed in a ledger beside a pin map, and a
DATE CHECK box names the near-miss stories that are *not* 3 December
(Buffett and Caine, both 1 Dec; Estonia's crossings shut, 30 Nov–1 Dec;
the Alaska quake, 29–30 Nov; the Mexico quake, 30 Nov; and seven more).
All 13 scene illustrations are 3D-style vector SVGs in `assets/` (clean
geometric shapes, flat colours + gradients for depth), rasterized at
render time.

`main.ts` copies `entry.png` to `/output/entry.png` (or
`$MAKEFUN_OUTPUT_DIR`) and checks it against the gate limits (PNG, at most
1 MiB, at most 1024 by 1024 pixels).

v4 is the challenger to the submitted v3: it promotes the two consequential
disaster stories v3 missed entirely (Sri Lanka floods, 355 dead; Mackay
M5.3 quake, 12:21, 5 km deep), upgrades Nvidia to the verified 3 Dec
Senate hearing (Huang admits some chips reached China; Warren accuses him
of lying — never "12 hours", which was the closed House session of 1 Dec),
trims the ledger 33 → 30 rows, and grows DATE CHECK 9 → 12 items — every
new fact verified 3–4 December before rendering. v3 stays as the fallback.
