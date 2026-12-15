export interface Coordinates {
    lat: number;
    lng: number;
}

export interface Pharmacy {
    id?: number;
    name: string;
    district: string;
    address: string;
    phone: string;
    phone2?: string | null;
    location: Coordinates;
    distance?: number;
    googleMapsUrl?: string;
    neighborhood?: string | null;
    dutyNote?: string | null;
}

// eczanebul API (https://eczanebul-api.selamet.dev/v1) response shapes

export interface EzbDutyItem {
    pharmacy_id: number;
    name: string;
    province: { plate: number; name: string };
    district: { slug: string; name: string } | null;
    address: string;
    directions: string | null;
    phone: string | null;
    lat: number | null;
    lng: number | null;
    coords_source: "source" | "geocoded" | null;
    attribution: string | null;
    duty: {
        starts_at: string;
        ends_at: string;
        note: string | null;
    };
}

export type EzbCoverage = "complete" | "partial" | "missing";

export interface EzbDutyResponse {
    province: { plate: number; name: string; slug: string };
    district: { slug: string; name: string } | null;
    date: string | null;
    at: string | null;
    coverage: EzbCoverage;
    data_as_of: string | null;
    count: number;
    items: EzbDutyItem[];
    attribution: string | null;
}

export interface EzbNearbyResponse {
    coverage: EzbCoverage;
    count: number;
    items: (EzbDutyItem & { distance_m: number })[];
    attribution: string | null;
}

export interface City {
    name: string;
    slug: string;
    plateCode: number;
    districts: District[];
}

export interface District {
    name: string;
    slug: string;
}

export type LocationStatus = "idle" | "requesting" | "granted" | "denied" | "unavailable";
