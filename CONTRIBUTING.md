# Contributing

**A new bot.** Add one file to `bots/` that exports `about` and a default function `guard`. Look at [`bots/dice.mjs`](bots/dice.mjs) first.

- It gets the past guards and attacks, `random()` and the number of rounds. It must return 0, 1 or 2.
- It may use the machine's public code. It must not guess the seed or change shared objects: the point is strategy, not a break-in.
- Use `random()` and not `Math.random()`, so that everyone gets the same score.
- A game should take less than about 50 milliseconds.

Run `node tools/tournament.mjs 2000 yourbot.mjs` and put the line into the README table. Every honest idea is welcome, also one that loses, if the sentence says what it teaches.

**A sharper proof.** The floor of 1.819 is probably not tight. An issue with an argument or a sketch is enough to start.

```bash
node --test tests_web/*.test.mjs
```
