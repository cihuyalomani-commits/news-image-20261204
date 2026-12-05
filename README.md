# The World Today — 4 December 2026

[![make.fun · news-image-20261204](https://make.fun/badge/news-image-20261204.svg)](https://make.fun/bounty/news-image-20261204?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)
[![rank](https://make.fun/badge/news-image-20261204/cihuyalomani-commits/news-image-20261204/rank.svg)](https://make.fun/bounty/news-image-20261204/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)
[![reward](https://make.fun/badge/news-image-20261204/cihuyalomani-commits/news-image-20261204/reward.svg)](https://make.fun/bounty/news-image-20261204?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)

A one-image newspaper front page summing up the world's news of Friday
4 December 2026. Entry for the make.fun bounty
["Sum up 4 December's world news in one image"](https://make.fun/bounty/news-image-20261204)
($100, 50 places paid).

## How it works

`main.ts` (Node 22, standard library only) draws the front page from scratch —
a hand-written 5x7 bitmap font, flat vector scenes for each story, and a
hand-written PNG encoder — and writes it to `/output/entry.png`
(or `$MAKEFUN_OUTPUT_DIR` when set). Deterministic: every run produces the
same bytes.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Output: a 1024x1024 PNG, about 20 KB, well under the 1 MiB cap.

## The six stories

1. **Russia (lead)** — Blast kills 5 at Russia's nuclear arms centre in Sarov;
   gunpowder charge self-detonated, no radiation leaked. (Reuters; AP; WSJ)
2. **Saudi Arabia** — Strike kills Syria's navy chief at a Saudi base; Houthis
   claim airport and oil pipeline strikes. (AP; Reuters)
3. **Washington** — Bolton jailed 6 months over classified notes; $2.25M fine.
   (CNN; WSJ; AP)
4. **Lebanon** — Hezbollah blocks Beirut roads in a weapons-case protest.
   (AP)
5. **Indonesia** — Papua unrest death toll rises to 62. (AP)
6. **Philippines** — Duterte takes the stand in her impeachment trial. (Inquirer)

Footer: Myanmar protests ICJ ruling; California storm kills 3; Putin skips G20.

## License

MIT — see `LICENSE`.
