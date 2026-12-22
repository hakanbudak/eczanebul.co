import { cache } from "react";
import type { Metadata } from "next";
import { cities } from "@/data/cities";
import { fetchOnDutyPharmacies } from "@/services/pharmacyService";
import HomeView from "@/components/pharmacy/HomeView";
import { notFound } from "next/navigation";
import type { Pharmacy } from "@/types/pharmacy";
import { generateCanonicalUrl, OG_IMAGE } from "@/utils/seoHelpers";
import { PharmacySchema } from "@/components/seo/PharmacySchema";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import { FaqJsonLd, buildCityFaqs } from "@/components/seo/FaqJsonLd";
import { DistrictLinksGrid } from "@/components/seo/DistrictLinksGrid";
import SeoFooterMessage from "@/components/seo/SeoFooterMessage";
import type { City } from "@/types/pharmacy";
import { DutyByDistrict } from "@/components/seo/DutyByDistrict";
import { locative } from "@/utils/pharmacyFormat";
import { clip, istanbulDateLabels, nameSample } from "@/utils/dutyDate";

interface CityPageProps {
    params: Promise<{ city: string }>;
}

// 30 minutes: the duty roster changes in the morning and the evening
export const revalidate = 1800;

const LARGE_CITY_SLUGS = new Set(["istanbul", "ankara", "izmir"]);

// React.cache: generateMetadata + page aynı veriyi paylaşır, tek API çağrısı
const getPharmacies = cache(async (citySlug: string): Promise<Pharmacy[]> => {
    try {
        return await fetchOnDutyPharmacies(citySlug);
    } catch {
        return [];
    }
});

export async function generateMetadata({ params }: CityPageProps): Promise<Metadata> {
    const { city: cityParam } = await params;
    const city = cities.find((c) => c.slug === cityParam);
    if (!city) return { title: "Nöbetçi Eczane Bulunamadı" };

    const canonicalUrl = generateCanonicalUrl(`${city.slug}/nobetci`);

    const date = istanbulDateLabels();
    const pharmacies = await getPharmacies(city.slug);
    const count = pharmacies.length;
    const description = count === 0
        ? `${locative(city.name)} bugün (${date.full}) nöbetçi eczaneler. Harita konumları, adres, telefon ve yol tarifi.`
        : LARGE_CITY_SLUGS.has(city.slug)
            ? `${locative(city.name)} bugün (${date.full}) ${count} nöbetçi eczane var. İlçe ilçe liste, adres, telefon, nöbet saati ve yol tarifi.`
            : clip(`${locative(city.name)} bugün (${date.full}) ${count} nöbetçi eczane var: ${nameSample(pharmacies.map((p) => p.name))}. Adres, telefon ve yol tarifi.`);

    return {
        title: `${city.name} Nöbetçi Eczaneleri — ${date.short} | eczanebul.co`,
        description,
        keywords: [
            `nöbetçi eczane ${city.name.toLowerCase()}`,
            `${city.name.toLowerCase()} eczane`,
            `bugün açık eczane ${city.name.toLowerCase()}`,
        ],
        alternates: { canonical: canonicalUrl },
        openGraph: {
            images: [OG_IMAGE],
            title: `${city.name} Nöbetçi Eczaneleri - Haritalı Liste`,
            description,
            url: canonicalUrl,
            type: "website",
            locale: "tr_TR",
            siteName: "Nöbetçi Eczane",
        },
        twitter: { card: "summary_large_image" },
    };
}

// Rendered on first visit, not at build time: prerendering every page at once would burst
// through the API's per-minute limit. Each province's response is cached for 30 minutes.
export async function generateStaticParams() {
    return [];
}

export default async function CityPage({ params }: CityPageProps) {
    const { city: citySlug } = await params;
    const city = cities.find((c) => c.slug === citySlug);
    if (!city) notFound();

    const seoPharmacies = await getPharmacies(citySlug);
    const initialPharmacies = LARGE_CITY_SLUGS.has(citySlug) ? [] : seoPharmacies;

    const cityData = cities.find((c) => c.slug === citySlug) as City;
    const date = istanbulDateLabels();

    return (
        <>
            <PharmacySchema pharmacies={seoPharmacies} cityName={city.name} />
            <BreadcrumbJsonLd items={[{ name: `${city.name} Nöbetçi Eczaneleri`, path: `/${citySlug}/nobetci` }]} />
            <FaqJsonLd items={buildCityFaqs(city.name, seoPharmacies.length)} />
            <HomeView
                initialPharmacies={initialPharmacies}
                initialCitySlug={citySlug}
                initialCityName={city.name}
            />
            <SeoFooterMessage
                cityName={city.name}
                selectedCitySlug={citySlug}
                pharmacyCount={seoPharmacies.length}
                dateLabel={date.full}
            />
            {LARGE_CITY_SLUGS.has(citySlug) && (
                <DutyByDistrict
                    citySlug={citySlug}
                    cityName={city.name}
                    districts={cityData.districts}
                    pharmacies={seoPharmacies}
                    dateLabel={date.full}
                />
            )}
            <DistrictLinksGrid
                citySlug={citySlug}
                cityName={city.name}
                districts={cityData.districts}
            />
        </>
    );
}
