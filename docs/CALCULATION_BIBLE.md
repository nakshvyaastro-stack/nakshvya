# Astrotalk Master Calculation Bible (v1.0.0)

> **Execution Directive for AI Agents**: This document is the single source of truth for all Vedic astronomical, astrological, and predictive algorithms in Astrotalk. No LLM may guess or compute astronomical coordinates; all computations must originate from the deterministic C++ / WASM / TS ephemeris engine documented herein.

---

## Architecture Overview

```
                      +-----------------------------+
                      |   Birth Input Parameters    |
                      | (Date, Time, Lat, Lon, TZ)  |
                      +--------------+--------------+
                                     |
                                     v
                      +-----------------------------+
                      | Layer 1: Astronomical Core  |
                      |  (JD, Lahiri, Sidereal Lg)  |
                      +--------------+--------------+
                                     |
                                     v
                      +-----------------------------+
                      | Layer 2: Parashari Math Engine|
                      | (Rashi, Nakshatra, Bhavas)  |
                      +--------------+--------------+
                                     |
     +-------------------------------+-------------------------------+
     |                               |                               |
     v                               v                               v
+----+--------------------+   +------+-------------------+   +-------+--------------------+
| Module Group A: Vargas  |   | Module Group B: Dashas   |   | Module Group C: Doshas     |
| (D1, D9, D10..D60)      |   | (Vimshottari, Ashtottari)|   | (Manglik + Bhanga, Sade Sati)|
+-------------------------+   +--------------------------+   +----------------------------+
```

---

## Master Checklist of 100+ Calculation Modules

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

## Detailed Specification Format Example

### Module MOD-043: Kuja Dosha Bhanga (Manglik Cancellation Engine)

```yaml
id: MOD-043
name: Kuja Dosha Bhanga Evaluator
category: Doshas
purpose: Evaluate classical Parashari exemptions that neutralize Kuja/Manglik Dosha
inputs:
  mars: PlanetPosition
  lagna: LagnaPosition
  allPlanets: PlanetPosition[]
outputs:
  isManglik: boolean
  hasDoshaPlacement: boolean
  isCancelled: boolean
  cancellationReason: string | undefined
  reason: string
  factors: string[]
classical_source_refs:
  - BPHS Chapter 20 (Kuja Dosha Fundamentals)
  - Muhurta Chintamani (Astage cha vrishabhe dhane...)
  - Devakeralam / Chandra Kala Nadi
invariants:
  - If mars.house is in [1, 4, 7, 8, 12] AND mars.rashi is Taurus in House 8 => isCancelled MUST be true and isManglik MUST be false.
  - If lagna.rashi is Cancer or Leo => isCancelled MUST be true (Yogakaraka Mars).
  - If Jupiter aspects Mars => isCancelled MUST be true.
test_fixtures:
  - fixture_id: Golden-001-Sarthak
    dob: "2005-11-27T04:00:00+05:30"
    pob: "Amethi, UP"
    expected_result:
      isManglik: false
      isCancelled: true
      cancellationReason: "Mars in 8th house in Vrishabha cancels Kuja Dosha (\"Astage cha vrishabhe dhane\")."
```
