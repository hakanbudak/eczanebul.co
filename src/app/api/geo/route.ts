import { NextRequest, NextResponse } from "next/server";

/**
 * The visitor's province from Vercel's IP geolocation headers, for a starting city when the
 * browser gives no location. Turkish ISO 3166-2 region codes are plate numbers (TR-34 is
 * Istanbul). Nothing is stored; the answer is never cached.
 */
export function GET(request: NextRequest) {
    const country = request.headers.get("x-vercel-ip-country");
    const region = Number(request.headers.get("x-vercel-ip-country-region"));
    const plate = country === "TR" && Number.isInteger(region) && region >= 1 && region <= 81 ? region : null;
    return NextResponse.json({ plate }, { headers: { "Cache-Control": "private, no-store" } });
}
