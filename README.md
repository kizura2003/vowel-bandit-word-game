# vowel-bandit-word-game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kizura2003/vowel-bandit-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/kizura2003/vowel-bandit-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Vowel Bandit** — a cartoon outlaw has stolen the vowels from everyday words, and you, Sheriff, steal them back. Each round shows a robbed word (HOUSE becomes H__S_); click a vowel tile — or press A E I O U — to fill the glowing blank before the getaway timer runs out. A right vowel scores points (double on a hot streak), a wrong one shakes the tile and burns 2 seconds. Ten words make a chase: the words grow longer, the bandit steals more of their vowels, and the timer shrinks, until the tally names your rank — from Vowel Rookie to Sheriff of Spelling.

## How to play

Open `game/index.html` in a desktop browser (serve the `game/` folder with any static file server). No install, no network: everything the game loads lives under `game/`. The start screen on the poster explains the crime, the controls and the scoring; the end screen lists every rescued word and the ones that got away.

## Run it

```sh
node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` — or to `$MAKEFUN_OUTPUT_DIR` outside the grader — and writes the `dossier.json` summary there with the vendored `buildDossier` library.

The game's source is split by job: `game/words.js` holds the word bank and the round plan, `game/game.js` holds the state, scoring and screens, `game/style.css` the sun-baked western look, and `game/index.html` the poster itself.

---
<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
