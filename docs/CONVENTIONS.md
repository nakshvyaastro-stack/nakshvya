# Astrotalk Mathematical & Astronomical Conventions

## 1. Coordinate Systems & Units
- **Zodiac System**: Sidereal (Nirayana) with Lahiri (Chitrapaksha) Ayanamsha as canonical default.
- **Longitude Range**: Continuous internal degrees $[0^{\circ}, 360^{\circ})$. All degree arithmetic must automatically modulo $360^{\circ}$ using normalized degrees:
  $$\lambda_{\text{normalized}} = (\lambda \pmod{360} + 360) \pmod{360}$$
- **Time Representation**:
  - Internal: Julian Day Number (UT1/TDB) in double precision (`number` in TS / 64-bit float).
  - External: ISO-8601 UTC timestamp strings e.g. `2005-11-27T04:00:00+05:30`.
- **Geographic Coordinates**:
  - Latitude $\phi \in [-90.0^{\circ}, +90.0^{\circ}]$ (North positive, South negative).
  - Longitude $\lambda_{\text{geo}} \in [-180.0^{\circ}, +180.0^{\circ}]$ (East positive, West negative).

## 2. Astronomical Constants & Baseline Ephemeris
- **Lahiri Ayanamsha Baseline**:
  $$\text{Ayanamsha}(J2000.0) = 23^{\circ} 51' 25.53" = 23.85709167^{\circ}$$
  Precession rate: $50.290966" / \text{year} = 0.013969713^{\circ} / \text{year}$.
- **Nakshatra Segment**:
  $$\text{Span}_{\text{Nakshatra}} = \frac{360^{\circ}}{27} = 13^{\circ} 20' = 13.333333333333334^{\circ}$$
- **Nakshatra Pada Segment**:
  $$\text{Span}_{\text{Pada}} = \frac{13^{\circ} 20'}{4} = 3^{\circ} 20' = 3.3333333333333335^{\circ}$$
- **Rashi Segment**:
  $$\text{Span}_{\text{Rashi}} = \frac{360^{\circ}}{12} = 30^{\circ}$$

## 3. Precision & Rounding Rules
- **Internal Calculations**: Full 64-bit IEEE 754 floating point precision (approx. 15-17 significant decimal digits). No premature rounding during intermediate calculations.
- **Display Formatted Strings**:
  - Degrees, Minutes, Seconds: $DD^{\circ}\, MM'\, SS"$ (e.g. `13° 55′ 41″`).
  - Guna Scores: Rounded to 1 decimal place (e.g., `28.5 / 36`).
