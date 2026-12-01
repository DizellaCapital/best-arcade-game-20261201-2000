# GLOWMOTH — a night-garden arcade game

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/DizellaCapital/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/DizellaCapital/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

An original arcade game for the [make.fun "Make the best arcade game" bounty](https://make.fun/bounty/best-arcade-game-20261201-2000). A glowmoth in a night garden: gather the pollen orbs, dodge the thorn-wasps, and risk the dash for near-miss bonuses as the waves get faster.

## How to play

- **Move:** mouse or WASD / arrow keys — the moth answers in the same frame.
- **Dash:** SPACE or click — a burst of speed with a brief moment of safety.
- **Score:** pollen orb +10 (combo multiplies it), golden orb +50, near miss +25, wave clear bonus +100 per wave.
- **Lives:** 3 — a thorn-wasp sting costs one. Every 10 orbs starts a faster wave.

## Run it

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). No build step, no libraries, no network requests — every sound is
synthesised with WebAudio.

Screenshots in `screenshots/` are real renders of the game's own code, taken
with `?shot=1..4` (title, early wave, dense wave, game over).
