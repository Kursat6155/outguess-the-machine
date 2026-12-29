# Outguess the Machine: A Browser Game About Game Theory

A browser game where you guard three gates against a machine that learns your habits, with a short proof of the odds.

### [▶ Play in your browser](https://kursat6155.github.io/outguess-the-machine/) (75 quick rounds, keys 1, 2, 3)

[![Three gates worth 3, 4 and 6 points. The guard moves between them and the machine attacks.](docs/img/game.gif)](https://kursat6155.github.io/outguess-the-machine/)

[![CI](https://github.com/Kursat6155/outguess-the-machine/actions/workflows/ci.yml/badge.svg)](https://github.com/Kursat6155/outguess-the-machine/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
![No dependencies](https://img.shields.io/badge/dependencies-none-blue.svg)

You guard one of three gates. A machine attacks one at the same moment, and it learns your habits. **Mathematics says exactly how unpredictable you need to be. Dice manage it. Can you?**

## Three things to find out

1. **How random are you?** After the game you see how many of 100 dice players you beat, and which habit gave you away.
2. **Why is "completely random" wrong?** Guarding all gates equally often costs 40% more than the right odds.
3. **Which gate does a clever attacker hit most?** Not the one you think. [The answer has a short proof](docs/PROOF.md).

## Bot tournament

The machine's code is public. Can your bot use that?

| Points lost per round | Bot | Idea |
| ---: | --- | --- |
| 2.447 | [`insider.mjs`](bots/insider.mjs) | Runs a copy of the machine and guards where the next attack hurts most. |
| 2.667 | [`dice.mjs`](bots/dice.mjs) | Rolls dice with the fair odds 1/9, 1/3, 5/9. |
| 3.722 | [`equal.mjs`](bots/equal.mjs) | Rolls a fair three-sided die: every gate one third. |

**No bot can get below 1.819**, and [that is proven](docs/PROOF.md#4-a-machine-that-learns). What lies between 1.819 and 2.447 is open.

A bot is one small file:

```js
export const about = "One sentence about the idea.";

// guards and attacks are the past choices (0, 1 or 2). random() gives numbers from 0 to 1.
export default function guard({ guards, attacks, random, rounds }) {
  return 2;
}
```

Put it in `bots/`, run `node tools/tournament.mjs 2000 yourbot.mjs` and [open a pull request](CONTRIBUTING.md).

## No tricks

The attack is fixed before you choose. Before round 1 the page shows a SHA-256 fingerprint of the machine's secret seed. After the game one button opens the seal, compares the fingerprint and replays all 75 attacks.

## The idea behind it

| Level | Topic | Where |
| --- | --- | --- |
| Beginner | Averages, and why habits cost points | [Part 1](docs/PROOF.md#1-the-game) |
| Intermediate | Zero-sum games and the minimax value, by hand | [Parts 2 and 3](docs/PROOF.md#2-the-fair-odds-for-the-guard) |
| Advanced | Online learning with a regret bound | [Part 4](docs/PROOF.md#4-a-machine-that-learns) |
| Open | The gap between the best bot and the proof | [Part 5](docs/PROOF.md#5-the-open-gap) |

Patrols, inspections and checkpoints face the same question. Los Angeles airport has used [software based on such games](https://ojs.aaai.org/index.php/aimagazine/article/view/2173) to randomise its checkpoints.

## How it is checked

```bash
node --test tests_web/*.test.mjs
```

The tests confirm both fair odds against a search over many alternatives, run the regret bound against hostile guards, check that the odds never depend on the guard's coming choice, and replay sealed games.

## Limits

- **It is a teaching model.** Real targets, attackers and values are uncertain. Do not plan real security with it.
- **75 rounds are few.** Luck remains. A dice player scores between 2.43 and 3.01 in nine of ten games, so one good game does not prove that you are unpredictable.
- **The machine is simple on purpose.** It looks for six kinds of habits. A larger model could find others.

## Related projects

- [balance-the-shortest-pole](https://github.com/Kursat6155/balance-the-shortest-pole): your reaction time against a proven limit
- [grid-operator-sim](https://github.com/Kursat6155/grid-operator-sim): keep a power grid alive in a browser game on real grid physics
- [microgrid-energy-manager](https://github.com/Kursat6155/microgrid-energy-manager): rules, optimisation and reinforcement learning against a rigorous bound
- [energy-supply-routes](https://github.com/Kursat6155/energy-supply-routes): what happens to oil and gas flows when a strait closes
- [guard-the-grid](https://github.com/Kursat6155/guard-the-grid): stop false meter readings that no alarm can see, at the lowest possible price
- [fewer-lines-more-power](https://github.com/Kursat6155/fewer-lines-more-power): switch off power lines and deliver more, with a proven maximum

## Related simulations

- [Reinforcement Learning](https://eigenarium.com/en/sim/reinforcement-learning/): another way for a machine to learn from rewards.

[Eigenarium](https://eigenarium.com/en/) is my free, open collection of interactive science simulations.

## Citation and author

I study Engineering Technology for Strategy and Security (STRATEGOS) at the University of Genoa. This is an independent project, not course material. Citation data is in [`CITATION.cff`](CITATION.cff). Written by [Kürşat Deniz](https://github.com/Kursat6155) ([kursatdeniz.me](https://kursatdeniz.me)). MIT licence.
