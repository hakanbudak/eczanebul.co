import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
    title: "Sayfa bulunamadı | Nöbetçi Eczane",
    robots: { index: false, follow: true },
};

const POPULAR = [
    { href: "/istanbul/nobetci", label: "İstanbul" },
    { href: "/ankara/nobetci", label: "Ankara" },
    { href: "/izmir/nobetci", label: "İzmir" },
    { href: "/bursa/nobetci", label: "Bursa" },
    { href: "/antalya/nobetci", label: "Antalya" },
];

export default function NotFound() {
    return (
        <main className="min-h-[100dvh] bg-dark-900 text-dark-200 flex items-center justify-center px-6 py-16">
            <div className="max-w-md text-center space-y-5">
                <p className="text-xs font-semibold tracking-[0.2em] text-primary-400">404</p>
                <h1 className="text-2xl font-black text-dark-100">Bu sayfa bulunamadı</h1>
                <p className="text-sm leading-relaxed text-dark-400">
                    Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir. Nöbetçi eczaneleri ana sayfadan
                    il ve ilçe seçerek bulabilirsiniz.
                </p>
                <Link
                    href="/"
                    className="inline-block h-11 px-5 leading-[44px] rounded-xl bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold transition-colors"
                >
                    Nöbetçi eczane bul
                </Link>
                <ul className="flex flex-wrap justify-center gap-2 pt-2">
                    {POPULAR.map((city) => (
                        <li key={city.href}>
                            <Link
                                href={city.href}
                                className="inline-block text-xs px-3 py-1.5 rounded-lg bg-dark-800 hover:bg-dark-700 text-dark-300 hover:text-primary-300 border border-dark-700/50 transition-all"
                            >
                                {city.label} nöbetçi eczaneleri
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </main>
    );
}
