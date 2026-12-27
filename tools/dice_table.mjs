// Writes web/js/dice.js: how 20,000 games with fair dice end. The page ranks you against them.
import { writeFileSync } from "node:fs";
import { PLAYERS, sample } from "./players.mjs";

const x = sample(PLAYERS["fair odds (dice)"], 20000, 1, 0.15).map((r) => r[0]).sort((a, b) => a - b);
const steps = Array.from({ length: 101 }, (_, k) => Number(x[Math.min(x.length - 1, Math.round((k / 100) * (x.length - 1)))].toFixed(3)));
writeFileSync("web/js/dice.js", `// Made by tools/dice_table.mjs: percentiles 0 to 100 of the loss per round with fair dice.\nexport const DICE = [${steps.join(", ")}];\n`);
