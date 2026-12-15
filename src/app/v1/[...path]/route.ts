import { NextRequest, NextResponse } from "next/server";
import { EZB_API_BASE_URL } from "@/services/api";

/**
 * The browser's duty-list calls come through here so the API token stays on the server.
 *
 * This is not a public API: it forwards only `duty-pharmacies` with the parameters the site
 * sends (validated and rebuilt), answers only same-site requests, limits each IP, and lets the
 * CDN cache each answer for a few minutes so repeated lists cost one API call.
 */

const CACHE_SECONDS = 300;
const PER_IP_PER_MINUTE = 60;

const DISTRICT_RE = /^[a-z0-9-]{1,64}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// best effort: one instance's memory, not shared between serverless instances
const hits = new Map<string, { count: number; resetAt: number }>();

function error(status: number, code: string, message: string, headers?: Record<string, string>) {
    return NextResponse.json({ error: { code, message } }, { status, headers });
}

function sameSite(request: NextRequest): boolean {
    const fetchSite = request.headers.get("sec-fetch-site");
    if (fetchSite) return fetchSite === "same-origin";
    // older browsers without Fetch Metadata: the referrer must be this site
    const referer = request.headers.get("referer");
    if (!referer) return false;
    try {
        return new URL(referer).host === (request.headers.get("host") ?? request.nextUrl.host);
    } catch {
        return false;
    }
}

function rateLimited(request: NextRequest): number | null {
    const ip = request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const now = Date.now();
    const entry = hits.get(ip);
    if (!entry || entry.resetAt <= now) {
        if (hits.size > 10000) hits.clear();
        hits.set(ip, { count: 1, resetAt: now + 60_000 });
        return null;
    }
    entry.count += 1;
    return entry.count > PER_IP_PER_MINUTE ? Math.ceil((entry.resetAt - now) / 1000) : null;
}

/** The query the site sends, rebuilt in a fixed order; null when anything else is in it. */
function dutyQuery(searchParams: URLSearchParams): URLSearchParams | null {
    const allowed = new Set(["province", "district", "date"]);
    for (const key of searchParams.keys()) if (!allowed.has(key)) return null;

    const province = Number(searchParams.get("province"));
    if (!Number.isInteger(province) || province < 1 || province > 81) return null;
    const query = new URLSearchParams({ province: String(province) });

    const district = searchParams.get("district");
    if (district !== null) {
        if (!DISTRICT_RE.test(district)) return null;
        query.set("district", district);
    }
    const date = searchParams.get("date");
    if (date !== null) {
        if (!DATE_RE.test(date)) return null;
        query.set("date", date);
    }
    return query;
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
    const { path } = await params;
    if (path.join("/").replace(/\/+$/, "") !== "duty-pharmacies") {
        return error(404, "not_found", "Not found");
    }
    if (!sameSite(request)) return error(403, "forbidden", "Forbidden");

    const retryAfter = rateLimited(request);
    if (retryAfter !== null) {
        return error(429, "rate_limited", "Too many requests", { "Retry-After": String(retryAfter) });
    }

    const query = dutyQuery(request.nextUrl.searchParams);
    if (!query) return error(400, "bad_request", "Invalid parameters");

    const token = process.env.EZB_API_TOKEN;
    if (!token) return error(503, "not_configured", "API token is not configured");

    try {
        const response = await fetch(`${EZB_API_BASE_URL}/v1/duty-pharmacies?${query}`, {
            headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
            next: { revalidate: CACHE_SECONDS },
            signal: AbortSignal.timeout(15000),
        });
        const data = await response.json();
        const headers: Record<string, string> = response.ok
            ? { "Cache-Control": `public, s-maxage=${CACHE_SECONDS}, stale-while-revalidate=${CACHE_SECONDS * 2}` }
            : { "Cache-Control": "no-store" };
        return NextResponse.json(data, { status: response.status, headers });
    } catch {
        return error(502, "upstream_unavailable", "API is unavailable");
    }
}
