// The attacker's code is public and its odds depend only on the past. So this bot runs its own
// copy of the attacker, reads the odds for the coming round and guards the costliest gate.
import { Machine, VALUES } from "../web/js/machine.js";

export const about = "Runs a copy of the machine and guards where the next attack hurts most.";

let copy;
export default function guard({ guards, attacks }) {
  if (guards.length === 0) copy = new Machine(1);
  else {
    copy.attack = attacks.at(-1); // the real attack instead of the copy's own
    copy.play(guards.at(-1));
  }
  const danger = copy.odds.map((q, i) => q * VALUES[i]);
  return danger.indexOf(Math.max(...danger));
}
