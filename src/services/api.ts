import axios from "axios";

/**
 * eczanebul API client.
 *
 * On the server it calls the API directly with the server-held token (EZB_API_TOKEN, never
 * sent to the browser). In the browser it calls this site's own /v1 route, which adds the
 * token on the server (src/app/v1/[...path]/route.ts).
 */
export const EZB_API_BASE_URL = (process.env.EZB_API_BASE_URL || "https://eczanebul-api.selamet.dev").replace(
    /\/+$/,
    ""
);

const isServer = typeof window === "undefined";

const api = axios.create({
    baseURL: isServer ? EZB_API_BASE_URL : "",
    headers: {
        Accept: "application/json",
    },
    timeout: 15000,
});

api.interceptors.request.use((config) => {
    if (isServer && process.env.EZB_API_TOKEN) {
        config.headers.Authorization = `Bearer ${process.env.EZB_API_TOKEN}`;
    }
    return config;
});

export default api;
