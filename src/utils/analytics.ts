/**
 * Google Analytics events for the actions that mean the site helped someone:
 * calling a pharmacy, asking for directions, sharing one or a list.
 */
export type ContactEvent = "call_click" | "directions_click" | "share_click" | "share_list_click";

export interface EventParams {
    city?: string;
    district?: string;
    pharmacy_id?: number;
    source?: "card" | "detail" | "list";
}

declare global {
    interface Window {
        gtag?: (...args: unknown[]) => void;
    }
}

export function trackEvent(name: ContactEvent, params: EventParams = {}): void {
    if (typeof window === "undefined" || typeof window.gtag !== "function") return;
    window.gtag("event", name, params);
}
