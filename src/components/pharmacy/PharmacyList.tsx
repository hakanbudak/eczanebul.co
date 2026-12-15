"use client";

import type { Pharmacy } from "@/types/pharmacy";
import PharmacyCard from "./PharmacyCard";
import { formatPhone, locative } from "@/utils/pharmacyFormat";
import { trackEvent } from "@/utils/analytics";
import { cities } from "@/data/cities";
import { useState } from "react";

interface PharmacyListProps {
    pharmacies: Pharmacy[];
    isLoading: boolean;
    activePharmacy: Pharmacy | null;
    onSelect: (pharmacy: Pharmacy) => void;
    onRequestLocation?: () => void;
    districtRequired?: boolean;
    districtName?: string;
    citySlug?: string;
    districtSlug?: string;
    /** a district picked from the inline list a big city shows before any is chosen */
    onDistrictPick?: (name: string, slug: string) => void;
    /** mobile: the city-information toggle shown under the list */
    footer?: React.ReactNode;
}

export default function PharmacyList({ pharmacies, isLoading, activePharmacy, onSelect, onRequestLocation, districtRequired, districtName, citySlug, districtSlug, onDistrictPick, footer }: PharmacyListProps) {
    if (isLoading) {
        return (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-3 p-1">
                {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="bg-dark-800 border border-dark-700/50 rounded-xl p-4">
                        <div className="flex items-start gap-3 mb-3">
                            <div className="skeleton w-9 h-9 rounded-lg shrink-0" />
                            <div className="skeleton h-4 w-3/4 rounded" />
                        </div>
                        <div className="flex gap-2 mb-2.5">
                            <div className="skeleton h-5 w-20 rounded-md" />
                            <div className="skeleton h-5 w-14 rounded-md" />
                        </div>
                        <div className="skeleton h-3 w-full rounded mb-1.5" />
                        <div className="skeleton h-3 w-2/3 rounded mb-3" />
                        <div className="skeleton h-3 w-1/2 rounded" />
                    </div>
                ))}
            </div>
        );
    }

    if (pharmacies.length === 0) {
        if (districtRequired) {
            const city = cities.find((c) => c.slug === citySlug);
            if (city && onDistrictPick) {
                return <DistrictPicker cityName={city.name} districts={city.districts} onPick={onDistrictPick} />;
            }
            return (
                <div className="flex flex-col items-center justify-center p-4 lg:p-8 text-center min-h-[220px]">
                    <h3 className="text-lg lg:text-xl font-semibold text-dark-100 mb-2">İlçe Seçin</h3>
                    <p className="text-xs lg:text-base text-dark-400 max-w-[300px]">
                        Bu şehirde hızlı sonuç için yukarıdan bir ilçe seçin.
                    </p>
                </div>
            );
        }

        return (
            <div className="flex flex-col items-center justify-center p-4 lg:p-8 text-center min-h-[220px]">
                <div className="w-16 h-16 lg:w-20 lg:h-20 bg-primary-500/10 rounded-2xl flex items-center justify-center mb-4 lg:mb-6 border border-primary-500/20 shadow-[0_0_30px_rgba(239,68,68,0.15)] relative">
                    <span className="text-3xl lg:text-4xl relative z-10 animate-bounce">📍</span>
                    <div className="absolute inset-0 bg-primary-500/20 rounded-2xl animate-ping opacity-75" style={{ animationDuration: '3s' }}></div>
                </div>
                <h3 className="text-lg lg:text-xl font-semibold text-dark-100 mb-2">Sana En Yakın Nöbetçi Eczaneler</h3>
                <p className="text-xs lg:text-base text-dark-400 mb-6 lg:mb-8 max-w-[300px]">
                    Acil nöbetçi eczaneleri görmek için konum erişimine izin verin veya yukarıdan şehrinizi seçin.
                </p>

                {onRequestLocation && (
                    <button
                        onClick={onRequestLocation}
                        className="w-full max-w-[280px] cursor-pointer flex items-center justify-center gap-2.5 bg-primary-600 hover:bg-primary-500 text-white font-semibold py-3 lg:py-3.5 px-6 rounded-xl transition-all active:scale-[0.98] shadow-[0_4px_20px_rgba(239,68,68,0.3)] hover:shadow-[0_4px_25px_rgba(239,68,68,0.4)]"
                    >
                        <svg className="w-4 h-4 lg:w-5 lg:h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="text-sm lg:text-base">Konumumu Kullanarak Bul</span>
                    </button>
                )}
            </div>
        );
    }

    const sortedByDistance = pharmacies.some((p) => p.distance != null);

    const handleShareList = () => {
        trackEvent("share_list_click", { city: citySlug, district: districtSlug, source: "list" });
        const MAX_SHOWN = 5;
        const shown = pharmacies.slice(0, MAX_SHOWN);

        const entries = shown.map((p, i) =>
            `*${i + 1}. ${p.name.toLocaleUpperCase("tr-TR")}*\n📞 ${p.phone ? formatPhone(p.phone) : "-"}\n📍 ${p.address}`
        ).join("\n\n");

        const header = districtName
            ? `🏥 *${districtName} Nöbetçi Eczaneler*`
            : `🏥 *Nöbetçi Eczaneler*`;

        const footer = pharmacies.length > MAX_SHOWN
            ? `_...ve ${pharmacies.length - MAX_SHOWN} eczane daha_\nTümü için: eczanebul.co`
            : `_eczanebul.co_`;

        const text = `${header}\n\n${entries}\n\n${footer}`;

        if (navigator.share) {
            navigator.share({ text }).catch(() => {});
        } else {
            window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
        }
    };

    return (
        <div>
            <div className="sticky top-0 z-10 flex items-end justify-between gap-3 px-1 pt-1 pb-3 mb-1 bg-dark-900">
                <div className="min-w-0 flex flex-col gap-1">
                    <h2 className="m-0 text-[17px] leading-tight font-semibold tracking-tight text-[#E7EDF7]">
                        {districtName ? `${locative(districtName)} ${pharmacies.length} nöbetçi eczane` : `${pharmacies.length} nöbetçi eczane`}
                    </h2>
                    {sortedByDistance && <p className="m-0 text-xs text-[#8B9AB3]">Yakından uzağa sıralı</p>}
                </div>
                <button
                    onClick={handleShareList}
                    aria-label="Listeyi paylaş"
                    className="shrink-0 h-9 px-3 rounded-xl bg-[#13213A] border border-[#22304A] hover:border-[#2E3E5E] text-[#C9D5E8] text-[13px] font-semibold flex items-center gap-[7px] active:scale-95 transition-all"
                >
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden>
                        <path d="M12 3v12" /><path d="M7 8l5-5 5 5" /><path d="M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6" />
                    </svg>
                    <span className="hidden sm:inline">Listeyi paylaş</span>
                </button>
            </div>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-3 p-1">
                {pharmacies.map((pharmacy, index) => (
                    <PharmacyCard
                        key={`${pharmacy.name}__${pharmacy.address}`}
                        pharmacy={pharmacy}
                        isActive={
                            activePharmacy?.name === pharmacy.name &&
                            activePharmacy?.address === pharmacy.address
                        }
                        isNearest={index === 0 && pharmacy.distance != null}
                        onSelect={() => onSelect(pharmacy)}
                        citySlug={citySlug}
                        districtSlug={districtSlug}
                    />
                ))}
            </div>
            {footer}
        </div>
    );
}

