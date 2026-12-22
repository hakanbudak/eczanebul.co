import type { Pharmacy } from "@/types/pharmacy";

const TZ = "Europe/Istanbul";

/** "+902164081250" -> "0216 408 12 50"; anything that is not a Turkish number stays as it is. */
export function formatPhone(phone: string): string {
    const digits = phone.replace(/\D/g, "");
    const national = digits.startsWith("90") && digits.length === 12 ? digits.slice(2) : digits.length === 11 && digits.startsWith("0") ? digits.slice(1) : null;
    if (!national || national.length !== 10) return phone;
    return `0${national.slice(0, 3)} ${national.slice(3, 6)} ${national.slice(6, 8)} ${national.slice(8)}`;
}

function istanbulParts(iso: string): { day: string; time: string } {
    const date = new Date(iso);
    return {
        day: new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(date),
        time: new Intl.DateTimeFormat("tr-TR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(date),
    };
}

/** "19:00 – 09:00 (ertesi gün)" in Istanbul time; null without both ends. */
export function dutyHours(pharmacy: Pick<Pharmacy, "dutyStart" | "dutyEnd">): string | null {
    if (!pharmacy.dutyStart || !pharmacy.dutyEnd) return null;
    const start = istanbulParts(pharmacy.dutyStart);
    const end = istanbulParts(pharmacy.dutyEnd);
    return `${start.time} – ${end.time}${end.day !== start.day ? " (ertesi gün)" : ""}`;
}

/** True while the duty shift is running. */
export function isOpenNow(pharmacy: Pick<Pharmacy, "dutyStart" | "dutyEnd">, now: Date = new Date()): boolean {
    if (!pharmacy.dutyStart || !pharmacy.dutyEnd) return false;
    const t = now.getTime();
    return new Date(pharmacy.dutyStart).getTime() <= t && t < new Date(pharmacy.dutyEnd).getTime();
}

/** Google Maps directions to the pharmacy: by coordinates when known, else by name and address. */
export function directionsUrl(pharmacy: Pick<Pharmacy, "name" | "address" | "location">): string {
    const { lat, lng } = pharmacy.location;
    const destination = lat && lng ? `${lat},${lng}` : `${pharmacy.name} ${pharmacy.address}`;
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}

export interface DutyStatus {
    open: boolean;
    /** "kapanış yarın 08:30", "başlangıç 19:00", "nöbet bitti"; suffix-free so it reads right for any time */
    text: string;
}

/** Where the duty shift stands right now, in Istanbul time; null without both ends. */
export function dutyStatus(pharmacy: Pick<Pharmacy, "dutyStart" | "dutyEnd">, now: Date = new Date()): DutyStatus | null {
    if (!pharmacy.dutyStart || !pharmacy.dutyEnd) return null;
    const today = istanbulParts(now.toISOString()).day;
    const when = (iso: string) => {
        const p = istanbulParts(iso);
        return p.day === today ? p.time : `${p.day > today ? "yarın" : "dün"} ${p.time}`;
    };
    const t = now.getTime();
    if (t < new Date(pharmacy.dutyStart).getTime()) return { open: false, text: `başlangıç ${when(pharmacy.dutyStart)}` };
    if (t < new Date(pharmacy.dutyEnd).getTime()) return { open: true, text: `kapanış ${when(pharmacy.dutyEnd)}` };
    return { open: false, text: "nöbet bitti" };
}

/** Turkish locative of a place name: "Karşıyaka'da", "Kadıköy'de", "Konak'ta", "Üsküdar'da". */
export function locative(name: string): string {
    const lower = name.toLocaleLowerCase("tr-TR");
    const vowels = lower.match(/[aeıioöuü]/g);
    const back = !vowels || "aıou".includes(vowels[vowels.length - 1]);
    const hard = /[fsthşçkp]$/.test(lower);
    return `${name}'${hard ? "t" : "d"}${back ? "a" : "e"}`;
}

/**
 * The duty shift as schema.org opening hours for the days it covers; empty without both ends.
 * (A duty pharmacy is not open around the clock all week, so nothing wider is claimed.)
 */
export function dutyHoursSchema(pharmacy: Pick<Pharmacy, "dutyStart" | "dutyEnd">): Record<string, unknown> {
    if (!pharmacy.dutyStart || !pharmacy.dutyEnd) return {};
    const start = istanbulParts(pharmacy.dutyStart);
    const end = istanbulParts(pharmacy.dutyEnd);
    return {
        specialOpeningHoursSpecification: {
            "@type": "OpeningHoursSpecification",
            validFrom: start.day,
            validThrough: end.day,
            opens: start.time,
            closes: end.time,
        },
    };
}
