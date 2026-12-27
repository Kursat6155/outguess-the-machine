// No guard, however clever, can push the expected loss per round below this. See docs/PROOF.md.
import { FAIR, ROUNDS, VALUES } from "../web/js/machine.js";

export function floor(rate = 0.15, experts = 7, rounds = ROUNDS, top = Math.max(...VALUES)) {
  return FAIR.value - Math.log(experts) / (rate * rounds) - (rate * top * top) / 8;
}
