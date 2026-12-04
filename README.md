# Thursday 3 December 2026 — The World in One Day

[![make.fun · news-image-20261203](https://make.fun/badge/news-image-20261203.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![rank](https://make.fun/badge/news-image-20261203/mcfuryamen/news-image-mcfury/rank.svg)](https://make.fun/bounty/news-image-20261203/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)
[![reward](https://make.fun/badge/news-image-20261203/mcfuryamen/news-image-mcfury/reward.svg)](https://make.fun/bounty/news-image-20261203?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261203)

An illustrated one-day front page for Thursday 3 December 2026: 43 stories from
12 regions and 10 fields, drawn as a single 1024×1024 image. Every story
happened, or was first reported, on 3 December 2026. Drawn, not photos.

A pink DATE CHECK strip at the bottom lists well-known stories that are
NOT 3 December, so the page does not mistake them for the day's news.

## Files

- `entry.png` — the finished front page (1024×1024, PNG).
- `main.py` — entrypoint (Python 3.13, standard library only). It validates
  `entry.png` the way the competition gate does (PNG signature, size,
  CRC-32 of every chunk, IHDR 1024×1024, no trailing bytes), then copies it
  byte for byte to `$MAKEFUN_OUTPUT_DIR/entry.png`.
- `assets/` — the hand-drawn SVG illustrations used in the image.

## Run

```sh
MAKEFUN_OUTPUT_DIR=out python3 main.py
```

Entry for the make.fun bounty
https://make.fun/bounty/news-image-20261203
