import { cities } from "@/data/cities";
import type { City } from "@/types/pharmacy";

/** The visitor's province guessed from their IP (this site's /api/geo); null when unknown. */
export async function cityFromIp(): Promise<City | null> {
    try {
        const response = await fetch("/api/geo", { cache: "no-store" });
        if (!response.ok) return null;
        const { plate } = (await response.json()) as { plate: number | null };
        return cities.find((c) => c.plateCode === plate) ?? null;
    } catch {
        return null;
    }
}
