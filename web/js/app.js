import {
  FAIR, Machine, ROUNDS, VALUES, replay,
} from "./machine.js";
import { DICE } from "./dice.js";

const $ = (id) => document.getElementById(id);
const PAGE = "https://kursat6155.github.io/outguess-the-machine/";
const NAMES = ["Small gate", "Middle gate", "Big gate"];
const gates = [...document.querySelectorAll(".gate")];

let game = null;

const hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
async function digest(text) {
  return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))));
}

async function start() {
  history.replaceState(null, "", location.pathname + location.search);
  const seed = crypto.getRandomValues(new Uint32Array(1))[0];
  const secret = `${seed}-${hex(crypto.getRandomValues(new Uint8Array(16)))}`;
  const seal = await digest(secret);
  game = { machine: new Machine(seed), seed, secret, seal, loss: 0, expected: 0 };
  $("seal").textContent = seal;
  $("report").hidden = true;
  $("arena").hidden = false;
  gates.forEach((g) => g.classList.remove("hit", "saved", "guarded"));
  say("Which gate do you guard? The attack is already decided.");
  score();
}

function say(text) {
  $("status").textContent = text;
}

function score() {
  const n = game.machine.guards.length;
  $("round").textContent = `Round ${Math.min(n + 1, ROUNDS)}/${ROUNDS}`;
  $("points").textContent = `Lost ${game.loss}`;
  $("dice").textContent = `Dice: ${(FAIR.value * n).toFixed(0)}`;
  $("bar").value = n;
}

function choose(guard) {
  if (!game || game.machine.guards.length >= ROUNDS) return;
  const { attack, loss, expected } = game.machine.play(guard);
  game.loss += loss;
  game.expected += expected;
  gates.forEach((g, i) => {
    g.classList.remove("hit", "saved", "guarded");
    if (i === guard) g.classList.add("guarded");
    if (i === attack) {
      void g.offsetWidth; // restart the animation
      g.classList.add(loss ? "hit" : "saved");
    }
  });
  say(loss ? `${NAMES[attack]} was attacked. You lose ${loss}.` : `${NAMES[attack]} was attacked and you stood there. No loss.`);
  score();
  if (game.machine.guards.length === ROUNDS) {
    const link = `#${game.seed.toString(36)}.${game.machine.guards.join("")}`;
    history.replaceState(null, "", link);
    report(game, true);
  }
}

export function rank(perRound) {
  // Share of dice games that ended worse (with a higher loss).
  const k = DICE.findIndex((x) => x >= perRound);
  return k < 0 ? 0 : 100 - k;
}

function verdict(perRound) {
  const extra = 100 * (perRound / FAIR.value - 1);
  const better = rank(perRound);
  if (better <= 5) return ["The machine read you.", `Your choices cost ${extra.toFixed(0)}% more than fair dice. Of 100 players who roll dice, at least 95 do better.`];
  if (better <= 30) return ["The machine had an idea of you.", `Your choices cost ${extra.toFixed(0)}% more than fair dice. Of 100 dice players, about ${100 - better} do better.`];
  if (better < 90) return ["You were as unpredictable as dice.", `You did better than about ${better} of 100 dice players. The machine found no habit that paid off.`];
  return ["You outguessed the machine.", `You did better than about ${better} of 100 dice players.`];
}

function report(g, mine) {
  const perRound = g.expected / ROUNDS;
  const [title, text] = verdict(perRound);
  $("title").textContent = mine ? title : "A shared game";
  $("text").textContent = mine ? text : `${title} ${text}`.replaceAll("Your", "Their").replaceAll("You ", "They ").replaceAll("you", "them");
  const { name, edge } = g.machine.bestExpert();
  $("habit").textContent = edge > 0.25
    ? `Most useful clue: ${name}. Following it alone brings the attacker ${edge.toFixed(2)} points a round more than the fair odds.`
    : "No single clue helped the attacker much.";
  const share = VALUES.map((_, i) => g.machine.guards.filter((x) => x === i).length / ROUNDS);
  $("odds").innerHTML = VALUES.map((v, i) => `<tr><th scope="row">${NAMES[i]} (${v})</th><td>${Math.round(100 * share[i])}%</td><td>${Math.round(100 * FAIR.guard[i])}%</td></tr>`).join("");
  $("copy").hidden = !mine;
  $("check").hidden = !mine;
  $("checked").textContent = "";
  $("report").hidden = false;
  $("arena").hidden = !mine;
  if (mine) say(`Game over. You lost ${g.loss} points.`);
  $("title").focus({ preventScroll: false });
}

gates.forEach((g, i) => { g.onclick = () => choose(i); });
addEventListener("keydown", (e) => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  if (["1", "2", "3"].includes(e.key)) choose(Number(e.key) - 1);
});
$("again").onclick = start;
$("copy").onclick = async () => {
  const perRound = game.expected / ROUNDS;
  const better = rank(perRound);
  const result = better <= 30
    ? `The machine read me: ${better < 5 ? "over 95" : `about ${100 - better}`} of 100 dice players did better.`
    : `The machine could not read me: I did better than about ${better} of 100 dice players.`;
  const text = `${result} Can you be less predictable?\n${PAGE}${location.hash}`;
  try {
    await navigator.clipboard.writeText(text);
    $("copy").textContent = "Copied";
    setTimeout(() => { $("copy").textContent = "Copy my result"; }, 1500);
  } catch {
    $("share").hidden = false;
    $("share").value = text;
    $("share").select();
  }
};
$("check").onclick = async () => {
  const same = await digest(game.secret) === game.seal;
  const again = replay(Number(game.secret.split("-")[0]), game.machine.guards);
  const attacks = again.attacks.every((a, t) => a === game.machine.attacks[t]) && again.loss === game.loss;
  $("checked").textContent = same && attacks
    ? `Confirmed. The secret was ${game.secret}. Its SHA-256 is the seal shown before round 1, and the same seed gives all ${ROUNDS} attacks again.`
    : "The check failed. Please report this.";
};

const shared = /^#([0-9a-z]{1,7})\.([012]+)$/.exec(location.hash);
if (shared && shared[2].length === ROUNDS) {
  report({ ...replay(parseInt(shared[1], 36) >>> 0, [...shared[2]].map(Number)) }, false);
} else start();
