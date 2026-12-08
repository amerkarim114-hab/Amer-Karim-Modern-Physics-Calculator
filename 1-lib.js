// Amer Karim Modern Physics Calculator - photoelectric effect, de Broglie, radioactive decay (no DOM, SI)
(function (root) {
  'use strict';
  var H = 6.62607015e-34;      // Planck constant, J s
  var C = 299792458;           // speed of light, m/s
  var E = 1.602176634e-19;     // electron volt in joules
  var ME = 9.1093837015e-31;   // electron mass, kg

  function pos(v, name) {
    var n = Number(v);
    if (!isFinite(n) || n <= 0) throw new Error(name + ': لازم يكون أكبر من صفر');
    return n;
  }
  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ': مش رقم صحيح');
    return n;
  }

  function photonEnergy(f) { return H * pos(f, 'f'); }
  function photonEnergyEv(f) { return H * pos(f, 'f') / E; }
  function photonFrequency(wavelengthNm) { return C / (pos(wavelengthNm, 'الطول الموجي') * 1e-9); }
  function photonEnergyFromWavelengthEv(wavelengthNm) {
    return H * C / (pos(wavelengthNm, 'الطول الموجي') * 1e-9) / E;
  }

  // Photoelectric effect: KEmax = hf - W, threshold f0 = W/h
  function photoelectric(frequency, workFunctionEv) {
    var f = pos(frequency, 'f');
    var W = pos(workFunctionEv, 'دالة الشغل');
    var hf = H * f / E;
    var ke = hf - W;
    var f0 = W * E / H;
    return {
      hfEv: hf, workEv: W, keMaxEv: ke,
      thresholdHz: f0,
      thresholdMeters: C / f0,
      thresholdNm: (C / f0) * 1e9,
      emits: ke > 0,
      stoppingVoltage: ke > 0 ? ke : 0
    };
  }

  // de Broglie wavelength in metres
  function deBroglie(mass, speed) {
    return H / (pos(mass, 'الكتلة') * pos(speed, 'السرعة'));
  }
  function electronWavelength(speed) { return H / (ME * pos(speed, 'السرعة')); }

  // Radioactive decay: N = N0 (1/2)^(t/T), activity A = A0 (1/2)^(t/T)
  function decay(initial, halfLife, time) {
    initial = real(initial, 'الكمية الابتدائية');
    halfLife = pos(halfLife, 'عمر النصف');
    time = real(time, 'الزمن');
    if (time < 0) throw new Error('الزمن لازم يكون موجبًا');
    var remaining = initial * Math.pow(0.5, time / halfLife);
    return { remaining: remaining, decayed: initial - remaining, halfLives: time / halfLife, fraction: remaining / initial };
  }

  function halfLifeFromCounts(n0, nt, time) {
    n0 = pos(n0, 'N0'); nt = pos(nt, 'N'); time = pos(time, 't');
    if (nt >= n0) throw new Error('N لازم يكون أصغر من N0');
    return time * Math.LN2 / Math.log(n0 / nt);
  }

  var api = {
    H: H, C: C, E: E, ME: ME,
    photonEnergy: photonEnergy, photonEnergyEv: photonEnergyEv, photonFrequency: photonFrequency,
    photonEnergyFromWavelengthEv: photonEnergyFromWavelengthEv, photoelectric: photoelectric,
    deBroglie: deBroglie, electronWavelength: electronWavelength, decay: decay, halfLifeFromCounts: halfLifeFromCounts
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.ModernCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
