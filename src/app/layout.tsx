import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import ClientEffects from "@/components/ClientEffects";
import ChatWidgetLoader from "@/components/ChatWidgetLoader";
import {
  ADSENSE_CLIENT,
  OG_DEFAULT_IMAGE,
  OWNER_EMAIL,
  OWNER_NAME,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from "@/lib/site";
import {
  GOOGLE_FC_ERROR_PROTECTION_SCRIPT,
  GOOGLE_FC_SIGNAL_SCRIPT,
  GOOGLE_FC_SRC,
} from "@/lib/adsense-recovery";
import AmazonClickTracker from "./AmazonClickTracker";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "CelularEstable | Guías de Gimbals, Estabilizadores y Video Móvil",
    template: "%s",
  },
  description:
    "Comparativas técnicas de gimbals de 3 ejes, trípodes con seguimiento IA 360°, soportes antivibración para moto y accesorios de video móvil para iPhone y Android.",
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: SITE_NAME,
    url: `${SITE_URL}/`,
    images: [
      {
        url: OG_DEFAULT_IMAGE,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} — ${SITE_TAGLINE}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CelularEstable | Guías de Gimbals, Estabilizadores y Video Móvil",
    description:
      "Comparativas técnicas de gimbals de 3 ejes, trípodes con seguimiento IA 360°, soportes antivibración para moto y accesorios de video móvil para iPhone y Android.",
    images: [OG_DEFAULT_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#org`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        email: OWNER_EMAIL,
        founder: OWNER_NAME,
        description: SITE_TAGLINE,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        inLanguage: "es",
        publisher: { "@id": `${SITE_URL}/#org` },
      },
    ],
  };

  return (
    <html lang="es" className={`${sans.variable} ${display.variable}`}>
      <head>
        <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
        <link rel="preconnect" href="https://pagead2.googlesyndication.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://fundingchoicesmessages.google.com" crossOrigin="anonymous" />
        <meta name="google-adsense-account" content={ADSENSE_CLIENT} />
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
        <script async src={GOOGLE_FC_SRC} />
        <script dangerouslySetInnerHTML={{ __html: GOOGLE_FC_SIGNAL_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: GOOGLE_FC_ERROR_PROTECTION_SCRIPT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
      </head>
      <body>
        {children}
        <ClientEffects />
        <ChatWidgetLoader />
              <AmazonClickTracker />
      </body>
    </html>
  );
}
