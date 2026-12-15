"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import type { LocationStatus } from "@/types/pharmacy";
import CitySelector from "@/components/location/CitySelector";

interface HeaderProps {
    cityName: string;
    citySelectorProps?: {
        selectedCity: string;
        selectedDistrict: string;
        onCityChange: (name: string, slug: string) => void;
        onDistrictChange: (name: string, slug: string) => void;
        onClear: () => void;
        onDistrictClear?: () => void;
    };
}

export default function Header({ cityName, citySelectorProps }: HeaderProps) {
    useEffect(() => {
        // Cihaza/kullanıcıya ait tema ayarlarını yükle
        const theme = localStorage.getItem("theme");
        if (theme === "light") {
            document.documentElement.classList.add("theme-light");
        }

        const color = localStorage.getItem("colorTheme");
        if (color) {
            document.documentElement.classList.add(color);
        }
    }, []);

    const toggleTheme = () => {
        const isLight = document.documentElement.classList.toggle("theme-light");
        localStorage.setItem("theme", isLight ? "light" : "dark");
    };

    return (
        <header className="h-16 bg-dark-950/80 backdrop-blur-md border-b border-dark-700/50 flex items-center px-4 sticky top-0 z-[2000]">
            <div className="flex items-center justify-between w-full max-w-[1920px] mx-auto gap-4">
                {/* Sol: Logo & Başlık */}
                <div className="flex-1 flex justify-start min-w-0">
                    <Link
                        href="/"
                        className="flex items-center gap-2 text-primary-400 font-bold text-sm sm:text-base tracking-tight hover:text-primary-300 transition-colors min-w-0"
                    >
                        <Image src="/eczanebul.png" alt="Eczane Bul Logo" width={58} height={58} className="w-10 h-10 sm:w-[58px] sm:h-[58px] rounded-xl object-contain shrink-0" />
                        <span className="text-dark-100 block truncate ml-1">
                            {cityName ? `${cityName} Nöbetçi Eczaneleri` : "Nöbetçi Eczaneleri"}
                        </span>
                    </Link>
                </div>

                {/* Orta: Boş (Arama taşındı) */}
                <div className="hidden md:flex flex-[2] w-full max-w-2xl relative z-[100] justify-center">
                    {/* Ortası boş bırakıldı */}
                </div>

                {/* Sağ: İkonlar */}
                <div className="md:flex-1 flex justify-end items-center gap-2 lg:gap-3 shrink-0">
                    {/* İkonlar (Mobil & Desktop Görünür) */}
                    <div className="flex items-center gap-1 md:gap-2">
                        <a
                            href="https://api.eczanebul.co/?utm_source=eczanebul.co&utm_medium=header"
                            target="_blank"
                            rel="noopener"
                            className="hidden md:inline-flex h-10 items-center px-3 rounded-xl border border-dark-700 bg-dark-800/50 text-xs font-semibold text-dark-300 hover:text-dark-100 hover:border-dark-500 transition-all"
                            title="Nöbetçi eczane verisi için API"
                        >
                            Geliştiriciler için API
                        </a>
                        <button
                            onClick={toggleTheme}
                            className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center rounded-xl border border-dark-700 bg-dark-800/50 text-dark-300 hover:text-dark-100 hover:border-dark-500 transition-all"
                            title="Tema Değiştir"
                        >
                            <svg className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 17.657l-.707-.707M6.343 6.343l-.707-.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
}
