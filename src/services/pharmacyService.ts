import api, { EZB_API_BASE_URL } from "./api";
import { cities } from "@/data/cities";
import type { EzbDutyItem, EzbDutyResponse, EzbPharmacyDetail, Pharmacy } from "@/types/pharmacy";

/** How long the server keeps one province's API response (seconds). */
export const DUTY_CACHE_SECONDS = 1800;

/** Cache tag of every API response; /api/revalidate purges it when the roster changes. */
export const DUTY_TAG = "duty";

// The site's district slugs that differ from the API's (the site's own URLs stay as they are).
const DISTRICT_ALIASES: Record<string, string> = {
    "samsun/19mayis": "19-mayis",
};

const isServer = typeof window === "undefined";

function plateOf(citySlug: string): number {
    const city = cities.find((c) => c.slug === citySlug);
    if (!city) throw new Error(`Unknown city: ${citySlug}`);
    return city.plateCode;
}

function apiDistrict(citySlug: string, districtSlug: string): string {
    return DISTRICT_ALIASES[`${citySlug}/${districtSlug}`] ?? districtSlug;
}

/**
 * One GET to the eczanebul API.
 *
 * On the server: fetch with the token and Next's data cache, so every page of a province shares
 * one cached response (a failed call throws and is not cached). In the browser: this site's
 * /v1 route, which adds the token.
 */
async function getJson<T>(path: string, params: Record<string, string | number>): Promise<T> {
    if (!isServer) {
        const { data } = await api.get<T>(path, { params });
        return data;
    }
    const url = new URL(`${EZB_API_BASE_URL}${path}`);
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, String(value));
    const response = await fetch(url, {
        headers: { Accept: "application/json", Authorization: `Bearer ${process.env.EZB_API_TOKEN ?? ""}` },
        next: { revalidate: DUTY_CACHE_SECONDS, tags: [DUTY_TAG] },
        signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`eczanebul API ${response.status} for ${path}`);
    return (await response.json()) as T;
}

function googleMapsUrl(item: Pick<EzbDutyItem, "name" | "address" | "lat" | "lng">): string {
    const query = item.lat !== null && item.lng !== null ? `${item.lat},${item.lng}` : `${item.name} ${item.address ?? ""}`.trim();
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/**
 * Source data spells some names in capitals ("ANIK ECZANESİ") next to "Esat Eczanesi".
 * A name written wholly in capitals is title-cased with Turkish rules; others stay as given.
 */
export function displayName(name: string): string {
    const trimmed = name.trim();
    if (trimmed !== trimmed.toLocaleUpperCase("tr-TR") || trimmed === trimmed.toLocaleLowerCase("tr-TR")) return trimmed;
    return trimmed
        .toLocaleLowerCase("tr-TR")
        .replace(/(^|[\s(\-/.])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toLocaleUpperCase("tr-TR"));
}

function mapItem(item: Omit<EzbDutyItem, "duty"> & { duty: EzbDutyItem["duty"] | null }): Pharmacy {
    return {
        id: item.pharmacy_id,
        name: displayName(item.name),
        district: item.district?.name || "",
        address: item.address ?? "",
        phone: item.phone || "",
        phone2: null,
        location: {
            lat: item.lat ?? 0,
            lng: item.lng ?? 0,
        },
        googleMapsUrl: googleMapsUrl(item),
        neighborhood: item.directions,
        dutyNote: item.duty?.note ?? null,
        dutyStart: item.duty?.starts_at ?? null,
        dutyEnd: item.duty?.ends_at ?? null,
        districtSlug: item.district?.slug ?? null,
    };
}

function deduplicateByPhone<T extends EzbDutyItem>(items: T[]): T[] {
    const phoneMap = new Map<string, T>();
    for (const item of items) {
        const key = item.phone?.replace(/[\s\-()]/g, "") || String(item.pharmacy_id);
        const existing = phoneMap.get(key);
        if (!existing || (item.address?.length || 0) > (existing.address?.length || 0)) {
            phoneMap.set(key, item);
        }
    }
    return Array.from(phoneMap.values());
}

/** Today's date in Istanbul as YYYY-MM-DD. */
function istanbulToday(): string {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());
}

async function dutyItems(plate: number, district: string | undefined, date?: string): Promise<EzbDutyItem[]> {
    const params: Record<string, string | number> = { province: plate };
    if (date) params.date = date;
    if (district && !isServer) params.district = district;
    const data = await getJson<EzbDutyResponse>("/v1/duty-pharmacies", params);
    // the server asks for the whole province (one cached response per province) and filters here
    return district && isServer ? data.items.filter((item) => item.district?.slug === district) : data.items;
}

/**
 * The duty pharmacies of a city (optionally one district).
 *
 * First the pharmacies on duty right now; in the daytime that list is usually empty (every
 * pharmacy is open), so then today's roster: the duties that start today.
 */
export async function fetchOnDutyPharmacies(citySlug: string, districtSlug?: string): Promise<Pharmacy[]> {
    const plate = plateOf(citySlug);
    const district = districtSlug ? apiDistrict(citySlug, districtSlug) : undefined;

    let items = await dutyItems(plate, district);
    if (items.length === 0) items = await dutyItems(plate, district, istanbulToday());
    return deduplicateByPhone(items).map(mapItem);
}

/**
 * One pharmacy by id (server only), with its current or next duty when it has one;
 * null when the API does not know the id (an old link, for example).
 */
export async function fetchPharmacy(id: number): Promise<Pharmacy | null> {
    try {
        const item = await getJson<EzbPharmacyDetail>(`/v1/pharmacies/${id}`, {});
        const now = Date.now();
        const duty = item.duties.find((d) => new Date(d.ends_at).getTime() > now) ?? null;
        return { ...mapItem({ ...item, duty }), districtSlug: item.district?.slug ?? null };
    } catch (error) {
        if (error instanceof Error && error.message.startsWith("eczanebul API 404")) return null;
        throw error;
    }
}
