# Astrotalk Master Calculation Bible (v1.0.0)

> **Golden Architectural Axioms**:
> 1. **LLM should NEVER calculate.**
> 2. **RAG should NEVER be the source of numerical truth.**
> 3. **Rule Engine should NEVER invent rules.**
> 4. **Calculation Engine should NEVER interpret.**
> 5. **Every interpretation MUST point backwards to calculations + rules + sources.**

---

## 1. System Architecture & Information Pipeline

```
BIRTH DATA (Date, Local Time, Lat, Lon, TZ)
                     │
                     ▼
             ┌──────────────┐
             │ EPHEMERIS    │ (Swiss Ephemeris / WASM / C++)
             │ ENGINE       │
             └──────┬───────┘
                    │
                    ▼
             PLANETARY FACTS (Julian Day, Sidereal Longitudes)
                    │
          ┌─────────┼─────────┐
          ▼         ▼         ▼
       RASHI     NAKSHATRA   LAGNA
          │         │         │
          └─────────┼─────────┘
                    ▼
             DERIVED FACTS
                    │
       ┌────────────┼────────────┐
       ▼            ▼            ▼
     DASHA        DRISHTI      VARGA (D1..D60)
       │            │            │
       └────────────┼────────────┘
                    ▼
               RULE ENGINE (Deterministic Matches)
                    │
                    ▼
              EVIDENCE GRAPH (FactChecker + Provenance)
                    │
                    ▼
              LLM SYNTHESIS (Natural Language Polish Only)
                    │
                    ▼
             EXPLAINABLE ANSWER + [PROV-AUDIT-LINK]
```

---

## 2. Convention Registry Schema

Because Jyotish traditions differ across schools (e.g. Rahu/Ketu True vs Mean Nodes, Whole-Sign vs Placidus Houses, Amanta vs Purnimanta Panchanga), Astrotalk enforces a **Convention Registry** attached to every single chart calculation:

```json
{
  "calculationStandard": {
    "ayanamsa": "LAHIRI",
    "nodeType": "TRUE",
    "houseSystem": "WHOLE_SIGN",
    "dashaSystem": "VIMSHOTTARI",
    "aspectSystem": "PARASHARI",
    "vargaConvention": "PARASHARI_STANDARD",
    "panchangaMonth": "AMANTA"
  }
}
```

Every derived result item stores provenance:
```json
{
  "value": "Purva Phalguni",
  "convention": "NAKSHATRA_27_LAHIRI_V1",
  "engineVersion": "1.0.0",
  "sourceRefs": ["BPHS Ch. 3 Sloka 12"],
  "inputs": { "longitude": 133.814396 },
  "formula": "floor(longitude / 13.333333)"
}
```

---

## 3. Mathematical Foundations & Canonical Formulas

### 3.1 Local Birth Time to UTC
$$UTC = \text{LocalTime} - \text{UTCOffset}$$
DST-aware timezone resolution via IANA timezone database (e.g., `Asia/Kolkata` = $+05:30$).

### 3.2 Astronomical Julian Day ($JD_{\text{UT}}$)
For Gregorian calendar ($Y, M, D$):
$$a = \left\lfloor\frac{14-M}{12}\right\rfloor, \quad y = Y + 4800 - a, \quad m = M + 12a - 3$$
$$JD_0 = D + \left\lfloor\frac{153m+2}{5}\right\rfloor + 365y + \left\lfloor\frac{y}{4}\right\rfloor - \left\lfloor\frac{y}{100}\right\rfloor + \left\lfloor\frac{y}{400}\right\rfloor - 32045$$
$$JD_{\text{UT}} = JD_0 + \frac{\text{hour} + \text{minute}/60 + \text{second}/3600 - 12}{24}$$

