// Every bot in bots/ plays the same games against the machine.
//   node tools/tournament.mjs [games] [bot]
import { readdirSync } from "node:fs";
import { FAIR, Machine, ROUNDS, generator } from "../web/js/machine.js";
import { floor } from "./floor.mjs";

// The score is the expected loss per round, given the machine's odds. The luck of the
// attack draw is left out, so fewer games are needed for a stable ranking.
export async function score(file, games) {
  const { default: guard, about } = await import(`../bots/${file}`);
  let total = 0;
  let squares = 0;
  for (let n = 0; n < games; n += 1) {
    const machine = new Machine(2 * n + 1);
    const random = generator(1000003 + 2 * n);
    let loss = 0;
    for (let t = 0; t < ROUNDS; t += 1) {
      // Copies, so that a bot cannot reach into the machine.
      const choice = guard({ guards: [...machine.guards], attacks: [...machine.attacks], random, rounds: ROUNDS });
      if (![0, 1, 2].includes(choice)) throw new Error(`${file} chose ${choice}`);
      loss += machine.play(choice).expected;
    }
    total += loss / ROUNDS;
    squares += (loss / ROUNDS) ** 2;
  }
  const mean = total / games;
  return { file, about, mean, error: Math.sqrt(Math.max(0, squares / games - mean * mean) / games) };
}

if (process.argv[1]?.endsWith("tournament.mjs")) {
  const games = Number(process.argv[2] ?? 2000);
  const files = readdirSync(new URL("../bots", import.meta.url)).filter((f) => f.endsWith(".mjs"));
  const table = [];
  for (const file of files.filter((f) => !process.argv[3] || f === process.argv[3])) table.push(await score(file, games));
  table.sort((a, b) => a.mean - b.mean);
  console.log("| Points lost per round | Bot | Idea |\n| ---: | --- | --- |");
  for (const r of table) console.log(`| ${r.mean.toFixed(3)} ± ${(2 * r.error).toFixed(3)} | [\`${r.file}\`](bots/${r.file}) | ${r.about} |`);
  console.log(`\n${games} games of ${ROUNDS} rounds. Fair price ${FAIR.value.toFixed(3)}, proven floor ${floor().toFixed(3)}.`);
}
