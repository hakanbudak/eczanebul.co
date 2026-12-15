"use client";

import Link from "next/link";
import { openCookiePreferences } from "./CookieConsent";

/** Privacy, cookie preferences and the developer API: reachable from every page. */
export default function FooterLinks({ className = "" }: { className?: string }) {
    return (
        <nav aria-label="Site bilgileri" className={`flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-dark-500 ${className}`}>
            <Link href="/gizlilik" className="hover:text-primary-400 transition-colors">Gizlilik ve Çerezler</Link>
            <button onClick={openCookiePreferences} className="hover:text-primary-400 transition-colors">Çerez Tercihleri</button>
            <a
                href="https://api.eczanebul.co/?utm_source=eczanebul.co&utm_medium=footer"
                target="_blank"
                rel="noopener"
                className="hover:text-primary-400 transition-colors"
            >
                Geliştiriciler için Nöbetçi Eczane API
            </a>
        </nav>
    );
}
