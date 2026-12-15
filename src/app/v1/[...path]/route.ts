import { NextRequest, NextResponse } from "next/server";
import { EZB_API_BASE_URL } from "@/services/api";

// The browser's calls to the eczanebul API come through here so the token stays on the server.
// Only the read endpoints the site uses are forwarded.
const ALLOWED = [
    /^duty-pharmacies$/,
    /^duty-pharmacies\/nearby$/,
    /^pharmacies\/\d+$/,
    /^provinces(\/\d+\/districts)?$/,
];

export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
    const { path } = await params;
    const pathStr = path.join("/").replace(/\/+$/, "");
    if (!ALLOWED.some((re) => re.test(pathStr))) {
        return NextResponse.json({ error: { code: "not_found", message: "Not found" } }, { status: 404 });
    }

    const token = process.env.EZB_API_TOKEN;
    if (!token) {
        return NextResponse.json(
            { error: { code: "not_configured", message: "API token is not configured" } },
            { status: 503 }
        );
    }

    const searchParams = request.nextUrl.searchParams.toString();
    const url = `${EZB_API_BASE_URL}/v1/${pathStr}${searchParams ? `?${searchParams}` : ""}`;

    try {
        const response = await fetch(url, {
            headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
            cache: "no-store",
            signal: AbortSignal.timeout(15000),
        });
        const data = await response.json();
        return NextResponse.json(data, { status: response.status });
    } catch {
        return NextResponse.json(
            { error: { code: "upstream_unavailable", message: "API is unavailable" } },
            { status: 502 }
        );
    }
}
