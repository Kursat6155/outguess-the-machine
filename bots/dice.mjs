// Rolls dice with the fair odds. No attacker can make this cost more than 8/3 per round on average.
export const about = "Rolls dice with the fair odds 1/9, 1/3, 5/9.";

export default function guard({ random }) {
  const u = random();
  return u < 1 / 9 ? 0 : u < 4 / 9 ? 1 : 2;
}
