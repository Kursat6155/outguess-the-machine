import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { DICE } from "../web/js/dice.js";
import {
  FAIR, Machine, ROUNDS, VALUES, draw, equilibrium, generator, replay,
} from "../web/js/machine.js";
import { floor } from "../tools/floor.mjs";
import { PLAYERS, sample } from "../tools/players.mjs";
import { score } from "../tools/tournament.mjs";

const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);
const worst = (p, values) => Math.max(...values.map((v, i) => v * (1 - p[i])));

test("fair odds are 1/9, 1/3, 5/9 and the price is 8/3", () => {
  near(FAIR.value, 8 / 3, 1e-12);
  [1 / 9, 1 / 3, 5 / 9].forEach((p, i) => near(FAIR.guard[i], p, 1e-12));
  [4 / 9, 1 / 3, 2 / 9].forEach((q, i) => near(FAIR.attack[i], q, 1e-12));
});

test("no other odds do better, for either side and many gate values", () => {
  const random = generator(5);
  for (let n = 0; n < 40; n += 1) {
    const values = [1 + 9 * random(), 1 + 9 * random(), 1 + 9 * random()];
    const { value, guard, attack } = equilibrium(values);
    near(guard.reduce((s, x) => s + x, 0), 1, 1e-12);
    near(worst(guard, values), value, 1e-12);
    const total = attack.reduce((s, q, i) => s + q * values[i], 0);
    near(Math.min(...values.map((v, i) => total - attack[i] * v)), value, 1e-12);
    for (let a = 0; a <= 40; a += 1) {
      for (let b = 0; a + b <= 40; b += 1) {
        assert.ok(worst([a / 40, b / 40, 1 - (a + b) / 40], values) >= value - 1e-12);
      }
    }
  }
});

test("a gate too cheap to matter is neither guarded nor attacked", () => {
  const { guard, attack, value } = equilibrium([1, 10, 10]);
  assert.deepEqual([guard[0], attack[0]], [0, 0]);
  near(value, 5, 1e-12);
});

test("the regret bound holds against hostile and random guards, round by round", () => {
  const rate = 0.15;
  const hostile = (m) => { const d = m.odds.map((q, i) => q * VALUES[i]); return d.indexOf(Math.max(...d)); };
  const random = generator(9);
  const guards = [hostile, () => Math.floor(3 * random()), () => 2, () => 0, (m) => m.guards.length % 3];
  for (const guard of guards) {
    for (let seed = 0; seed < 25; seed += 1) {
      const m = new Machine(seed);
      let gain = 0;
      for (let t = 1; t <= ROUNDS; t += 1) {
        gain += m.play(guard(m)).expected;
        near(m.gains.at(-1), t * FAIR.value, 1e-9);
        assert.ok(gain >= Math.max(...m.gains) - Math.log(7) / rate - (rate * t * 36) / 8);
      }
      assert.ok(gain / ROUNDS >= floor());
    }
  }
  near(floor(), 1.819, 5e-4);
});

test("odds and attack are fixed before the guard chooses", () => {
  const history = [2, 1, 2, 2, 0, 1, 2, 1];
  const next = [0, 1, 2].map((last) => {
    const m = new Machine(42);
    history.forEach((g) => m.play(g));
    const before = [m.attack, ...m.odds];
    const { attack } = m.play(last);
    assert.equal(attack, before[0]);
    return before;
  });
  assert.deepEqual(next[0], next[1]);
  assert.deepEqual(next[1], next[2]);
});

test("a game replays exactly from its seed", () => {
  const m = new Machine(123456789);
  const r = generator(4);
  let loss = 0;
  for (let t = 0; t < ROUNDS; t += 1) loss += m.play(draw(FAIR.guard, r())).loss;
  const again = replay(123456789, m.guards);
  assert.equal(again.loss, loss);
  assert.deepEqual(again.attacks, m.attacks);
});

test("dice pay the fair price, habits pay more, and the ranking table is right", () => {
  const mean = (p) => sample(PLAYERS[p], 1500, 50001).reduce((s, x) => s + x[0], 0) / 1500;
  near(mean("fair odds (dice)"), 8 / 3, 0.03);
  assert.ok(mean("equal odds") > 3.6);
  assert.ok(mean("repeats a pattern of five") > 4.2);
  const x = sample(PLAYERS["fair odds (dice)"], 1500, 50001).map((v) => v[0]).sort((a, b) => a - b);
  for (const q of [10, 50, 90]) near(x[15 * q], DICE[q], 0.04);
  assert.ok(readFileSync("README.md", "utf8").includes(`between ${DICE[5].toFixed(2)} and ${DICE[95].toFixed(2)}`));
});

test("the tournament table in the README is current", async () => {
  const text = readFileSync("README.md", "utf8");
  for (const [bot, tolerance] of [["insider.mjs", 0.002], ["dice.mjs", 0.03], ["equal.mjs", 0.06]]) {
    const listed = Number(new RegExp(`\\| ([\\d.]+) \\| \\[\`${bot}`).exec(text)[1]);
    near((await score(bot, 400)).mean, listed, tolerance);
  }
});