const fold = (text: string) =>
    text.toLocaleLowerCase("tr-TR").replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c");

/** A big city's districts as one-tap chips, with a filter: no dropdown to find first. */
function DistrictPicker({ cityName, districts, onPick }: {
    cityName: string;
    districts: { name: string; slug: string }[];
    onPick: (name: string, slug: string) => void;
}) {
    const [query, setQuery] = useState("");
    const q = fold(query.trim());
    const shown = q ? districts.filter((d) => fold(d.name).includes(q)) : districts;

    return (
        <div className="py-3 px-1">
            <h3 className="text-sm font-semibold text-dark-100">{cityName} — ilçenizi seçin</h3>
            <p className="text-[11px] text-dark-400 mt-0.5 mb-3">
                {cityName} büyük bir il; nöbetçi eczaneleri ilçe ilçe listeliyoruz.
            </p>
            <input
                type="search"
                inputMode="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === "Enter" && shown.length === 1) onPick(shown[0].name, shown[0].slug);
                }}
                placeholder="İlçe ara…"
                aria-label="İlçe ara"
                className="w-full h-10 rounded-lg bg-dark-800 border border-dark-600/60 px-3 text-sm text-dark-100 placeholder:text-dark-500 focus:outline-none focus:border-primary-500/60 mb-3"
            />
            <div className="flex flex-wrap gap-1.5">
                {shown.map((d) => (
                    <button
                        key={d.slug}
                        onClick={() => onPick(d.name, d.slug)}
                        className="h-9 px-3 rounded-lg bg-dark-800 hover:bg-dark-700 active:scale-95 border border-dark-600/50 hover:border-primary-500/40 text-xs font-semibold text-dark-200 transition-all"
                    >
                        {d.name}
                    </button>
                ))}
                {shown.length === 0 && <p className="text-xs text-dark-500">“{query}” adında bir ilçe yok.</p>}
            </div>
        </div>
    );
}

