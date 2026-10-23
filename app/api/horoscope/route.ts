import { NextRequest, NextResponse } from "next/server";
import { calculateDailyHoroscope } from "@/src/lib/vedicEngine/dailyHoroscopeEngine";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const dateParam = searchParams.get("date");
    const rashiParam = searchParams.get("rashi");

    const targetDate = dateParam ? new Date(dateParam) : new Date();
    const validDate = isNaN(targetDate.getTime()) ? new Date() : targetDate;

    const horoscope = calculateDailyHoroscope(validDate);

    if (rashiParam) {
      // Find case-insensitive match for single rashi
      const matchedKey = Object.keys(horoscope.predictions).find(
        (key) => key.toLowerCase() === rashiParam.toLowerCase()
      );
      if (matchedKey) {
        return NextResponse.json({
          date: horoscope.date,
          isoDate: horoscope.isoDate,
          vaara: horoscope.vaara,
          transitingMoon: horoscope.transitingMoon,
          prediction: horoscope.predictions[matchedKey],
        });
      }
    }

    return NextResponse.json(horoscope);
  } catch (error) {
    console.error("Horoscope computation error:", error);
    return NextResponse.json(
      { error: "Failed to compute authentic daily horoscope" },
      { status: 500 }
    );
  }
}
