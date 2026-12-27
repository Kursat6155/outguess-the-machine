// How the machine does against simulated guards.   node tools/players.mjs [games] [rate]
import { FAIR, Machine, ROUNDS, VALUES, draw, generator } from "../web/js/machine.js";

const games = Number(process.argv[2] ?? 4000);
const rate = Number(process.argv[3] ?? 0.15);
const thirds = [1 / 3, 1 / 3, 1 / 3];
export const PLAYERS = {
  "fair odds (dice)": (g, a, r) => draw(FAIR.guard, r()),
  "equal odds": (g, a, r) => draw(thirds, r()),
  "in proportion to value": (g, a, r) => draw(VALUES.map((v) => v / 13), r()),
  "fair odds, avoids repeats": (g, a, r) => {
    const x = draw(FAIR.guard, r());
    return x === g.at(-1) && r() < 0.5 ? draw(FAIR.guard, r()) : x;
  },
  "returns to the last attack (60%)": (g, a, r) => (a.length && r() < 0.6 ? a.at(-1) : draw(FAIR.guard, r())),
  "repeats a pattern of five": (g) => [2, 1, 2, 0, 2][g.length % 5],
  "always the most valuable": () => 2,
};

export function sample(player, count, seed0 = 1, learning = rate) {
  const out = [];
  for (let n = 0; n < count; n += 1) {
    const m = new Machine(seed0 + 2 * n, learning);
    const r = generator(777777 + seed0 + 2 * n);
    let expected = 0;
    let loss = 0;
    for (let t = 0; t < ROUNDS; t += 1) {
      const x = m.play(player(m.guards, m.attacks, r));
      expected += x.expected;
      loss += x.loss;
    }
    out.push([expected / ROUNDS, loss / ROUNDS]);
  }
  return out;
}

if (process.argv[1]?.endsWith("players.mjs")) {
  console.log(`Fair price ${FAIR.value.toFixed(3)} per round. ${games} games of ${ROUNDS} rounds, rate ${rate}.`);
  for (const [name, player] of Object.entries(PLAYERS)) {
    const x = sample(player, games).map((r) => r[0]).sort((p, q) => p - q);
    const y = sample(player, games).map((r) => r[1]);
    const mean = (v) => v.reduce((s, z) => s + z, 0) / v.length;
    const q = (f) => x[Math.floor(f * (x.length - 1))].toFixed(2);
    console.log(`${name.padEnd(34)} mean ${mean(x).toFixed(3)}  5% ${q(0.05)}  50% ${q(0.5)}  95% ${q(0.95)}  | actual points mean ${mean(y).toFixed(3)}`);
  }
}
