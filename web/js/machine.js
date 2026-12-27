// A guard, an attacker and three gates of different value. Each round the guard protects one
// gate and the attacker hits one. An unguarded gate costs its value, a guarded one nothing.
// Everything here is deterministic, so a finished game can be replayed and checked.

export const VALUES = [3, 4, 6];
export const ROUNDS = 75;
const N = VALUES.length;

// The fair price of the game and the optimal odds of both sides. See docs/PROOF.md.
export function equilibrium(values) {
  const order = [...values.keys()].sort((a, b) => values[b] - values[a]);
  let best = { value: 0 };
  let inverse = 0;
  order.forEach((gate, k) => {
    inverse += 1 / values[gate];
    const value = k / inverse; // if only the k + 1 most valuable gates are attacked
    if (value >= best.value) best = { value, inverse, used: new Set(order.slice(0, k + 1)) };
  });
  return {
    value: best.value,
    guard: values.map((v, i) => (best.used.has(i) ? 1 - best.value / v : 0)),
    attack: values.map((v, i) => (best.used.has(i) ? 1 / v / best.inverse : 0)),
  };
}
export const FAIR = equilibrium(VALUES);

// Small seeded generator (mulberry32), so that a seed fixes every attack.
export function generator(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function draw(odds, u) {
  let i = 0;
  let sum = odds[0];
  while (u >= sum && i < odds.length - 1) {
    i += 1;
    sum += odds[i];
  }
  return i;
}

// What an expert looks at before it guesses the guard's next gate.
const VIEWS = [
  { name: "how often you guard each gate", key: () => "" },
  { name: "your last gate", key: (g) => `${g.at(-1)}` },
  { name: "your last two gates", key: (g) => `${g.at(-2)}${g.at(-1)}` },
  { name: "your last three gates", key: (g) => `${g.at(-3)}${g.at(-2)}${g.at(-1)}` },
  { name: "your last gate and the last attack", key: (g, a) => `${g.at(-1)}${a.at(-1)}` },
  { name: "the last attack", key: (g, a) => `${a.at(-1)}` },
];

export class Machine {
  constructor(seed, rate = 0.15) {
    this.random = generator(seed);
    this.rate = rate;
    this.guards = [];
    this.attacks = [];
    this.tables = VIEWS.map(() => new Map());
    this.gains = new Array(VIEWS.length + 1).fill(0); // the last expert plays the fair odds
    this.plan();
  }

  // Attack odds of every expert, and the mixture. Runs before the guard chooses.
  plan() {
    this.keys = VIEWS.map((v) => v.key(this.guards, this.attacks));
    this.advice = VIEWS.map((_, e) => {
      const seen = this.tables[e].get(this.keys[e]) ?? new Array(N).fill(0);
      const total = seen.reduce((s, x) => s + x, 0) + 1;
      // Start from the fair guard odds, so that no data means no opinion.
      const guess = seen.map((x, i) => (x + FAIR.guard[i]) / total);
      const gain = guess.map((g, i) => VALUES[i] * (1 - g));
      const top = Math.max(...gain);
      const w = gain.map((x) => (x > top - 1e-9 ? 1 : 0));
      const count = w.reduce((s, x) => s + x, 0);
      return w.map((x) => x / count);
    });
    this.advice.push(FAIR.attack);
    const lead = Math.max(...this.gains);
    const weight = this.gains.map((g) => Math.exp(this.rate * (g - lead)));
    const sum = weight.reduce((s, x) => s + x, 0);
    this.weights = weight.map((x) => x / sum);
    this.odds = VALUES.map((_, i) => this.advice.reduce((s, a, e) => s + this.weights[e] * a[i], 0));
    this.attack = draw(this.odds, this.random());
  }

  // The guard has chosen: score the round, learn, and prepare the next attack.
  play(guard) {
    const { attack, odds } = this;
    const loss = attack === guard ? 0 : VALUES[attack];
    const expected = odds.reduce((s, q, i) => s + (i === guard ? 0 : q * VALUES[i]), 0);
    this.advice.forEach((a, e) => {
      this.gains[e] += a.reduce((s, q, i) => s + (i === guard ? 0 : q * VALUES[i]), 0);
    });
    this.tables.forEach((table, e) => {
      const row = table.get(this.keys[e]) ?? new Array(N).fill(0);
      row[guard] += 1;
      table.set(this.keys[e], row);
    });
    this.guards.push(guard);
    this.attacks.push(attack);
    this.plan();
    return { attack, loss, expected };
  }

  // The expert that would have gained most, if it beats the fair odds.
  bestExpert() {
    const top = Math.max(...this.gains.slice(0, -1));
    const e = this.gains.indexOf(top);
    return { name: VIEWS[e].name, edge: (top - this.gains.at(-1)) / Math.max(1, this.guards.length) };
  }
}

export function replay(seed, guards) {
  const machine = new Machine(seed);
  const rounds = guards.map((g) => machine.play(g));
  return {
    machine,
    loss: rounds.reduce((s, r) => s + r.loss, 0),
    expected: rounds.reduce((s, r) => s + r.expected, 0),
    attacks: rounds.map((r) => r.attack),
  };
}
