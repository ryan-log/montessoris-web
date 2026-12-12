import { Suspense } from "react"
import type { Metadata } from "next"
import localFont from "next/font/local"
import Script from "next/script"
import Header from "@/components/Header"
import Footer from "@/components/Footer"
import GoogleAdsense from "@/components/GoogleAdsense"
import "./globals.css"
import CounselWidget from "@/features/counsel/CounselWidget"
import { absoluteUrl, siteConfig } from "@/lib/site"

// Use the bundled font for Latin text and system Korean fonts for CJK.
const bodySans = localFont({
  src: "./fonts/GeistVF.woff",
  weight: "100 900",
  variable: "--font-sans",
  display: "swap",
})

// Utility: measurements, eyebrows, age labels — the "precise materials" voice.
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-mono",
  weight: "100 900",
})

const gtmContainer = "GTM-PZRT52KL"
const gtmOrigin = "https://www.googletagmanager.com"

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} 교육 블로그`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: ["몬테소리", "유아 교육", "준비된 환경", "몬테소리 교구", "가정 활동"],
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    title: `${siteConfig.name} 교육 블로그`,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    locale: siteConfig.locale,
    type: "website",
    images: [
      {
        url: absoluteUrl(siteConfig.ogImage),
        width: 1250,
        height: 782,
        alt: "낮은 나무 선반 앞에서 아이가 블록을 옮기는 가정 활동 공간",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} 교육 블로그`,
    description: siteConfig.description,
    images: [absoluteUrl(siteConfig.ogImage)],
  },
  other: {
    "google-adsense-account": "ca-pub-1586372003132738",
  },
  verification: {
    google: siteConfig.verification.google || undefined,
    other: siteConfig.verification.naver
      ? { "naver-site-verification": siteConfig.verification.naver }
      : undefined,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const isProduction = process.env.NODE_ENV === "production"

  return (
    <html lang="ko">
      <head>
        {isProduction && (
          <>
            <link
              rel="preconnect"
              href="https://pagead2.googlesyndication.com"
              crossOrigin="anonymous"
            />
            <GoogleAdsense pId="ca-pub-1586372003132738" />
          </>
        )}
      </head>
      <body
        className={`${bodySans.variable} ${geistMono.variable} antialiased bg-paper text-ink`}
      >
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        {/* Google Tag Manager (noscript) */}
        {isProduction && (
          <noscript>
            <iframe
              src={`${gtmOrigin}/ns.html?id=${gtmContainer}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}
        {/* End Google Tag Manager (noscript) */}
        {isProduction && (
          <Script id="montessoris-gtm-fallback" strategy="afterInteractive">
            {`
              (() => {
                const dataLayer = window.dataLayer ||= [];
                if (dataLayer.some(entry => entry?.event === "gtm.js")) return;

                dataLayer.unshift({ "gtm.start": Date.now(), event: "gtm.js" });
                const container = document.createElement("script");
                container.async = true;
                container.src = "${gtmOrigin}/gtm.js?id=${gtmContainer}";
                document.head.appendChild(container);
              })();
            `}
          </Script>
        )}
        <Header />
        <main id="main-content" tabIndex={-1}>{children}</main>
        <Footer />
        <Suspense fallback={null}>
          <CounselWidget />
        </Suspense>
      </body>
    </html>
  )
}
