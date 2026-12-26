import {
  getCityPage,
  type CityPageData,
} from "./cities";
import {
  getCountryPage,
  type CountryBreadcrumbItem,
  type CountryFAQItem,
  type CountryPageData,
  type CountrySeoBlock,
} from "./countries";
import type { CommonListingContentBlock } from "@/utils/commonListingContent";
import {
  fetchCityPageStaticParams,
  resolveCityPage,
} from "@/utils/cityPageFetch";
import { resolveCountryPage } from "@/utils/countryPageFetch";
import type { ApiLocale } from "@/utils/fetch";

export interface CityCommunitiesPageData {
  countrySlug: string;
  citySlug: string;
  cityName: string;
  route: string;
  hero: {
    title: string;
    description: string;
    image: string;
    imageAlt: string;
  };
  seo: {
    title: string;
    description: string;
    keywords: string;
  };
  breadcrumbs: CountryBreadcrumbItem[];
  heading: string;
  description: string;
  seoBlocks: CountrySeoBlock[];
  seoContentHtml?: string;
  contentBlocks?: CommonListingContentBlock[];
  canonicalUrl?: string | null;
  apiContentBacked?: boolean;
  faqs: CountryFAQItem[];
}

function buildCityCommunitiesPage(
  country: CountryPageData,
  city: CityPageData,
): CityCommunitiesPageData {
  const route = `${city.route}/communities`;
  const title = `المجتمعات في ${city.name}`;
  const description = `استكشف المجتمعات الشهيرة في ${city.name} مع APIL Properties. قارن مناطق نمط الحياة والمجتمعات العائلية والمناطق المطلة على الواجهة البحرية والمواقع المناسبة للاستثمار.`;

  return {
    countrySlug: country.slug,
    citySlug: city.slug,
    cityName: city.name,
    route,
    hero: {
      title,
      description,
      image: city.hero.image,
      imageAlt: `${title} مع APIL Properties`,
    },
    seo: {
      title: `${title} | APIL Properties`,
      description,
      keywords: `مجتمعات ${city.name}, المجتمعات في ${city.name}, مناطق ${city.name}, عقارات ${city.name}`,
    },
    breadcrumbs: [
      { label: "الرئيسية", href: "/" },
      { label: country.shortName, href: country.route },
      { label: city.name, href: city.route },
      { label: "المجتمعات", href: route },
    ],
    heading: `استكشف المجتمعات في ${city.name}`,
    description:
      "تصفح المجتمعات حسب نمط الحياة والموقع وتوفر العقارات. كل بطاقة تنقلك إلى دليل المجتمع الكامل ونتائج البحث المفلترة.",
    seoBlocks: [],
    faqs: [],
  };
}

export function getCityCommunitiesPage(
  countrySlug: string,
  citySlug: string,
): CityCommunitiesPageData | null {
  const country = getCountryPage(countrySlug);
  const city = getCityPage(countrySlug, citySlug);

  if (!country || !city) {
    return null;
  }

  return buildCityCommunitiesPage(country, city);
}

export async function resolveCityCommunitiesPage(
  countrySlug: string,
  citySlug: string,
  locale?: ApiLocale,
): Promise<CityCommunitiesPageData | null> {
  const [country, city] = await Promise.all([
    resolveCountryPage(countrySlug, locale),
    resolveCityPage(countrySlug, citySlug, locale),
  ]);

  if (!country || !city) {
    return null;
  }

  return buildCityCommunitiesPage(country, city);
}

export function getCityCommunitiesStaticParams() {
  return fetchCityPageStaticParams("ar");
}
