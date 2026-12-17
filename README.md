<!-- ak-author -->
<p align="center">
  <a href="https://eng-amer-karim.vercel.app"><img src="author.png" width="88" height="88" alt="Eng. Amer Karim"></a><br>
  <a href="https://eng-amer-karim.vercel.app"><b>Eng. Amer Karim</b> — Senior 2027 · One Day or Day One</a>
</p>

---

# Amer Karim Modern Physics Calculator

Modern physics for secondary-school students: the photoelectric effect, photon energy from wavelength, the de Broglie wavelength, and radioactive decay with half-life.

## What it does

- **Photoelectric effect:** the photon energy `hf` in eV next to the work function, the maximum kinetic energy `KEmax = hf − W`, the stopping voltage, and the threshold frequency and wavelength. It says plainly when no emission happens because the photon energy is below the work function.
- **Photon from wavelength:** `E = hc/λ` in eV and joules, the frequency, and which band the wavelength falls in (X-ray, ultraviolet, visible, infrared, radio).
- **de Broglie wavelength:** `λ = h/(m v)` for an electron, a proton, or a custom mass, in metres and nanometres.
- **Radioactive decay:** `N = N0 (1/2)^(t/T)`, how much decayed, the number of half-lives and the fraction left, plus half-life worked backwards from two counts.

## Files

| File | Purpose |
|---|---|
| `index.html` | the page (Arabic, right to left) |
| `lib.js` | the physics: photons, photoelectric effect, de Broglie, decay |
| `test.js` | Node tests: known values plus 500 random cases |

## Tests

```
node test.js
```

Checks Planck's relation, photon energies at known wavelengths (500 nm gives about 2.48 eV), the photoelectric threshold for sodium (2.28 eV gives about 544 nm), the stopping voltage, that no electrons are emitted below threshold, the de Broglie wavelength of an electron at 10⁶ m/s, decay after whole and fractional half-lives, the half-life recovered from two counts, and the validation errors. Then 500 random cases check that the photon energy rises with frequency, that KEmax is `hf − W` exactly, that the threshold wavelength matches `c/f0`, that decay is monotonic and halves every half-life, and that `halfLifeFromCounts` inverts `decay`.

## Live

https://amerkarim114-hab.github.io/Amer-Karim-Modern-Physics-Calculator/

## Author

Amer Karim. Unofficial student tool.
