import test from "node:test";
import assert from "node:assert/strict";
import {
  chargingEstimate,
  rangeEstimate,
  motorRPM,
  recoveredEnergy,
  stepEnergy,
  clamp,
  phaseValues,
} from "../src/engineering.ts";
const close = (actual: number, expected: number) =>
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);
test("75 kWh, 20–80%, 11 kW source, 90% efficiency", () => {
  const r = chargingEstimate(75, 20, 80, 11, 90);
  close(r.energy, 45);
  close(r.source, 50);
  close(r.hours, 50 / 11);
});
test("range uses energy above reserve and converts kWh to Wh", () => {
  const r = rangeEstimate(75, 80, 10, 175);
  close(r.energy, 52.5);
  close(r.range, 300);
});
test("SOC bounds and reversed endpoints never produce negative energy", () => {
  close(rangeEstimate(75, 10, 80, 175).range, 0);
  close(chargingEstimate(75, 80, 20, 11, 90).hours, 0);
  close(rangeEstimate(75, 120, -10, 150).range, 500);
  close(clamp(NaN), 0);
});
test("invalid capacity, efficiency and power are rejected", () => {
  for (const value of [0, -1, NaN, Infinity]) {
    close(chargingEstimate(75, 20, 80, value, 90).hours, 0);
    close(rangeEstimate(75, 80, 10, value).range, 0);
  }
  close(chargingEstimate(75, 20, 80, 11, 101).hours, 0);
  close(rangeEstimate(-1, 80, 10, 175).range, 0);
});
test("ideal synchronous speed for 80 Hz and four pole pairs is 1200 RPM", () => {
  close(motorRPM(80, 4), 1200);
  close(motorRPM(80, 0), 0);
  close(motorRPM(-1, 4), 0);
});
test("1800 kg from 72 km/h to rest at 60% recovers 0.06 kWh", () => {
  close(recoveredEnergy(1800, 72, 0, 60), 0.06);
  assert.ok(recoveredEnergy(1800, 72, 0, 130) <= 0.1);
  close(recoveredEnergy(1800, 20, 40, 60), 0);
});
test("energy model uses kW seconds / 3600 with correct sign and bounds", () => {
  close(stepEnergy(50, 18, 3600), 32);
  close(stepEnergy(50, -18, 3600), 68);
  close(stepEnergy(50, -100, 3600), 75);
  close(stepEnergy(1, 20, 3600), 0);
  close(stepEnergy(50, 18, -1), 50);
});
test("one hour at 50 kW source and 90% efficiency adds 45 kWh", () =>
  close(stepEnergy(10, -50 * 0.9, 3600), 55));
test("balanced three-phase outputs have known zero-angle values and zero sum", () => {
  const [a, b, c] = phaseValues(0);
  close(a, 0);
  close(b, -Math.sqrt(3) / 2);
  close(c, Math.sqrt(3) / 2);
  for (const theta of [0.2, 1, 2, 3, Math.PI * 2])
    close(
      phaseValues(theta).reduce((x, y) => x + y, 0),
      0,
    );
});
test("invalid simulation power cannot erase stored energy", () => {
  close(stepEnergy(50, NaN, 1), 50);
  close(stepEnergy(50, 20, NaN), 50);
  close(stepEnergy(50, 20, 1, -75), 0);
});
