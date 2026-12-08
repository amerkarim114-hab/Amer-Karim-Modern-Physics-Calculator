const P = require('./lib.js');
const a = require('assert');
const close = (x, y, e) => a.ok(Math.abs(x - y) < (e || 1e-9), x + ' != ' + y);

// photon energy of 500 nm light is about 2.48 eV
close(P.photonEnergyFromWavelengthEv(500), 2.4797, 0.001);
a.ok(Math.abs(P.photonFrequency(500) / (P.C / 500e-9) - 1) < 1e-12);
close(P.photonEnergyEv(P.photonFrequency(500)), P.photonEnergyFromWavelengthEv(500), 1e-9);
// energy is proportional to frequency
close(P.photonEnergyEv(2e14), 2 * P.photonEnergyEv(1e14), 1e-9);

// photoelectric effect: sodium work function 2.28 eV, 500 nm light
let r = P.photoelectric(P.photonFrequency(500), 2.28);
a.strictEqual(r.emits, true);
close(r.keMaxEv, 2.4797 - 2.28, 0.002);
close(r.thresholdNm, 1240 / 2.28, 3);
// below the threshold nothing is emitted
r = P.photoelectric(P.photonFrequency(700), 2.28);
a.strictEqual(r.emits, false);
a.strictEqual(r.stoppingVoltage, 0);
// exactly at the threshold the kinetic energy is zero
r = P.photoelectric(P.photoelectric(1, 2.28).thresholdHz, 2.28);
close(r.keMaxEv, 0, 1e-9);

// de Broglie
close(P.deBroglie(1e-3, 100), P.H / 0.1);
close(P.electronWavelength(1e6), P.H / (P.ME * 1e6));
// faster means shorter wavelength
a.ok(P.electronWavelength(2e6) < P.electronWavelength(1e6));

// decay: after one half life half remains, after two a quarter
let d = P.decay(100, 10, 10);
close(d.remaining, 50); close(d.decayed, 50); close(d.fraction, 0.5);
d = P.decay(100, 10, 20);
close(d.remaining, 25); close(d.halfLives, 2);
// half life recovered from counts
close(P.halfLifeFromCounts(100, 25, 20), 10, 1e-9);
close(P.halfLifeFromCounts(100, 50, 7), 7, 1e-9);
close(P.halfLifeFromCounts(1e6, 125000, 30), 10, 1e-9);

// validation
a.throws(() => P.photonEnergy(0));
a.throws(() => P.photoelectric(0, 2));
a.throws(() => P.photoelectric(1e15, 0));
a.throws(() => P.decay(100, 0, 5));
a.throws(() => P.decay(100, 10, -1));
a.throws(() => P.halfLifeFromCounts(100, 800, 15));
a.throws(() => P.halfLifeFromCounts(100, 100, 15));

// random: decay never goes negative, halving is consistent, photon energy scales
let seed = 88;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let i = 0; i < 500; i++) {
  const n0 = 1 + rnd() * 1e6, T = 0.1 + rnd() * 100, t = rnd() * 500;
  const out = P.decay(n0, T, t);
  a.ok(out.remaining > 0 && out.remaining <= n0);
  close(P.decay(n0, T, t + T).remaining, out.remaining / 2, 1e-9);
  close(out.fraction + out.decayed / n0, 1, 1e-12);
  const f = 1e13 + rnd() * 1e15;
  close(P.photonEnergyEv(2 * f), 2 * P.photonEnergyEv(f), 1e-9);
  const W = 0.5 + rnd() * 5;
  const pe = P.photoelectric(P.photoelectric(1, W).thresholdHz * 1.5, W);
  a.strictEqual(pe.emits, true);
  close(pe.keMaxEv, 0.5 * W, 1e-9);
  a.ok(P.deBroglie(1e-30 + rnd() * 1e-27, 1e5 + rnd() * 1e6) > 0);
}
console.log('modern physics tests passed (500 random cases)');
