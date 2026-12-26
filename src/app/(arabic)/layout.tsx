import { Amiri } from "next/font/google";
import "./ar/globals.css";
import ArabicHeader from "@/ar_components/ArabicHeader";
import Footer from "@/ar_components/footer";
import { ToastContainer } from "react-toastify";
import { CachedFetchAr } from "@/utils/fetchAr";
import type { IContactUs, IContactUsResponse } from "@/types/contactUs";
import { TanstackProvider } from "@/ar_components/provider/tanstack-provider";
import { CurrencyProvider } from "@/context/CurrencyContext";
import {
  fetchNavigationMarkets,
  fetchNavigationMenus,
  fetchFooterNavigationMenus,
} from "@/utils/navigationMenuFetch";
import type {
  NavigationMarketLink,
  NavigationMenuMap,
  DynamicNavigationMenuItem,
} from "@/utils/navigationMenuFetch";
import { fetchContactUsMap } from "@/utils/contactUsFetch";

// Arabic font (Amiri)
const amiri = Amiri({
  subsets: ["arabic"],
  weight: "400",
  variable: "--font-amiri",
  display: "swap",
  preload: true,
  fallback: ["system-ui", "arial"],
});

export const metadata = {
  title: "عقارات APIL | عقارات ومشاريع على الخارطة في الإمارات",
  description:
    "استكشف عقارات الإمارات والمشاريع على الخارطة والمجتمعات والخدمات العقارية مع APIL Properties.",
  keywords:
    "عقارات الإمارات، عقارات دبي، مشاريع على الخارطة، APIL Properties",
  robots: "index, follow",
  author: "APIL Properties Team",
  icons: {
    icon: "/favicon.png?v=2",
    shortcut: "/favicon.png?v=2",
    apple: "/favicon.png?v=2",
  },
};

function prefixArabicHref(href: string) {
  if (
    !href ||
    href === "#" ||
    href.startsWith("/ar") ||
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:")
  ) {
    return href;
  }

  return href.startsWith("/") ? `/ar${href}` : href;
}

function prefixArabicNavigationMarkets(
  markets: NavigationMarketLink[],
): NavigationMarketLink[] {
  return markets.map((market) => ({
    ...market,
    href: prefixArabicHref(market.href),
  }));
}

function prefixArabicNavigationMenus(
  navigationMenus: NavigationMenuMap,
): NavigationMenuMap {
  return Object.fromEntries(
    Object.entries(navigationMenus || {}).map(([slug, items]) => [
      slug,
      (items as DynamicNavigationMenuItem[]).map((item) => ({
        ...item,
        href: item.href ? prefixArabicHref(item.href) : item.href,
        children: item.children?.map((child) => ({
          ...child,
          href: prefixArabicHref(child.href),
        })),
        groups: item.groups?.map((group) => ({
          ...group,
          title: group.title,
          items: group.items.map((child) => ({
            ...child,
            href: prefixArabicHref(child.href),
          })),
        })),
      })),
    ]),
  );
}

export default async function ArRootLayout({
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
    CachedFetchAr<IContactUsResponse>("contact-us?"),
    fetchNavigationMarkets("ar"),
    CachedFetchAr<{ data?: unknown[] }>(
      "videos?filter[country.slug]=uae&per_page=1",
      3600,
    )
      .then((response) => Boolean(response.data?.length))
      .catch(() => false),
    CachedFetchAr<{ data?: unknown[] }>(
      "questions?filter[country_slug]=uae&per_page=1",
      3600,
    )
      .then((response) => Boolean(response.data?.length))
      .catch(() => false),
  ]);

  const [navigationMenus, footerMenus, contactUsMap] = await Promise.all([
    fetchNavigationMenus(navigationMarkets, "ar"),
    fetchFooterNavigationMenus(navigationMarkets, "ar"),
    fetchContactUsMap(navigationMarkets, "ar"),
  ]);

  const prefixedNavigationMarkets =
    prefixArabicNavigationMarkets(navigationMarkets);
  const prefixedNavigationMenus = prefixArabicNavigationMenus(navigationMenus);
  const contactUs: IContactUs = resContactUs.data[0];

  return (
    <html lang="ar" dir="rtl" className={amiri.variable}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />

        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon.png?v=2"
        />
        <link rel="shortcut icon" href="/favicon.png?v=2" />
        <link rel="apple-touch-icon" href="/favicon.png?v=2" />
        <link
          rel="preconnect"
          href="https://d2vz8s9a2x55ru.cloudfront.net"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="https://d2vz8s9a2x55ru.cloudfront.net" />
        <link rel="dns-prefetch" href="https://img.youtube.com" />
        <meta name="msvalidate.01" content="BFED91FCA21535730DB0EF7FF19CBFD0" />
      </head>
      <body className="antialiased max-w-[1920px] mx-auto rtl">
        <CurrencyProvider>
          <ArabicHeader
            contactUs={contactUs}
            navigationMarkets={prefixedNavigationMarkets}
            navigationMenus={prefixedNavigationMenus}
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
      </body>
    </html>
  );
}
