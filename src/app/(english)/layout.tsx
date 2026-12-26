import Script from "next/script";
import { Inter, Figtree } from "next/font/google";
import "./globals.css";
import EnglishHeader from "@/en_components/EnglishHeader";
import Footer from "@/en_components/footer";
import { ToastContainer } from "react-toastify";
import { CachedFetch } from "@/utils/fetch";
import type { IContactUs, IContactUsResponse } from "@/types/contactUs";
import { TanstackProvider } from "@/en_components/provider/tanstack-provider";
import { CurrencyProvider } from "@/context/CurrencyContext";
import {
  fetchNavigationMarkets,
  fetchNavigationMenus,
  fetchFooterNavigationMenus,
} from "@/utils/navigationMenuFetch";
import { fetchContactUsMap } from "@/utils/contactUsFetch";
import { WebMCPProvider } from "@/components/WebMCPProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  preload: true,
  fallback: ["system-ui", "arial"],
});

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
  preload: true,
  fallback: ["system-ui", "arial"],
});

export const metadata = {
  title: "APIL Properties | UAE Real Estate & Off-Plan Projects",
  description:
    "Explore UAE properties, off-plan projects, communities and real estate services with APIL Properties.",
  keywords:
    "UAE real estate, Dubai properties, off-plan projects, APIL Properties",
  robots: "index, follow",
  author: "APIL Properties Team",
  icons: {
    icon: "/favicon.png?v=2",
    shortcut: "/favicon.png?v=2",
    apple: "/favicon.png?v=2",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [
    resContactUs,
    navigationMarkets,
    uaeVideosHubAvailable,
    uaeQuestionsHubAvailable,
  ] = await Promise.all([
    CachedFetch<IContactUsResponse>("contact-us"),
    fetchNavigationMarkets(),
    CachedFetch<{ data?: unknown[] }>(
      "videos?filter[country.slug]=uae&per_page=1",
      3600,
    ).then((response) => Boolean(response.data?.length)).catch(() => false),
    CachedFetch<{ data?: unknown[] }>(
      "questions?filter[country_slug]=uae&per_page=1",
      3600,
    ).then((response) => Boolean(response.data?.length)).catch(() => false),
  ]);

  const [navigationMenus, footerMenus, contactUsMap] = await Promise.all([
    fetchNavigationMenus(navigationMarkets),
    fetchFooterNavigationMenus(navigationMarkets),
    fetchContactUsMap(navigationMarkets),
  ]);

  const contactUs: IContactUs = resContactUs.data[0];
  const imgBase = process.env.NEXT_PUBLIC_IMG_URL;
  const gaId = process.env.NEXT_PUBLIC_GA_ID ?? "G-M12CFJ4CE9";
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID ?? "hmql2q4kpm";

  return (
    <html lang="en">
      <head>
        {imgBase && <link rel="preconnect" href={imgBase} crossOrigin="" />}
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://www.clarity.ms" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon.png?v=2" />
        <link rel="shortcut icon" href="/favicon.png?v=2" />
        <link rel="apple-touch-icon" href="/favicon.png?v=2" />
        <meta
          name="google-site-verification"
          content="bfM8QOANzEdacKAC65aqjMpabjvLc2HTOckytsqRmJo"
        />
        {gaId && (
          <>
            <Script
              id="ga-script-loader"
              strategy="lazyOnload"
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            />
            <Script
              id="ga-script-init"
              strategy="lazyOnload"
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', '${gaId}');`,
              }}
            />
          </>
        )}
        {clarityId && (
          <Script
            id="clarity-script"
            strategy="lazyOnload"
            dangerouslySetInnerHTML={{
              __html: `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "${clarityId}");`,
            }}
          />
        )}
        {!imgBase && (
          <link
            rel="preconnect"
            href="https://d2vz8s9a2x55ru.cloudfront.net"
            crossOrigin="anonymous"
          />
        )}
        <link rel="dns-prefetch" href="https://img.youtube.com" />
      </head>
      <body
        className={`${inter.variable} ${figtree.variable} antialiased max-w-[1920px] mx-auto`}
      >
        <CurrencyProvider>
          <EnglishHeader
            contactUs={contactUs}
            navigationMarkets={navigationMarkets}
            navigationMenus={navigationMenus}
            uaeVideosHubAvailable={uaeVideosHubAvailable}
            uaeQuestionsHubAvailable={uaeQuestionsHubAvailable}
          />
          <TanstackProvider>{children}</TanstackProvider>
          <Footer
            contactUs={contactUs}
            contactUsMap={contactUsMap}
            footerMenus={footerMenus}
          />
        </CurrencyProvider>
        <ToastContainer />
        <WebMCPProvider />
      </body>
    </html>
  );
}
