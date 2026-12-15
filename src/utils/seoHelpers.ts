export const citySlug = (name: string): string => {
    return name
        .toLowerCase()
        .replace(/ğ/g, 'g')
        .replace(/ü/g, 'u')
        .replace(/ş/g, 's')
        .replace(/ı/g, 'i')
        .replace(/ö/g, 'o')
        .replace(/ç/g, 'c')
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
};

export const pharmacySlug = (name: string, id: number): string => {
    // Turkish lower-casing: 'İ' -> 'i' and 'I' -> 'ı' (plain toLowerCase leaves a combining dot after 'i')
    const nameSlug = name
        .toLocaleLowerCase('tr-TR')
        .replace(/ğ/g, 'g')
        .replace(/ü/g, 'u')
        .replace(/ş/g, 's')
        .replace(/ı/g, 'i')
        .replace(/ö/g, 'o')
        .replace(/ç/g, 'c')
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
    return `${nameSlug}-${id}`;
};

export const parsePharmacyId = (slug: string): number | null => {
    const parts = slug.split('-');
    const id = parseInt(parts[parts.length - 1], 10);
    return isNaN(id) ? null : id;
};

// The one canonical host: eczanebul.co redirects to www, so every canonical, sitemap and
// schema URL names www (a canonical that redirects sends Google mixed signals).
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.eczanebul.co').replace(/\/+$/, '');

export const generateCanonicalUrl = (path: string): string => {
    return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
};

/** The site's link preview (app/opengraph-image.tsx); a page that sets openGraph must list it again. */
export const OG_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: "Nöbetçi Eczane — eczanebul.co" };
