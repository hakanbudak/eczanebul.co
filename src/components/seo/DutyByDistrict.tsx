import Link from "next/link";
import type { District, Pharmacy } from "@/types/pharmacy";
import { dutyHours, formatPhone, locative } from "@/utils/pharmacyFormat";
import { pharmacySlug } from "@/utils/seoHelpers";

interface DutyByDistrictProps {
    citySlug: string;
    cityName: string;
    districts: District[];
    pharmacies: Pharmacy[];
    dateLabel: string;
}

/**
 * A big city's duty pharmacies as plain HTML, one group per district. The interactive list
 * above asks for a district first, so without this the page would carry no pharmacy at all.
 */
export function DutyByDistrict({ citySlug, cityName, districts, pharmacies, dateLabel }: DutyByDistrictProps) {
    if (pharmacies.length === 0) return null;

    const groups = districts
        .map((district) => ({
            district,
            items: pharmacies.filter((p) => (p.districtSlug ? p.districtSlug === district.slug : p.district === district.name)),
        }))
        .filter((group) => group.items.length > 0);
    if (groups.length === 0) return null;

    return (
        <section className="w-full bg-dark-950 border-t border-dark-800 px-4 py-10">
            <div className="max-w-4xl mx-auto">
                <h2 className="text-base font-bold text-dark-200 mb-1">
                    {locative(cityName)} bugün nöbetçi eczaneler, ilçe ilçe
                </h2>
                <p className="text-xs text-dark-400 mb-6">
                    {dateLabel}: {groups.length} ilçede {pharmacies.length} nöbetçi eczane.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                    {groups.map(({ district, items }) => (
                        <div key={district.slug}>
                            <h3 className="text-sm font-semibold mb-2">
                                <Link
                                    href={`/${citySlug}/${district.slug}/nobetci`}
                                    className="text-primary-400 hover:text-primary-300"
                                >
                                    {district.name} nöbetçi eczaneleri ({items.length})
                                </Link>
                            </h3>
                            <ul className="space-y-2">
                                {items.map((pharmacy) => {
                                    const hours = dutyHours(pharmacy);
                                    return (
                                        <li key={pharmacy.id ?? `${pharmacy.name}-${pharmacy.address}`} className="text-xs leading-snug text-dark-400">
                                            {pharmacy.id ? (
                                                <Link
                                                    href={`/${citySlug}/${district.slug}/${pharmacySlug(pharmacy.name, pharmacy.id)}`}
                                                    className="font-semibold text-dark-200 hover:text-primary-300"
                                                >
                                                    {pharmacy.name}
                                                </Link>
                                            ) : (
                                                <span className="font-semibold text-dark-200">{pharmacy.name}</span>
                                            )}
                                            <span className="block">{pharmacy.address}</span>
                                            <span className="block">
                                                {pharmacy.phone && (
                                                    <a href={`tel:${pharmacy.phone}`} className="hover:text-primary-300">
                                                        {formatPhone(pharmacy.phone)}
                                                    </a>
                                                )}
                                                {pharmacy.phone && hours ? " · " : ""}
                                                {hours ? `Nöbet: ${hours}` : ""}
                                            </span>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
