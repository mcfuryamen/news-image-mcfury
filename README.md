# The World in One Day — 3 December 2026 (v2-3d)

[![make.fun · news-image-20261203](https://make.fun/badge/news-image-20261203.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![rank](https://make.fun/badge/news-image-20261203/mcfuryamen/news-image-mcfury/rank.svg)](https://make.fun/bounty/news-image-20261203/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![reward](https://make.fun/badge/news-image-20261203/mcfuryamen/news-image-mcfury/reward.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)

One image summing up the world's news of Thursday 3 December 2026, drawn as
a newspaper front page: 46 stories across 10 regions, 21 sources, 19 fields.
The top three stories are illustrated (Kim leaves Beijing; the UN report on
Lebanon; drones strike Kyiv again), stories 4–13 form an illustrated grid,
stories 14–46 are listed in a ledger beside a pin map, and a DATE CHECK box
names the near-miss stories that are *not* 3 December (Buffett and Caine,
both 1 Dec; the Alaska quake, 29–30 Nov; the Mexico quake, 30 Nov; and
four more). All 13 scene illustrations are 3D-style vector SVGs in
`assets/` (clean geometric shapes, flat colours + gradients for depth),
rasterized at render time.

`main.ts` copies `entry.png` to `/output/entry.png` (or
`$MAKEFUN_OUTPUT_DIR`) and checks it against the gate limits (PNG, at most
1 MiB, at most 1024 by 1024 pixels).

v2-3d reworks the v2 entry (44 stories, 9 regions): all 13 scene
illustrations are redrawn as 3D-style vector SVGs; Michael Caine is moved
from the ledger to DATE CHECK (he died 1 Dec); three verified 3 December
stories are added (Mercosur summit opens in Montevideo; Nvidia chief faces
the Senate in public; Chris Martin charity show in Belém), taking the
total to 46 stories across 10 regions. v2 stays as the fallback.
