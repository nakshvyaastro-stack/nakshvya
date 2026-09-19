# Astrotalk Testing & Audit Invariants Specification

## 1. Test Suite Architecture

```
/tests
  ├── golden/         # Golden birth chart fixtures with verified Lahiri positions
  ├── boundary/       # 0°, 30°, 360° boundary degree test cases
  └── invariants/     # Astronomical & Shastric invariant assertions
```

## 2. Mandatory Audit Invariants

- **INV-001 (Degree Normalization)**: All planetary longitudes $\lambda \in [0^{\circ}, 360^{\circ})$.
- **INV-002 (Lagna Monotonicity)**: Sidereal Lagna advances approx. $1^{\circ}$ every 4 minutes.
- **INV-003 (Kuja Dosha Cancellation)**: If Mars is in House 8 in Taurus or Sagittarius, or aspected by Jupiter, `isManglik` MUST evaluate to `false` and `isCancelled` MUST evaluate to `true`.
- **INV-004 (Sade Sati Transit Accuracy)**: Saturn transit in 12th, 1st, or 2nd sign from Moon rashi strictly triggers Sade Sati.
- **INV-005 (Vimshottari Sum)**: The sum of all 9 Mahadasha durations equals exactly 120 solar years.

## 3. Automated Test Execution
Run test suite using:
```bash
npx tsc --noEmit
npm run test # or npx tsx test_production.cjs
```
