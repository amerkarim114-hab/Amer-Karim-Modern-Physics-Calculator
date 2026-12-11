import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const M = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);
const rel = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol * Math.abs(want), `${label}: got ${got}, expected ${want}`);

test("the constants are the SI ones", () => {
  close(M.H, 6.62607015e-34, 1e-45, "Planck");
  close(M.C, 299792458, 1e-6, "speed of light");
  close(M.E, 1.602176634e-19, 1e-30, "electron volt");
  close(M.ME, 9.1093837015e-31, 1e-42, "electron mass");
});

test("photon energy from frequency", () => {
  rel(M.photonEnergy(5e14), 6.62607015e-34 * 5e14, 1e-12, "green light in joules");
  rel(M.photonEnergyEv(5e14), (6.62607015e-34 * 5e14) / 1.602176634e-19, 1e-12, "in electron volts");
});

test("photon energy from a wavelength", () => {
  const ev = M.photonEnergyFromWavelengthEv(500);
  close(ev, 2.4797, 1e-4, "500 nm is about 2.48 eV");
  rel(M.photonFrequency(500), M.C / 500e-9, 1e-12, "frequency of 500 nm light");
  rel(M.photonEnergyFromWavelengthEv(1000), ev / 2, 1e-12, "twice the wavelength, half the energy");
});

test("the photoelectric effect: above and below the threshold", () => {
  const above = M.photoelectric(1e15, 2.0);
  close(above.hfEv, (6.62607015e-34 * 1e15) / 1.602176634e-19, 1e-9, "photon energy in eV");
  close(above.keMaxEv, above.hfEv - 2.0, 1e-12, "KE = hf - W");
  assert.equal(above.emits, true, "above the threshold electrons come out");
  close(above.stoppingVoltage, above.keMaxEv, 1e-12, "the stopping voltage equals the max KE in volts");
  close(above.thresholdHz, (2.0 * 1.602176634e-19) / 6.62607015e-34, 1e-6, "threshold frequency");

  const below = M.photoelectric(3e14, 2.0);
  assert.equal(below.emits, false, "below the threshold nothing comes out");
  assert.ok(below.keMaxEv < 0, "the arithmetic is negative and the page says no emission");
  close(below.stoppingVoltage, 0, 1e-12, "no stopping voltage when nothing is emitted");
});

test("the threshold wavelength follows from the work function", () => {
  const p = M.photoelectric(1e15, 2.0);
  close(p.thresholdMeters, M.C / p.thresholdHz, 1e-3, "wavelength from frequency");
  close(p.thresholdNm, p.thresholdMeters * 1e9, 1e-6, "nanometres");
});

test("de Broglie wavelengths", () => {
  const electron = M.electronWavelength(1e6);
  close(electron, M.H / (M.ME * 1e6), 1e-40, "an electron at 10^6 m/s");
  assert.ok(electron > 1e-10 && electron < 1e-9, `about a nanometre, got ${electron}`);
  const ball = M.deBroglie(0.145, 40);
  assert.ok(ball < 1e-33, "a baseball has no measurable wavelength");
});

test("radioactive decay halves every half life", () => {
  const one = M.decay(100, 5, 5);
  close(one.remaining, 50, 1e-12, "one half life");
  close(one.decayed, 50, 1e-12, "decayed");
  close(one.halfLives, 1, 1e-12, "half lives elapsed");
  close(one.fraction, 0.5, 1e-12, "fraction left");

  const two = M.decay(100, 5, 10);
  close(two.remaining, 25, 1e-12, "two half lives");
  const zero = M.decay(100, 5, 0);
  close(zero.remaining, 100, 1e-12, "no time, nothing decayed");
  close(M.decay(100, 5, 2.5).remaining, 100 * Math.SQRT1_2, 1e-12, "half of a half life");
});

test("half life from two counts", () => {
  close(M.halfLifeFromCounts(100, 50, 5), 5, 1e-9, "100 to 50 in 5 units is a 5 unit half life");
  close(M.halfLifeFromCounts(100, 25, 10), 5, 1e-9, "100 to 25 in 10 units is the same");
  close(M.halfLifeFromCounts(80, 10, 15), 5, 1e-9, "100 to 12.5 percent in 15 units");
  assert.throws(() => M.halfLifeFromCounts(100, 100, 5), /أصغر من/, "no decay means no half life");
});

test("refusals", () => {
  assert.throws(() => M.photonEnergy(0), /أكبر من صفر/);
  assert.throws(() => M.photonEnergy(NaN), /أكبر من صفر/);
  assert.throws(() => M.deBroglie(0, 10), /أكبر من صفر/);
  assert.throws(() => M.electronWavelength(-1), /أكبر من صفر/);
  assert.throws(() => M.decay(100, 0, 5), /أكبر من صفر/);
  assert.throws(() => M.decay(100, 5, -1), /موجبًا/);
  assert.throws(() => M.photoelectric(1e15, 0), /أكبر من صفر/);
});

test("energy and frequency stay proportional over 200 seeded values", () => {
  let seed = 2718;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 200; i += 1) {
    const f = 1e12 + rnd() * 1e16;
    rel(M.photonEnergy(2 * f), 2 * M.photonEnergy(f), 1e-12, "doubling the frequency doubles the energy");
    const wl = 100 + rnd() * 900;
    rel(M.photonEnergyFromWavelengthEv(wl / 2), 2 * M.photonEnergyFromWavelengthEv(wl), 1e-12, "halving the wavelength doubles the energy");
  }
});

test("decay is consistent with its own half life over 200 seeded cases", () => {
  let seed = 1618;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 200; i += 1) {
    const n0 = 1 + rnd() * 1e6, T = 0.1 + rnd() * 100, t = rnd() * 300;
    const d = M.decay(n0, T, t);
    close(d.remaining + d.decayed, n0, 1e-6 * n0, "the parts add to the whole");
    close(M.halfLifeFromCounts(n0, d.remaining, t), T, 1e-6 * T, "the half life comes back");
  }
});
