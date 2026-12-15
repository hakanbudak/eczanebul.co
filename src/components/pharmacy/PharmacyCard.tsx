"use client";

import Link from "next/link";
import type { Pharmacy } from "@/types/pharmacy";
import { formatDistance } from "@/utils/distance";
import { pharmacySlug } from "@/utils/seoHelpers";
import { directionsUrl, dutyHours, dutyStatus, formatPhone } from "@/utils/pharmacyFormat";
import { displayName } from "@/services/pharmacyService";
import { trackEvent } from "@/utils/analytics";
import TrackedLink from "@/components/common/TrackedLink";

interface PharmacyCardProps {
    pharmacy: Pharmacy;
    isActive: boolean;
    isNearest: boolean;
    onSelect: () => void;
    citySlug?: string;
    districtSlug?: string;
}

export default function PharmacyCard({ pharmacy, isActive, isNearest, onSelect, citySlug, districtSlug }: PharmacyCardProps) {
    const hours = dutyHours(pharmacy);
    const status = dutyStatus(pharmacy);
    const address = displayName(pharmacy.address);
    const eventParams = { city: citySlug, district: districtSlug, pharmacy_id: pharmacy.id, source: "card" as const };

    const share = (e: React.MouseEvent) => {
        e.stopPropagation();
        trackEvent("share_click", eventParams);
        const mapsUrl = pharmacy.location
            ? `https://www.google.com/maps?q=${pharmacy.location.lat},${pharmacy.location.lng}`
            : null;
        const text = [
            `🏥 *Nöbetçi Eczane*`,
            ``,
            `*${pharmacy.name.toLocaleUpperCase("tr-TR")}*`,
            `📍 ${pharmacy.address}`,
            `📞 ${pharmacy.phone ? formatPhone(pharmacy.phone) : "-"}`,
            ...(hours ? [`🕘 Nöbet: ${hours}`] : []),
            ...(mapsUrl ? [``, `🗺 ${mapsUrl}`] : []),
            ``,
            `_eczanebul.co_`,
        ].join("\n");

        if (navigator.share) {
            navigator.share({ text }).catch(() => {});
        } else {
            window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
        }
    };

    const distance = pharmacy.distance != null ? formatDistance(pharmacy.distance) : null;
    const nameClass = "block font-bold text-[#E7EDF7] text-[17px] leading-tight truncate";

    return (
        <article
            onClick={onSelect}
            className={`group cursor-pointer rounded-[20px] border bg-[#111B2E] p-4 flex flex-col gap-3.5 transition-colors duration-200 ${
                isActive
                    ? "border-primary-400/70 ring-2 ring-primary-500/25"
                    : isNearest
                      ? "border-green-400/45 shadow-[0_0_0_4px_rgba(34,197,94,0.08)] hover:border-green-400/70"
                      : "border-[#1E2A42] hover:border-[#2E3E5E]"
            }`}
        >
            <div className="flex items-start gap-3">
                {/* the red E of a Turkish pharmacy sign */}
                <div
                    aria-hidden
                    className="w-[42px] h-[42px] shrink-0 rounded-xl bg-[#E30A17] text-white font-extrabold text-lg flex items-center justify-center shadow-[inset_0_0_0_1.5px_rgba(255,255,255,0.55)]"
                >
                    E
                </div>
                <div className="flex-1 min-w-0 flex flex-col gap-[3px]">
                    {isNearest && (
                        <span className="text-[11px] font-extrabold tracking-[0.06em] uppercase text-green-400">En yakın</span>
                    )}
                    {citySlug && districtSlug && pharmacy.id ? (
                        <Link
                            href={`/${citySlug}/${districtSlug}/${pharmacySlug(pharmacy.name, pharmacy.id)}`}
                            className={`${nameClass} hover:text-primary-300 transition-colors`}
                            title={pharmacy.name}
                            onClick={(e) => e.stopPropagation()}
                        >
                            {pharmacy.name}
                        </Link>
                    ) : (
                        <h3 className={nameClass} title={pharmacy.name}>{pharmacy.name}</h3>
                    )}
                    <p className="text-[13px] leading-snug text-[#8B9AB3] truncate" title={address}>
                        {address}
                    </p>
                </div>
                {(distance || pharmacy.district) && (
                    <div className="shrink-0 text-right flex flex-col gap-0.5">
                        {distance && (
                            <span className="text-lg font-extrabold tracking-tight tabular-nums text-[#E7EDF7]">{distance}</span>
                        )}
                        {pharmacy.district && <span className="text-[11px] text-[#8B9AB3]">{pharmacy.district}</span>}
                    </div>
                )}
            </div>

            {status && (
                <div className="flex items-center gap-2 text-[13px]" title={hours ?? undefined}>
                    {status.open ? (
                        <>
                            <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_0_4px_rgba(34,197,94,0.15)]" />
                            <span className="font-bold text-green-400">Açık</span>
                        </>
                    ) : (
                        <>
                            <span className="w-2 h-2 rounded-full bg-amber-400" />
                            <span className="font-bold text-amber-300">Nöbette değil</span>
                        </>
                    )}
                    <span className="text-[#A9B6CB]">· {status.text}</span>
                </div>
            )}

            {/* actions: calling comes first; directions next; sharing is secondary */}
            <div className="flex gap-1.5 sm:gap-2">
                {pharmacy.phone && (
                    <TrackedLink
                        href={`tel:${pharmacy.phone}`}
                        event="call_click"
                        params={eventParams}
                        stopPropagation
                        className="flex-1 min-w-0 h-12 rounded-[14px] bg-green-700 hover:bg-green-600 active:scale-[0.98] text-white flex items-center justify-center gap-1.5 text-[13px] sm:text-sm font-bold tabular-nums whitespace-nowrap transition-all"
                    >
                        <svg className="w-[18px] h-[18px] shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                            <path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1C10.07 21 3 13.93 3 5a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1.02l-2.2 2.2z" />
                        </svg>
                        <span className="truncate">{formatPhone(pharmacy.phone)}</span>
                    </TrackedLink>
                )}
                <TrackedLink
                    href={directionsUrl(pharmacy)}
                    event="directions_click"
                    params={eventParams}
                    external
                    stopPropagation
                    className={`${pharmacy.phone ? "shrink-0" : "flex-1"} h-12 px-2.5 sm:px-3 rounded-[14px] bg-[#13213A] border border-[#2A4268] hover:border-primary-400/70 text-[#BFDBFE] flex items-center justify-center gap-[7px] text-sm font-bold whitespace-nowrap active:scale-[0.98] transition-all`}
                >
                    <svg className="w-[17px] h-[17px] shrink-0 text-primary-300" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden>
                        <path d="M3 11l18-8-8 18-2-8z" />
                    </svg>
                    Yol tarifi
                </TrackedLink>
                <button
                    onClick={share}
                    aria-label="WhatsApp ile gönder"
                    title="WhatsApp ile gönder"
                    className="w-12 h-12 shrink-0 rounded-[14px] bg-[#13213A] border border-[#22304A] hover:border-[#2E3E5E] text-[#25D366] flex items-center justify-center active:scale-95 transition-all"
                >
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                        <path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.978-1.413A9.953 9.953 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm4.93 13.643c-.207.581-1.22 1.113-1.676 1.176-.456.063-.883.302-2.97-.618-2.52-1.115-4.14-3.668-4.265-3.836-.127-.168-1.03-1.37-1.03-2.613 0-1.243.65-1.855.88-2.11.23-.254.5-.318.667-.318.166 0 .333 0 .48.009.153.008.36-.058.563.43.207.5.703 1.724.764 1.85.062.127.103.276.02.444-.082.168-.124.272-.248.42-.124.147-.26.328-.372.44-.124.124-.253.258-.109.506.145.248.644 1.063 1.382 1.721.951.847 1.753 1.11 2.001 1.234.249.124.394.104.54-.062.145-.166.622-.727.788-.977.166-.249.332-.207.56-.124.229.082 1.452.684 1.7.808.248.124.414.186.476.29.062.103.062.597-.145 1.178z" />
                    </svg>
                </button>
            </div>
        </article>
    );
}
