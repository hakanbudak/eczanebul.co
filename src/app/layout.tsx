import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Providers from "@/components/common/Providers";
import { SITE_URL } from "@/utils/seoHelpers";
import CookieConsent from "@/components/common/CookieConsent";

const GA_ID = "G-NFJXFWQFN6";
const GA_BOOTSTRAP = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
gtag('js',new Date());gtag('config','${GA_ID}');
window.__loadGa=function(){if(window.__gaLoaded)return;window.__gaLoaded=true;
gtag('consent','update',{analytics_storage:'granted'});
var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${GA_ID}';document.head.appendChild(s);};
try{if(localStorage.getItem('cookieConsent')==='granted')window.__loadGa();}catch(e){}`;

// latin-ext carries the Turkish letters (ş, ğ, ı, İ)
const geist = Geist({ subsets: ["latin", "latin-ext"], variable: "--font-geist" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Nöbetçi Eczane — Bugün Nöbetçi Eczaneler",
  description:
    "Türkiye genelinde bugün nöbetçi eczaneleri harita üzerinde bulun, yol tarifi alın. 81 ilde güncel listeye anında ulaşın.",
  alternates: {
    canonical: SITE_URL,
  },
  icons: {
    icon: [
      { url: '/icon.png', type: 'image/png', sizes: '192x192' }
    ],
    apple: [
      { url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }
    ],
    other: [
      { rel: 'apple-touch-icon-precomposed', url: '/apple-icon-precomposed.png' }
    ]
  },
  openGraph: {
    title: "Nöbetçi Eczane — Bugün Nöbetçi Eczaneler",
    description: "Türkiye genelinde bugün nöbetçi eczaneleri harita üzerinde bulun.",
    url: SITE_URL,
    siteName: "Nöbetçi Eczane",
    locale: "tr_TR",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 } },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={geist.variable}>
      <head>
        <script async src="https://w.appzi.io/w.js?token=nIKkb"></script>
        {/* Google Analytics runs only after consent (components/common/CookieConsent.tsx):
            events queue in dataLayer, and the library is fetched by __loadGa once accepted. */}
        <script dangerouslySetInnerHTML={{ __html: GA_BOOTSTRAP }} />
      </head>
      <body className={geist.className}>
        <Providers>{children}</Providers>
        <CookieConsent />
      </body>
    </html>
  );
}
