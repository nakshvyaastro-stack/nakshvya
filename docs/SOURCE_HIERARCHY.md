# Astrotalk Source Hierarchy & Knowledge Provenance

## 1. The 3-Layer System Stack

```
┌─────────────────────────────────────────────────────────┐
│ Layer 1: Astronomical & Ephemeris Engine (Swiss Eph)    │
│ - Physical planetary longitudes, JD, Sidereal Lagna     │
├─────────────────────────────────────────────────────────┤
│ Layer 2: Classical Jyotish Rules & Primary Texts        │
│ - BPHS, Phaladeepika, Saravali, Muhurta Chintamani      │
├─────────────────────────────────────────────────────────┤
│ Layer 3: Calculation Bible & Implementation Spec        │
│ - CALCULATION_BIBLE.md, Unit Tests, Audit Invariants   │
└─────────────────────────────────────────────────────────┘
```

## 2. Canonical Classical Text Rankings

When rules conflict between traditions, Astrotalk enforces the following priority hierarchy:

1. **Brihat Parashara Hora Shastra (BPHS)** — Maharishi Parashara  
   *Authority*: Primary foundation for Parashari Hora, Graha Drishti, Vimshottari Dasha, Varga division, and Kuja Dosha fundamentals.
2. **Phaladeepika** — Mantreswara  
   *Authority*: Planetary dignities, Yogas, Bhava Phala, Gochar (transit) rules, and Ashtakavarga applications.
3. **Saravali** — Kalyana Varma  
   *Authority*: Detailed planetary combinations, Rashi & Bhava placements, and Rashi Drishti.
4. **Muhurta Chintamani** — Rama Daivajna  
   *Authority*: Kuja Dosha Bhanga (Cancellation) slokas, Panchanga (Tithi, Nakshatra, Yoga, Karana), and Ashta Koota Matching rules.
5. **Jataka Parijata** — Vaidyanatha Dikshita & **Sarvartha Chintamani** — Venkatesha  
   *Authority*: Advanced Yogas, Rajayogas, and Dasha Phala nuances.
6. **Jaimini Sutras** — Maharishi Jaimini  
   *Authority*: Chara Karakas, Arudha Padas, and Chara Dasha.

## 3. Provenance Data Structure Requirement

Every calculated entity must carry an immutable `ProvenanceRecord`:

```typescript
export type ProvenanceRecord = {
  engine: "astroguru-calculation-engine";
  engineVersion: "1.0.0";
  ayanamsa: "LAHIRI";
  ayanamsaValue: number;
  julianDate: number;
  utcIso: string;
  coordinates: {
    latitude: number;
    longitude: number;
    timezone: string;
  };
  auditStatus?: "VERIFIED" | "UNVERIFIED";
};
```
