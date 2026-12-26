import { getCityPage, getCityPageStaticParams, type CityPageData } from "./cities";
import {
  getCountryPage,
  type CountryBreadcrumbItem,
  type CountryFAQItem,
  type CountryPageData,
  type CountrySeoBlock,
} from "./countries";
import type { CommonListingContentBlock } from "@/utils/commonListingContent";
import type { ChartSectionApiData } from "@/components/charts/types";
import { resolveCityPage } from "@/utils/cityPageFetch";
import { resolveCountryPage } from "@/utils/countryPageFetch";
import type { ApiLocale } from "@/utils/fetch";

export interface CityCommunitiesPageData extends ChartSectionApiData {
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
  const title = `Communities in ${city.name}`;
  const description = `Explore popular communities in ${city.name} with APIL Properties. Compare lifestyle areas, family communities, waterfront districts and investment-focused locations.`;

  return {
    countrySlug: country.slug,
    citySlug: city.slug,
    cityName: city.name,
    route,
    hero: {
      title,
      description,
      image: city.hero.image,
      imageAlt: `${title} with APIL Properties`,
    },
    seo: {
      title: `${title} | APIL Properties`,
      description,
      keywords: `${city.name} communities, communities in ${city.name}, ${city.name} areas, ${city.name} real estate`,
    },
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: country.shortName, href: country.route },
      { label: city.name, href: city.route },
      { label: "Communities", href: route },
    ],
    heading: `Explore Communities in ${city.name}`,
    description:
      "Browse communities by lifestyle, location and property availability. Each card links to the full community guide and filtered property searches.",
    seoBlocks: [
      {
        title: `Find the Right Community in ${city.name}`,
        body: `${city.name} includes established districts, waterfront destinations, family villa areas and emerging investment communities. This listing page helps buyers and tenants move from city-level discovery into specific communities.`,
      },
      {
        title: "A Dynamic City Communities Listing",
        body: "The communities listing is resolved from the city slug and shared APIL UI components. Dubai, Abu Dhabi, Sharjah and future city pages can reuse the same route and template with city-specific community data.",
      },
    ],
    faqs: [
      {
        id: `${city.slug}-communities-faq-1`,
        question: `Which communities are popular in ${city.name}?`,
        answer:
          "Popular communities depend on budget, lifestyle, property type and commute needs. APIL helps compare communities using live property and area data.",
      },
      {
        id: `${city.slug}-communities-faq-2`,
        question: `Can I buy or rent from this ${city.name} communities page?`,
        answer:
          "Yes. Each community card links to filtered buy and rent property searches for that community.",
      },
      {
        id: `${city.slug}-communities-faq-3`,
        question: "Can this page support other cities?",
        answer:
          "Yes. The page uses city context and shared components, so each city slug can show its own communities without duplicating layout code.",
      },
    ],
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
  return getCityPageStaticParams();
}
