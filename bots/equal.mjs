export const about = "Rolls a fair three-sided die: every gate one third.";

export default function guard({ random }) {
  return Math.floor(3 * random());
}
