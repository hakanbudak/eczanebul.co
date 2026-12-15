"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Asks before Google Analytics runs. The GA library is not loaded until the visitor accepts
 * (see the inline script in app/layout.tsx); the answer is kept in localStorage.
 */
export const CONSENT_KEY = "cookieConsent";
export const OPEN_PREFERENCES_EVENT = "open-cookie-preferences";
/** HomeView fires this when the first-visit location question is answered. */
export const LOCATION_PROMPT_ANSWERED = "location-prompt-answered";

/** On the home page the location question comes first; the cookie banner waits for its answer. */
function locationPromptPending(): boolean {
    try {
        return location.pathname === "/" && !localStorage.getItem("locationPermission");
    } catch {
        return false;
    }
}

declare global {
    interface Window {
        __loadGa?: () => void;
    }
}

export function openCookiePreferences() {
    window.dispatchEvent(new Event(OPEN_PREFERENCES_EVENT));
}

function clearGaCookies() {
    for (const cookie of document.cookie.split(";")) {
        const name = cookie.split("=")[0].trim();
        if (!name.startsWith("_ga")) continue;
        const parts = location.hostname.split(".");
        // GA sets its cookies on the registrable domain (".eczanebul.co")
        for (let i = 0; i < parts.length - 1; i++) {
            const domain = parts.slice(i).join(".");
            document.cookie = `${name}=; Max-Age=0; path=/; domain=.${domain}`;
        }
        document.cookie = `${name}=; Max-Age=0; path=/`;
    }
}

export default function CookieConsent() {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const show = () => setOpen(true);
        window.addEventListener(OPEN_PREFERENCES_EVENT, show);
        try {
            // after mount only: localStorage does not exist during server rendering
            if (!localStorage.getItem(CONSENT_KEY)) {
                if (locationPromptPending()) window.addEventListener(LOCATION_PROMPT_ANSWERED, show, { once: true });
                else queueMicrotask(show);
            }
        } catch {
            // storage blocked: GA stays off and we do not ask
        }
        return () => {
            window.removeEventListener(OPEN_PREFERENCES_EVENT, show);
            window.removeEventListener(LOCATION_PROMPT_ANSWERED, show);
        };
    }, []);

    const answer = (granted: boolean) => {
        let previous: string | null = null;
        try {
            previous = localStorage.getItem(CONSENT_KEY);
            localStorage.setItem(CONSENT_KEY, granted ? "granted" : "denied");
        } catch {
            // ignore
        }
        setOpen(false);
        if (granted) {
            window.__loadGa?.();
        } else if (previous === "granted") {
            // withdrawn: drop GA's cookies and reload so the library is gone
            clearGaCookies();
            location.reload();
        }
    };

    if (!open) return null;

    return (
        <div role="dialog" aria-label="Çerez tercihleri" className="fixed inset-x-0 bottom-0 z-[10000] p-3 sm:p-4 pointer-events-none">
            <div className="pointer-events-auto mx-auto max-w-2xl bg-dark-800 border border-dark-600/60 rounded-2xl shadow-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                <p className="text-xs text-dark-300 leading-relaxed flex-1">
                    Siteyi nasıl kullandığınızı anonim olarak ölçmek için izninizle Google Analytics çerezleri kullanıyoruz.
                    Reddederseniz site aynı şekilde çalışır.{" "}
                    <Link href="/gizlilik" className="text-primary-400 underline underline-offset-2">Gizlilik ve çerezler</Link>
                </p>
                <div className="flex gap-2 shrink-0">
                    <button
                        onClick={() => answer(false)}
                        className="flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-semibold bg-dark-700 hover:bg-dark-600 text-dark-200 border border-dark-600/50"
                    >
                        Reddet
                    </button>
                    <button
                        onClick={() => answer(true)}
                        className="flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-semibold bg-primary-600 hover:bg-primary-500 text-white"
                    >
                        Kabul Et
                    </button>
                </div>
            </div>
        </div>
    );
}
