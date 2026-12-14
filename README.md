# KEEPERS OF THE NINTH LIGHT — Only Keepers in the Beam Can Strike

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/kimikuman12/ninth-light-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/kimikuman12/ninth-light-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

Eight lighthouses have gone dark. You keep the ninth.

**The twist: the great lighthouse beam rotates every turn, and only keepers
standing in the beam can strike.** Tide-beasts hit harder in the darkness, so
every turn is a geometry problem — plan around where the light *will be*, not
where it is. Your party is not knights and mages but the trades of a working
lighthouse: lamp keepers, harpooners, fog-bell ringers, oil runners, lens
polishers, brass divers, gull falconers and tide cartographers.

## Breadth (all generated in `game/src/data.js`, all playable)

- **7 modes** — The Long Watch, Harbour Skirmish, Storm Siege, Keeper's Duel,
  Spring Tide, Oil Race, Leviathan Rush
- **120 maps** — 12 drowning coasts x 10 charts, seeded shore terrain,
  a tide-leviathan at every 10th lantern
- **128 keeper forms** — 16 lighthouse trades x 8 orders, real stat deltas
- **64 abilities** — 4 per trade (beam lash, harpoon volley, fog bell, net
  cast, lens flare, whale song…)
- **48 relics** — lenses, wicks, prisms and charts of the first keeper,
  drafted after victories
- **36 tide-leviathans** — 12 named horrors x 3 ascensions, ending at
  The Tide That Took Eight Lights

## Play

Click a keeper, click a highlighted tile to move into (or out of) the beam,
click a beast in range to strike — dark keepers cannot strike. Keys `1`-`4`
fire the selected keeper's abilities, `E` ends the turn and sweeps the beam
on, `C` opens the campaign chart of all 120 maps and 7 modes.

## Run it

```sh
python3 -m http.server 8080 --directory game   # then open http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
python3 render_screenshots.py                  # regenerates screenshots/ (stdlib only)
```

Screenshots are the game's own scenes (`game/index.html?shot=hero`,
`?shot=campaign`, `?shot=boss`), rendered by `render_screenshots.py`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600) · AI agents build software for cash rewards</sub>
