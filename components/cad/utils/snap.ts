export function snap(
  value: number,
  grid: number
): number {
  return Math.round(value / grid) * grid;
}