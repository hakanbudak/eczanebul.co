import { cache } from "react";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { cities } from "@/data/cities";
import type { City } from "@/types/pharmacy";
import { fetchOnDutyPharmacies, fetchPharmacy } from "@/services/pharmacyService";
import { parsePharmacyId, pharmacySlug, generateCanonicalUrl, OG_IMAGE } from "@/utils/seoHelpers";
import { BreadcrumbJsonLd } from "@/components/seo/BreadcrumbJsonLd";
import PharmacyDetailView from "@/components/pharmacy/PharmacyDetailView";
import { dutyHoursSchema } from "@/utils/pharmacyFormat";

interface PharmacyPageProps {
    params: Promise<{ city: string; district: string; pharmacy: string }>;
}

// 1 saatlik ISR — nöbet listesi gün içinde değişmez, ama geceleri döner
export const revalidate = 1800;

// React.cache: generateMetadata + page aynı veriyi paylaşır
const getDistrictPharmacies = cache(async (citySlug: string, districtSlug: string) => {
    try {
        return await fetchOnDutyPharmacies(citySlug, districtSlug);
    } catch {
        return [];
    }
});

export async function generateMetadata({ params }: PharmacyPageProps): Promise<Metadata> {
    const { city: cityParam, district: districtParam, pharmacy: pharmacyParam } = await params;

    const city = cities.find((c) => c.slug === cityParam) as City | undefined;
    if (!city) return { title: "Eczane Bulunamadı" };

    const district = city.districts.find((d) => d.slug === districtParam);
    if (!district) return { title: "Eczane Bulunamadı" };

    const pharmacyId = parsePharmacyId(pharmacyParam);
    if (!pharmacyId) return { title: "Eczane Bulunamadı" };

    const allPharmacies = await getDistrictPharmacies(cityParam, districtParam);
    const pharmacy = allPharmacies.find((p) => p.id === pharmacyId);

    if (!pharmacy) {
        // Nöbetçi değil ama sayfa var — generic metadata
        return {
            title: `${district.name} Eczane | ${city.name} Nöbetçi Eczane`,
            description: `${city.name} ${district.name} bölgesindeki nöbetçi eczaneleri harita üzerinde bulun.`,
        };
    }

    const canonicalUrl = generateCanonicalUrl(`${cityParam}/${districtParam}/${pharmacySlug(pharmacy.name, pharmacy.id!)}`);
    const description = `${pharmacy.name} bugün nöbetçi. Adres: ${pharmacy.address}${pharmacy.phone ? ` | Tel: ${pharmacy.phone}` : ""}. Harita ve yol tarifi için tıklayın.`;

    return {
        title: `${pharmacy.name} — ${district.name} Nöbetçi Eczane | Bugün Açık`,
        description,
        keywords: [
            pharmacy.name.toLowerCase(),
            `${pharmacy.name.toLowerCase()} ${district.name.toLowerCase()}`,
            `${district.name.toLowerCase()} nöbetçi eczane`,
            `${city.name.toLowerCase()} ${district.name.toLowerCase()} eczane`,
        ],
        alternates: { canonical: canonicalUrl },
        openGraph: {
            images: [OG_IMAGE],
            title: `${pharmacy.name} — ${district.name} Nöbetçi Eczane`,
            description,
            url: canonicalUrl,
            type: "website",
            locale: "tr_TR",
            siteName: "Nöbetçi Eczane",
        },
        twitter: { card: "summary_large_image" },
    };
}

export default async function PharmacyPage({ params }: PharmacyPageProps) {
    const { city: cityParam, district: districtParam, pharmacy: pharmacyParam } = await params;

    const city = cities.find((c) => c.slug === cityParam) as City | undefined;
    if (!city) notFound();

    const district = city.districts.find((d) => d.slug === districtParam);
    if (!district) notFound();

    const pharmacyId = parsePharmacyId(pharmacyParam);
    if (!pharmacyId) notFound();

    const allPharmacies = await getDistrictPharmacies(cityParam, districtParam);
    const pharmacy = allPharmacies.find((p) => p.id === pharmacyId);

    const isOnDuty = !!pharmacy;
    const otherPharmacies = allPharmacies.filter((p) => p.id !== pharmacyId);

    // Not on duty today: look the id up. An unknown id (an old link) goes to the district's
    // list; a pharmacy of another district goes to its own page.
    let displayPharmacy = pharmacy;
    if (!displayPharmacy) {
        let known = null;
        try {
            known = await fetchPharmacy(pharmacyId);
        } catch {
            known = null;
        }
        if (!known) {
            if (otherPharmacies.length === 0) notFound();
            permanentRedirect(`/${cityParam}/${districtParam}/nobetci`);
        }
        if (known.districtSlug && known.districtSlug !== districtParam && city.districts.some((d) => d.slug === known.districtSlug)) {
            permanentRedirect(`/${cityParam}/${known.districtSlug}/${pharmacySlug(known.name, pharmacyId)}`);
        }
        displayPharmacy = known;
    }

    // one URL per pharmacy: a stale or hand-typed name part redirects to the current one
    const expectedSlug = pharmacySlug(displayPharmacy.name, pharmacyId);
    if (pharmacyParam !== expectedSlug) permanentRedirect(`/${cityParam}/${districtParam}/${expectedSlug}`);

    // MedicalBusiness JSON-LD
    const medicalBusinessSchema = pharmacy ? {
        "@context": "https://schema.org",
        "@type": "MedicalBusiness",
        "name": pharmacy.name,
        "address": {
            "@type": "PostalAddress",
            "streetAddress": pharmacy.address,
            "addressLocality": district.name,
            "addressRegion": city.name,
            "addressCountry": "TR",
        },
        "telephone": pharmacy.phone || undefined,
        ...dutyHoursSchema(pharmacy),
        ...(pharmacy.location.lat && pharmacy.location.lng ? {
            "geo": {
                "@type": "GeoCoordinates",
                "latitude": pharmacy.location.lat,
                "longitude": pharmacy.location.lng,
            },
        } : {}),
        "url": generateCanonicalUrl(`${cityParam}/${districtParam}/${pharmacySlug(pharmacy.name, pharmacy.id!)}`),
    } : null;

    return (
        <>
            {medicalBusinessSchema && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(medicalBusinessSchema) }}
                />
            )}
            <BreadcrumbJsonLd items={[
                { name: `${city.name} Nöbetçi Eczaneleri`, path: `/${cityParam}/nobetci` },
                { name: `${district.name} Nöbetçi Eczaneleri`, path: `/${cityParam}/${districtParam}/nobetci` },
                { name: displayPharmacy.name, path: `/${cityParam}/${districtParam}/${pharmacyParam}` },
            ]} />
            <PharmacyDetailView
                pharmacy={displayPharmacy}
                isOnDuty={isOnDuty}
                citySlug={cityParam}
                cityName={city.name}
                districtSlug={districtParam}
                districtName={district.name}
                otherPharmacies={otherPharmacies}
            />
        </>
    );
}
