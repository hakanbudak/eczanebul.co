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
    /** ISO 8601 with offset, from the API's duty.starts_at / ends_at */
    dutyStart?: string | null;
    dutyEnd?: string | null;
    /** the API's slug of the district the pharmacy belongs to */
    districtSlug?: string | null;
}

// eczanebul API (https://eczanebul-api.selamet.dev/v1) response shapes

export interface EzbDutyItem {
    pharmacy_id: number;
    name: string;
    province: { plate: number; name: string };
    district: { slug: string; name: string } | null;
    address: string | null;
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

/** GET /v1/pharmacies/{id}: the pharmacy with up to 5 recent and coming duties. */
export interface EzbPharmacyDetail extends Omit<EzbDutyItem, "duty"> {
    duties: EzbDutyItem["duty"][];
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
