import type { MetadataRoute } from "next";

// Lets visitors add the site to their home screen and open it like an app.
export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "Nöbetçi Eczane — eczanebul.co",
        short_name: "Nöbetçi Eczane",
        description: "Bugün nöbetçi eczaneleri harita üzerinde bulun, nöbet saatlerini görün, yol tarifi alın.",
        start_url: "/",
        display: "standalone",
        background_color: "#0b1220",
        theme_color: "#0b1220",
        lang: "tr",
        icons: [
            { src: "/icon.png", sizes: "1024x1024", type: "image/png", purpose: "any" },
            { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
        ],
    };
}
