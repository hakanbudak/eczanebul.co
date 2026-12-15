"use client";

import Link from "next/link";
import type { Pharmacy } from "@/types/pharmacy";
import { formatDistance } from "@/utils/distance";
import { pharmacySlug } from "@/utils/seoHelpers";
import { directionsUrl, dutyHours, formatPhone, isOpenNow } from "@/utils/pharmacyFormat";
import { trackEvent } from "@/utils/analytics";
import TrackedLink from "@/components/common/TrackedLink";
import { useMemo } from "react";

interface PharmacyCardProps {
    pharmacy: Pharmacy;
    isActive: boolean;
    isNearest: boolean;
    onSelect: () => void;
    citySlug?: string;
    districtSlug?: string;
}

export default function PharmacyCard({ pharmacy, isActive, isNearest, onSelect, citySlug, districtSlug }: PharmacyCardProps) {
    const distanceStatus = useMemo(() => {
        const dist = pharmacy.distance;
        if (dist === undefined) return "neutral";
        if (isNearest || dist < 1.0) return "closest";
        if (dist < 3.0) return "close";
        return "neutral";
    }, [pharmacy.distance, isNearest]);

    const colorClasses = useMemo(() => {
        switch (distanceStatus) {
            case "closest":
                return {
                    border: "border-green-500/30 hover:border-green-500/50",
                    bg: "bg-dark-800",
                    badge: "bg-green-500/10 text-green-400 border-green-500/20",
                    activeBorder: "border-green-500 ring-1 ring-green-500/20",
                };
            case "close":
                return {
                    border: "border-amber-500/30 hover:border-amber-500/50",
                    bg: "bg-dark-800",
                    badge: "bg-amber-500/10 text-amber-400 border-amber-500/20",
                    activeBorder: "border-amber-500 ring-1 ring-amber-500/20",
                };
            default:
                return {
                    border: "border-dark-700/50 hover:border-primary-500/40",
                    bg: "bg-dark-800",
                    badge: "bg-dark-700 text-dark-300",
                    activeBorder: "border-primary-500/60 ring-1 ring-primary-500/20",
                };
        }
    }, [distanceStatus]);

    const hours = dutyHours(pharmacy);
    const openNow = isOpenNow(pharmacy);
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

    const meta = [
        pharmacy.distance != null ? formatDistance(pharmacy.distance) : null,
        pharmacy.district || null,
    ].filter(Boolean);

    return (
        <article
            className={`group rounded-xl border relative overflow-hidden cursor-pointer transition-colors duration-200 ${colorClasses.bg} ${isActive ? colorClasses.activeBorder : colorClasses.border}`}
            onClick={onSelect}
        >
            <div className="p-3.5 pb-3">
                <div className="flex items-start gap-3">
                    {/* the red E of a Turkish pharmacy sign */}
                    <div
                        aria-hidden
                        className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-base shrink-0 bg-[#E30A17] text-white ring-1 ring-white/70 shadow-[0_2px_8px_rgba(227,10,23,0.35)]"
                    >
                        E
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                            {citySlug && districtSlug && pharmacy.id ? (
                                <Link
                                    href={`/${citySlug}/${districtSlug}/${pharmacySlug(pharmacy.name, pharmacy.id)}`}
                                    className="font-bold text-dark-50 text-[15px] leading-tight line-clamp-1 hover:text-primary-300 transition-colors"
                                    title={pharmacy.name}
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    {pharmacy.name}
                                </Link>
                            ) : (
                                <h3 className="font-bold text-dark-50 text-[15px] leading-tight line-clamp-1" title={pharmacy.name}>{pharmacy.name}</h3>
                            )}
                            {openNow ? (
                                <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-green-500/12 border border-green-500/25 px-1.5 py-0.5 text-[10px] font-bold text-green-400 whitespace-nowrap">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                                    Açık
                                </span>
                            ) : distanceStatus === "closest" ? (
                                <span className="shrink-0 rounded-full bg-green-500/12 border border-green-500/25 px-1.5 py-0.5 text-[10px] font-bold text-green-400 whitespace-nowrap">
                                    En yakın
                                </span>
                            ) : null}
                        </div>
                        <p className="text-xs text-dark-400 leading-snug mt-1 line-clamp-1" title={pharmacy.address}>
                            {pharmacy.address}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-2 text-xs">
                            {hours && (
                                <span className="inline-flex items-center gap-1 text-dark-300 whitespace-nowrap">
                                    <svg className="w-3 h-3 text-dark-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    {hours}
                                </span>
                            )}
                            {meta.length > 0 && (
                                <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 border text-[11px] font-semibold whitespace-nowrap ${colorClasses.badge}`}>
                                    <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    </svg>
                                    {meta.join(" · ")}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* actions: calling comes first; directions next; sharing is secondary */}
            <div className="flex items-stretch gap-2 px-3.5 pb-3.5">
                {pharmacy.phone && (
                    <TrackedLink
                        href={`tel:${pharmacy.phone}`}
                        event="call_click"
                        params={eventParams}
                        stopPropagation
                        className="flex-[1.35] min-w-0 flex items-center justify-center gap-1.5 h-11 rounded-xl bg-green-600 hover:bg-green-500 active:scale-[0.98] text-white text-[13px] font-bold tabular-nums transition-all shadow-[0_2px_10px_rgba(22,163,74,0.3)]"
                    >
                        <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24">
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
                    className="flex-1 min-w-0 flex items-center justify-center gap-1.5 h-11 rounded-xl bg-primary-600 hover:bg-primary-500 active:scale-[0.98] text-white text-[13px] font-bold whitespace-nowrap transition-all"
                >
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                    </svg>
                    Yol Tarifi
                </TrackedLink>
                <button
                    onClick={share}
                    aria-label="Arkadaşına gönder"
                    title="Arkadaşına gönder"
                    className="w-11 h-11 shrink-0 flex items-center justify-center rounded-xl bg-dark-700 hover:bg-dark-600 border border-dark-600/60 text-[#25D366] active:scale-95 transition-all"
                >
                    <svg className="w-[18px] h-[18px]" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C6.477 2 2 6.477 2 12c0 1.89.525 3.66 1.438 5.168L2 22l4.978-1.413A9.953 9.953 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm4.93 13.643c-.207.581-1.22 1.113-1.676 1.176-.456.063-.883.302-2.97-.618-2.52-1.115-4.14-3.668-4.265-3.836-.127-.168-1.03-1.37-1.03-2.613 0-1.243.65-1.855.88-2.11.23-.254.5-.318.667-.318.166 0 .333 0 .48.009.153.008.36-.058.563.43.207.5.703 1.724.764 1.85.062.127.103.276.02.444-.082.168-.124.272-.248.42-.124.147-.26.328-.372.44-.124.124-.253.258-.109.506.145.248.644 1.063 1.382 1.721.951.847 1.753 1.11 2.001 1.234.249.124.394.104.54-.062.145-.166.622-.727.788-.977.166-.249.332-.207.56-.124.229.082 1.452.684 1.7.808.248.124.414.186.476.29.062.103.062.597-.145 1.178z"/>
                    </svg>
                </button>
            </div>
        </article>
    );
}