### 3.3 Chitrapaksha Lahiri Ayanamsha & Sidereal Conversion
$$\lambda_{\text{sidereal}} = (\lambda_{\text{tropical}} - Ayanamsa) \pmod{360^{\circ}}$$
*Ayanamsha at $J2000.0 = 23.85709167^{\circ}$ with precession $50.290966"/\text{year}$.*

### 3.4 Rashi Calculation
$$RashiIndex = \left\lfloor\frac{\lambda_{\text{sidereal}}}{30^{\circ}}\right\rfloor \in [0, 11]$$
$$\lambda_{\text{rashi}} = \lambda_{\text{sidereal}} \bmod 30^{\circ}$$

### 3.5 Nakshatra & Pada Calculation
$$NakshatraIndex = \left\lfloor\frac{\lambda_{\text{sidereal}}}{13^{\circ} 20'}\right\rfloor = \left\lfloor\frac{\lambda_{\text{sidereal}}}{13.333333333333334^{\circ}}\right\rfloor \in [0, 26]$$
$$NakshatraRelative = \lambda_{\text{sidereal}} \bmod 13.333333333333334^{\circ}$$
$$Pada = \left\lfloor\frac{NakshatraRelative}{3.3333333333333335^{\circ}}\right\rfloor + 1 \in [1, 4]$$

### 3.6 Lagna (Sidereal Ascendant)
$$Lagna = \text{Ecliptic longitude of eastern horizon} = \text{RAMC} + \text{Local Sidereal Time corrections} - \text{Ayanamsa}$$
Whole Sign House Mapping:
$$HouseIndex = ((SignIndex - LagnaSignIndex + 12) \bmod 12) + 1 \in [1, 12]$$

### 3.7 Vimshottari Dasha & Sub-Periods
Total Cycle = $120\text{ Solar Years}$.
Sequence & Years: Ketu (7), Venus (20), Sun (6), Moon (10), Mars (7), Rahu (18), Jupiter (16), Saturn (19), Mercury (17).

Remaining Dasha of Birth Nakshatra Lord:
$$p = \frac{NakshatraRelative}{13^{\circ} 20'}, \quad r = 1 - p, \quad RemainingYears = r \times FullDashaYears$$

Antardasha ($AD$) of planet $B$ in Mahadasha ($MD$) of planet $A$:
$$AD_{\text{years}} = \frac{MD_{\text{years}} \times B_{\text{years}}}{120}$$

Pratyantardasha ($PD$) of planet $C$ in $AD$:
$$PD_{\text{years}} = \frac{AD_{\text{years}} \times C_{\text{years}}}{120}$$

### 3.8 Panchanga Determinants
1. **Tithi**:
   $$ elongation = (\lambda_{\text{Moon}} - \lambda_{\text{Sun}}) \pmod{360^{\circ}}$$
   $$TithiIndex = \left\lfloor\frac{elongation}{12^{\circ}}\right\rfloor + 1 \in [1, 30]$$
2. **Yoga**:
   $$sum = (\lambda_{\text{Sun}} + \lambda_{\text{Moon}}) \pmod{360^{\circ}}$$
   $$YogaIndex = \left\lfloor\frac{sum}{13.333333333333334^{\circ}}\right\rfloor + 1 \in [1, 27]$$
3. **Karana (Half-Tithi)**:
   $$KaranaIndex = \left\lfloor\frac{elongation}{6^{\circ}}\right\rfloor + 1 \in [1, 60]$$

---

## 4. Boundary Root-Finding Engine Spec (Brent's Method)

For precise event timestamps (Tithi end time, Nakshatra transition, Dasha boundary), Astrotalk uses numerical root-finding on continuous astronomical functions:
$$f(t) = \text{TargetAngle} - \text{ActualAngle}(t) = 0$$
Using **Brent's Method** (combining bisection, secant, and inverse quadratic interpolation) over the interval $[t_0, t_0 + 24\text{h}]$, solving to a precision of $\pm 0.1\text{ second}$.

---

## 5. Master Checklist of 100+ Calculation Modules

### Phase 1: Astronomical & Ephemeris Core (Modules 1 - 15)
- [x] **MOD-001**: Julian Day Number (UT1/TDB) Calculation
- [x] **MOD-002**: Greenwich Mean Sidereal Time (GMST) & Local Sidereal Time (LST)
- [x] **MOD-003**: Obliquity of the Ecliptic ($\epsilon$) & Nutation Correction
- [x] **MOD-004**: True Sidereal Ascendant (Lagna) Calculation
- [x] **MOD-005**: Chitrapaksha Lahiri Ayanamsha Exact Formula
- [x] **MOD-006**: Geocentric Planetary Tropical Longitudes (9 Grahas)
- [x] **MOD-007**: Sidereal Conversion ($\lambda_{\text{sidereal}} = \lambda_{\text{tropical}} - \text{Ayanamsha}$)
- [x] **MOD-008**: Nakshatra & Pada Mapping ($13^{\circ} 20'$ & $3^{\circ} 20'$)
- [x] **MOD-009**: Planet Speed & Retrograde Motion Matrix (`isRetrograde`)
- [x] **MOD-010**: Planet Dignity Evaluator (Exalted, Own, Friendly, Neutral, Enemy, Debilitated)
- [x] **MOD-011**: Parashari Full & Special Graha Drishti (Aspects)
- [x] **MOD-012**: Equal Whole-Sign House System (Rashi Bhava System)
- [x] **MOD-013**: Shripati / Placidus House Cusp System (Bhava Chalit)
- [x] **MOD-014**: Combustion (Kop/Mudhata) Distance Matrix vs Sun
- [x] **MOD-015**: Planetary War (Graha Yuddha) Evaluator

### Phase 2: Vimshottari & Special Dasha Systems (Modules 16 - 25)
- [x] **MOD-016**: Nakshatra Lord & Balance of First Dasha Formula
- [x] **MOD-017**: Vimshottari Mahadasha Duration Tree (120-Year Cycle)
- [x] **MOD-018**: Vimshottari Antardasha Calculation
- [x] **MOD-019**: Vimshottari Pratyantardasha Calculation
- [x] **MOD-020**: Vimshottari Sookshma & Prana Dasha Calculation
- [ ] **MOD-021**: Ashtottari Dasha Tree (108-Year Cycle)
- [ ] **MOD-022**: Yogini Dasha Tree (36-Year Cycle)
- [ ] **MOD-023**: Chara Dasha (Jaimini Rashi Dasha System)
- [ ] **MOD-024**: Dasha Balance Transits Overlay
- [x] **MOD-025**: Dasha Provenance Invariant Auditor

### Phase 3: Shodashvarga Division Engine (Modules 26 - 41)
- [x] **MOD-026**: D1 Rashi Chart
- [x] **MOD-027**: D2 Hora Chart (Parashari & Kasyapa methods)
- [x] **MOD-028**: D3 Drekkana Chart (Parashari, Somnath, & Jaimini)
- [x] **MOD-029**: D4 Chaturthamsha Chart
- [x] **MOD-030**: D7 Saptamsha Chart (Children & Progeny)
- [x] **MOD-031**: D9 Navamsha Chart (Dharma & Spouse - Standard Parashari)
- [x] **MOD-032**: D10 Dashamsha Chart (Career, Karma & Power)
- [x] **MOD-033**: D12 Dwadasamsha Chart (Parents & Ancestry)
- [x] **MOD-034**: D16 Shodashamsha Chart (Vehicles & Comforts)
- [x] **MOD-035**: D20 Vimshamsha Chart (Spiritual Progress)
- [x] **MOD-036**: D24 Siddhamsa / Chaturvimshamsha Chart (Education & Knowledge)
- [x] **MOD-037**: D27 Saptavimshamsha / Nakshatramsha Chart (Strengths & Weaknesses)
- [x] **MOD-038**: D30 Trimsamsha Chart (Misfortunes & Arishta)
- [x] **MOD-039**: D40 Khavedamsha Chart (Auspicious Effects)
- [x] **MOD-040**: D45 Akshavedamsha Chart (All General Matters)
- [x] **MOD-041**: D60 Shashtiamsha Chart (Past Life Karma & Core Root Destiny)

### Phase 4: Dosha & Gochar Dynamics (Modules 42 - 55)
- [x] **MOD-042**: Classical Kuja / Manglik Dosha Determinant (Houses 1, 4, 7, 8, 12)
- [x] **MOD-043**: Kuja Dosha Bhanga (Cancellation Axioms: Sign, Aspect, Dignity, Yogakaraka)
- [x] **MOD-044**: Shani Sade Sati 3-Phase Transit Engine (Rising, Peak, Setting)
- [x] **MOD-045**: Shani Dhaiya 4th & 8th Transit Engine
- [x] **MOD-046**: Kaal Sarp Yoga Evaluator (Anant, Kulik, Vasuki, Shankhpal, Padma, etc.)
- [x] **MOD-047**: Pitra Dosha Determinant (Sun-Rahu / Sun-Saturn 9th House afflictions)
- [x] **MOD-048**: Guru Chandal Yoga Evaluator (Jupiter-Rahu Conjunction/Aspect)
- [x] **MOD-049**: Eclipse Vulnerability (Grahan Yoga) Evaluator
- [x] **MOD-050**: Kemadruma Moon Isolation Yoga & Cancellation
- [x] **MOD-051**: Kendradhipati Dosha Evaluator
- [x] **MOD-052**: Badhaka & Badhakasthana Evaluator (Movable, Fixed, Dual Lagnas)
- [x] **MOD-053**: Maraka Bhavas & Marakesha Planetary Evaluator
- [x] **MOD-054**: Gandanta Point Audit (Rashi & Nakshatra Junctions)
- [x] **MOD-055**: Real-Time Planetary Transit (Gochar) vs Natal Planets Matrix

### Phase 5: Compatibility & Matchmaking (Ashta Koota 36 Gunas) (Modules 56 - 65)
- [x] **MOD-056**: Varna Koota (1 Point - Spiritual Compatibility)
- [x] **MOD-057**: Vashya Koota (2 Points - Mutual Attraction & Dominance)
- [x] **MOD-058**: Tara Koota (3 Points - Destiny & Longevity Harmony)
- [x] **MOD-059**: Yoni Koota (4 Points - Sexual & Physical Compatibility)
- [x] **MOD-060**: Graha Maitri Koota (5 Points - Psychological & Mental Friendship)
- [x] **MOD-061**: Gana Koota (6 Points - Temperament: Deva, Manushya, Rakshasa)
- [x] **MOD-062**: Bhakoot / Rashi Koota (7 Points - Emotional & Family Prosperity)
- [x] **MOD-063**: Nadi Koota (8 Points - Physiological & Genetic Health)
- [x] **MOD-064**: Ashta Koota Total Score Aggregator (0 to 36 Scale)
- [x] **MOD-065**: Mutual Manglik Compatibility & Cancellation Matrix

### Phase 6: Ashtakavarga System (Modules 66 - 75)
- [ ] **MOD-066**: Binnashtakavarga (BAV) for Sun (8 Contributor Grahas)
- [ ] **MOD-067**: Binnashtakavarga (BAV) for Moon
- [ ] **MOD-068**: Binnashtakavarga (BAV) for Mars
- [ ] **MOD-069**: Binnashtakavarga (BAV) for Mercury
- [ ] **MOD-070**: Binnashtakavarga (BAV) for Jupiter
- [ ] **MOD-071**: Binnashtakavarga (BAV) for Venus
- [ ] **MOD-072**: Binnashtakavarga (BAV) for Saturn
- [ ] **MOD-073**: Binnashtakavarga (BAV) for Lagna
- [ ] **MOD-074**: Sarvashtakavarga (SAV) 12-House Score Array Matrix
- [ ] **MOD-075**: Trikona & Ekadhipatya Shodhana (Ashtakavarga Reductions)

### Phase 7: Panchanga & Muhurta Engine (Modules 76 - 85)
- [x] **MOD-076**: Tithi Calculation ($\frac{\lambda_{\text{Moon}} - \lambda_{\text{Sun}}}{12^{\circ}}$) & Paksha
- [x] **MOD-077**: Nakshatra at Sunrise & Current Time
- [x] **MOD-078**: Yoga Calculation ($\frac{\lambda_{\text{Sun}} + \lambda_{\text{Moon}}}{13^{\circ} 20'}$) (27 Yogas)
- [x] **MOD-079**: Karana Calculation (Half Tithi - 60 Karanas / 11 Types)
- [x] **MOD-080**: Vaara (Solar Day of the Week)
- [x] **MOD-081**: Rahu Kaal Period Determination
- [x] **MOD-082**: Yamaganda & Gulika Kaal Determination
- [x] **MOD-083**: Abhijit Muhurta Window Engine
- [x] **MOD-084**: Choghadiya Muhurta Evaluator (Day & Night)
- [x] **MOD-085**: Hora (Planetary Hour) Calculation

### Phase 8: Jaimini System & Upagrahas (Modules 86 - 95)
- [ ] **MOD-086**: Jaimini 7 Chara Karakas (AK, AmK, BK, MK, PK, GK, DK)
- [ ] **MOD-087**: Jaimini 8 Chara Karakas (including Karakamsha)
- [ ] **MOD-088**: Arudha Lagna (AL) & Upapada Lagna (UL) Calculation
- [ ] **MOD-089**: Jaimini Rashi Drishti Matrix (Movable, Fixed, Dual signs)
- [ ] **MOD-090**: Upagrahas: Dhuma, Vyatipata, Parivesha, Indrachapa, Upaketu
- [ ] **MOD-091**: Kala Vora Upagrahas: Mandi & Gulika Precise Longitude
- [ ] **MOD-092**: Yamaghantaka, Ardhaprahara, & Kala Computation
- [ ] **MOD-093**: Sahams (Arabian Parts / Vedic Sahams: Punya, Vidya, Vivaha, etc.)
- [ ] **MOD-094**: Shadbala Engine (Stana, Dik, Kala, Cheshta, Naisargika, Drik Balas)
- [ ] **MOD-095**: Ishta & Kashta Phala Numerical Scores

### Phase 9: Yoga Synthesis Engine & Remedies (Modules 96 - 105)
- [x] **MOD-096**: Pancha Mahapurusha Yogas (Ruchaka, Bhadra, Hamsa, Malavya, Sasa)
- [x] **MOD-097**: Gaja Kesari Yoga & Sun Yogas (Vesi, Vosi, Ubhayachari)
- [x] **MOD-098**: Chandra Yogas (Sunapha, Anapha, Dhurdhura)
- [x] **MOD-099**: Raja Yogas & Dhan Yogas Matrix
- [x] **MOD-100**: Neechabhanga Raja Yoga (4-Criteria Audit)
- [x] **MOD-101**: Vipareeta Raja Yoga (Harsha, Sarala, Vimala)
- [x] **MOD-102**: Ratna Shastra (Gemstone Selection System based on Lagna & Functional Benefics)
- [x] **MOD-103**: Vedic Remedy Recommender (Mantra, Arghya, Daana, Stotram)
- [x] **MOD-104**: Fact-Checker Verification Graph & Rule Discrepancy Corrector
- [x] **MOD-105**: Golden Fixture Test Suite (Audit Verification Engine)

---

## 6. Audit Verification & Test Execution

Run full test suite:
```bash
npx tsc --noEmit
npm run test
```

