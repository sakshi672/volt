export const clamp = (n: number, min = 0, max = 100) =>
  Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));
export function rangeEstimate(
  capacity: number,
  start: number,
  reserve: number,
  consumption: number,
) {
  if (
    !Number.isFinite(capacity) ||
    capacity <= 0 ||
    !Number.isFinite(consumption) ||
    consumption <= 0
  )
    return { energy: 0, range: 0 };
  const energy = (capacity * Math.max(0, clamp(start) - clamp(reserve))) / 100;
  return { energy, range: (energy * 1000) / consumption };
}
export function chargingEstimate(
  capacity: number,
  start: number,
  target: number,
  power: number,
  efficiency: number,
) {
  if (
    ![capacity, power, efficiency].every(Number.isFinite) ||
    capacity <= 0 ||
    power <= 0 ||
    efficiency <= 0 ||
    efficiency > 100
  )
    return { energy: 0, source: 0, hours: 0 };
  const energy = (capacity * Math.max(0, clamp(target) - clamp(start))) / 100;
  const source = energy / (efficiency / 100);
  return { energy, source, hours: source / power };
}
export function motorRPM(f: number, p: number) {
  return f >= 0 && p > 0 && Number.isFinite(f) && Number.isFinite(p)
    ? (60 * f) / p
    : 0;
}
export function phaseValues(theta: number): [number, number, number] {
  return [
    Math.sin(theta),
    Math.sin(theta - (2 * Math.PI) / 3),
    Math.sin(theta - (4 * Math.PI) / 3),
  ];
}
export function recoveredEnergy(
  mass: number,
  speed: number,
  end: number,
  eff: number,
) {
  if (![mass, speed, end, eff].every(Number.isFinite)) return 0;
  return (
    (Math.max(
      0,
      0.5 *
        Math.max(0, mass) *
        (Math.max(0, speed / 3.6) ** 2 - Math.max(0, end / 3.6) ** 2),
    ) *
      clamp(eff)) /
    100 /
    3600000
  );
}
export const scenarios = {
  urban: { label: "Urban driving", power: 16, consumption: 150 },
  highway: { label: "Highway cruising", power: 27, consumption: 200 },
  regen: { label: "Regenerative deceleration", power: -12, consumption: 150 },
  charging: { label: "Stationary charging", power: -45, consumption: 150 },
  auxiliary: { label: "Auxiliary demand", power: 21, consumption: 190 },
};
export type Scenario = keyof typeof scenarios;
export function stepEnergy(
  energy: number,
  power: number,
  seconds: number,
  capacity = 75,
) {
  if (!Number.isFinite(capacity) || capacity <= 0) return 0;
  if (!Number.isFinite(power) || !Number.isFinite(seconds))
    return clamp(energy, 0, capacity);
  return clamp(energy - (power * Math.max(0, seconds)) / 3600, 0, capacity);
}
