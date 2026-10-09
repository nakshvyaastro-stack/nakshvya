import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { dbConnect, isDbConnected } from "@/src/lib/db/server";
import { calculateVedicChartV1 } from "@/src/lib/vedicEngine/calculationEngine";
import { KundliRecordModel } from "@/src/lib/db/models";
import { notifyTrafficEvent, notifyCriticalSystemIssue } from "@/src/lib/telegram";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await dbConnect();
    if (isDbConnected()) {
      const records = await KundliRecordModel.find({ userId })
        .sort({ createdAt: -1 })
        .limit(20)
        .lean();
      return NextResponse.json({ records, success: true });
    }
    return NextResponse.json({ records: [], success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// City coordinates database for India & major locations
const CITY_COORDINATES: Record<string, { lat: number; lon: number }> = {
  delhi: { lat: 28.6139, lon: 77.209 },
  "new delhi": { lat: 28.6139, lon: 77.209 },
  mumbai: { lat: 19.076, lon: 72.8777 },
  bengaluru: { lat: 12.9716, lon: 77.5946 },
  bangalore: { lat: 12.9716, lon: 77.5946 },
  varanasi: { lat: 25.3176, lon: 82.9739 },
  kolkata: { lat: 22.5726, lon: 88.3639 },
  chennai: { lat: 13.0827, lon: 80.2707 },
  hyderabad: { lat: 17.385, lon: 78.4867 },
  pune: { lat: 18.5204, lon: 73.8567 },
  ahmedabad: { lat: 23.0225, lon: 72.5714 },
  jaipur: { lat: 26.9124, lon: 75.7873 },
  lucknow: { lat: 26.8467, lon: 80.9462 },
  kanpur: { lat: 26.4499, lon: 80.3319 },
  patna: { lat: 25.5941, lon: 85.1376 },
};

function parseTimeString(timeStr?: string): { hour: number; minute: number } {
  if (!timeStr) return { hour: 12, minute: 0 };
  const clean = timeStr.trim().toLowerCase();
  const isPM = clean.includes("pm");
  const isAM = clean.includes("am");
  const numbers = clean.replace(/[^0-9:]/g, "").split(":");
  let hour = parseInt(numbers[0] || "12", 10);
  const minute = parseInt(numbers[1] || "0", 10);
  if (isPM && hour < 12) hour += 12;
  if (isAM && hour === 12) hour = 0;
  return { hour, minute };
}

export async function POST(request: NextRequest) {
  try {
    let authUserId: string | null = null;
    try {
      const authRes = await auth();
      authUserId = authRes.userId;
    } catch {}

    await dbConnect();

    const body = await request.json();
    const { name, dob } = body;
    const tob = body.tob || body.time || body.birthTime || "12:00 PM";
    const pob = body.pob || body.place || body.birthPlace || "New Delhi, India";
    const finalUserId = authUserId || body.userId || "default_user";

    if (!name || !dob) {
      return NextResponse.json(
        { error: "Name and Date of Birth required" },
        { status: 400 }
      );
    }

    let year = 1998;
    let month = 5;
    let day = 15;
    if (typeof dob === "string" && dob.includes("-")) {
      const parts = dob.split("-").map((p) => parseInt(p, 10));
      if (parts.length === 3) {
        year = parts[0] || 1998;
        month = parts[1] || 5;
        day = parts[2] || 15;
      }
    } else {
      const birthDate = new Date(dob);
      day = birthDate.getDate() || 15;
      month = birthDate.getMonth() + 1;
      year = birthDate.getFullYear() || 1998;
    }
    const { hour, minute } = parseTimeString(tob);

    const cityKey = (pob || "Delhi").toLowerCase().trim();
    let matchedCoords =
      Object.entries(CITY_COORDINATES).find(([k]) => cityKey.includes(k))?.[1];

    if (!matchedCoords && pob) {
      // Fallback to free Geocoding (Nominatim) for precision
      try {
        const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(pob)}&format=json&limit=1`, {
          headers: {
            "User-Agent": "Astroguru-Vedic-App/1.0"
          }
        });
        const geoData = await geoRes.json();
        if (geoData && geoData.length > 0) {
          matchedCoords = {
            lat: parseFloat(geoData[0].lat),
            lon: parseFloat(geoData[0].lon),
          };
        }
      } catch (e) {
        console.warn("[Geocoding] Nominatim failed for", pob);
      }
    }

    if (!matchedCoords) {
      matchedCoords = { lat: 28.6139, lon: 77.209 }; // Default to Delhi
    }

    const chartV1 = calculateVedicChartV1({
      name,
      year,
      month,
      day,
      hour,
      minute,
      latitude: matchedCoords.lat,
      longitude: matchedCoords.lon,
      timezoneOffsetHours: 5.5,
      cityName: pob || "New Delhi, India",
    });

    const moon = chartV1.planets.find((p) => p.name === "Moon")!;

    const luckyGemstone =
      chartV1.lagna.element === "Fire"
        ? "Ruby (Manikya) / Yellow Sapphire (Pukhraj)"
        : chartV1.lagna.element === "Earth"
        ? "Emerald (Panna) / Blue Sapphire"
        : chartV1.lagna.element === "Air"
        ? "Diamond / Opal"
        : "Pearl (Moti) / Red Coral";

    const luckyColor =
      chartV1.lagna.element === "Fire"
        ? "Saffron & Crimson"
        : chartV1.lagna.element === "Earth"
        ? "Emerald Green & Earthy Ochre"
        : chartV1.lagna.element === "Air"
        ? "Sky Blue & Silver"
        : "Pure White & Pearl";

    const luckyNumber = ((day + month) % 9) + 1;

    const formattedHouses = chartV1.houses.map((h) => ({
      house: h.house,
      sign: h.sign,
      signLord: h.signLord,
      planets: h.occupantPlanets.map((p) => p.split(" ")[0]),
      aspectedBy: h.aspectedByPlanets.map((p) => p.split(" ")[0]),
      significations: h.significations,
    }));

    // Non-blocking DB persistence
    if (isDbConnected()) {
      KundliRecordModel.create({
        userId: finalUserId,
        name,
        dob,
        tob: tob || "12:00 PM",
        pob: pob || "New Delhi, India",
        chartV1,
        provenance: chartV1.provenance,
      }).catch((e: any) =>
        console.warn("[MongoDB] Kundli persist notice:", e.message)
      );
    }

    // Dispatch Telegram Traffic Alert
    await notifyTrafficEvent({
      eventType: "NEW_KUNDLI",
      title: "New Janam Kundli Generated",
      details: {
        name,
        lagna: `${chartV1.lagna.rashi} (${chartV1.lagna.formattedDegree})`,
        moonSign: `${moon.rashi} (${moon.formattedDegree})`,
        nakshatra: `${moon.nakshatra} (Pada ${moon.pada})`,
        dasha: `${chartV1.dasha.currentMahadasha} Mahadasha`,
        birthPlace: pob || "India",
      },
    }).catch(() => {});

    return NextResponse.json({
      name,
      dob,
      tob: tob || "12:00 PM",
      pob: pob || "New Delhi, India",
      lagna: `${chartV1.lagna.rashi} (${chartV1.lagna.formattedDegree})`,
      lagnaLord: chartV1.lagna.rashiLord,
      element: chartV1.lagna.element,
      moonSign: `${moon.rashi} (${moon.formattedDegree})`,
      nakshatra: moon.nakshatra,
      nakshatraPada: moon.pada,
      nakshatraLord: moon.nakshatraLord,
      isManglik: chartV1.manglikStatus.isManglik,
      currentDasha: `${chartV1.dasha.currentMahadasha} Mahadasha`,
      currentAntardasha: chartV1.dasha.currentAntardasha,
      currentPratyantardasha: chartV1.dasha.currentPratyantardasha,
      luckyGemstone,
      luckyNumber,
      luckyColor,
      houses: formattedHouses,
      summary: chartV1.summary,
      chartV1,
      planetsDetailed: chartV1.planets,
      lagnaDetailed: chartV1.lagna,
      dashaTree: chartV1.dasha,
      provenance: chartV1.provenance,
    });
  } catch (error: any) {
    console.error("Kundli API error:", error);
    notifyCriticalSystemIssue({
      module: "Kundli Calculation API",
      error: error.message || String(error),
    });
    return NextResponse.json(
      { error: "Calculation failure", details: error.message },
      { status: 500 }
    );
  }
}
