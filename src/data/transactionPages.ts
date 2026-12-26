import { getCityPage, getCityPageStaticParams } from "./cities";
import { buildCommunityDetailPage } from "./communityDetails";
import {
  getCountryPage,
  type CountryBreadcrumbItem,
  type CountryFAQItem,
  type CountryImageCard,
  type CountrySeoBlock,
} from "./countries";
import type { CommunityDetailData } from "@/utils/communityDetailFetch";
import type { CommonListingContentBlock } from "@/utils/commonListingContent";
import type { ChartSectionApiData } from "@/components/charts/types";

export type TransactionPageType = "offplan" | "resale";

export interface TransactionListingPageData extends ChartSectionApiData {
  countrySlug: string;
  citySlug: string;
  communitySlug?: string;
  scope: "city" | "community";
  transactionType: TransactionPageType;
  route: string;
  cityName: string;
  countryShortName: string;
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
  filters: string[];
  listingHeading: string;
  listingFallbackCount: string;
  relatedHeading?: string;
  relatedCards?: CountryImageCard[];
  developersHeading?: string;
  seoBlocks: CountrySeoBlock[];
  seoContentHtml?: string;
  contentBlocks?: CommonListingContentBlock[];
  canonicalUrl?: string | null;
  apiContentBacked?: boolean;
  recommended_searches?: boolean;
  locationName?: string;
  faqs: CountryFAQItem[];
}

const transactionConfig = {
  offplan: {
    label: "Off-Plan Properties",
    routeSegment: "offplan",
    listingHeading: "Off-Plan Projects",
    fallbackCount: "1,250+",
    keywords: "off-plan projects, new launch properties, payment plan properties",
  },
  resale: {
    label: "Resale Properties",
    routeSegment: "resale",
    listingHeading: "Resale Properties",
    fallbackCount: "8,500+",
    keywords: "resale properties, ready homes, ready apartments",
  },
} as const;

export function getCityTransactionPage({
  countrySlug,
  citySlug,
  transactionType,
  countryPage,
  cityPage,
}: {
  countrySlug: string;
  citySlug: string;
  transactionType: TransactionPageType;
  countryPage?: ReturnType<typeof getCountryPage>;
  cityPage?: ReturnType<typeof getCityPage>;
}): TransactionListingPageData | null {
  const country = countryPage || getCountryPage(countrySlug);
  const city = cityPage || getCityPage(countrySlug, citySlug);
  const config = transactionConfig[transactionType];

  if (!country || !city) {
    return null;
  }

  const route = `${city.route}/${config.routeSegment}`;
  const title = `${config.label} in ${city.name}`;
  const description =
    transactionType === "offplan"
      ? `Explore off-plan projects in ${city.name} with flexible payment plans, developer launches and investment-focused opportunities.`
      : `Browse resale properties in ${city.name}, including ready and near-ready homes across established communities.`;

  return {
    countrySlug: country.slug,
    citySlug: city.slug,
    scope: "city",
    transactionType,
    route,
    cityName: city.name,
    countryShortName: country.shortName,
    hero: {
      title,
      description,
      image:
        transactionType === "offplan"
          ? country.offPlan.hero.image
          : country.resale.hero.image,
      imageAlt: `${title} with APIL Properties`,
    },
    seo: {
      title: `${title} | APIL Properties`,
      description,
      keywords: `${config.keywords} in ${city.name}, ${city.name} real estate, APIL Properties`,
    },
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: country.shortName, href: country.route },
      { label: city.name, href: city.route },
      { label: title, href: route },
    ],
    filters:
      transactionType === "offplan"
        ? country.offPlan.filters
        : country.resale.filters,
    listingHeading: config.listingHeading,
    listingFallbackCount: config.fallbackCount,
    relatedHeading:
      transactionType === "resale"
        ? `Top Communities for Resale in ${city.name}`
        : undefined,
    relatedCards: transactionType === "resale" ? city.communities : undefined,
    developersHeading:
      transactionType === "offplan"
        ? `Top Developers in ${city.name}`
        : undefined,
    seoBlocks: [
      {
        title: `Explore ${title}`,
        body:
          transactionType === "offplan"
            ? `${city.name} has a strong pipeline of new residential launches across apartments, villas, townhouses and branded developments. This page keeps the city-level off-plan journey focused on live projects, filters, SEO content and FAQs.`
            : `${city.name} resale properties help buyers compare ready homes, established communities, current prices and practical ownership options. This page keeps resale discovery structured by city while reusing the same APIL design system.`,
      },
      {
        title: `A Dynamic ${city.name} ${config.label} Page`,
        body: `The city transaction page is powered by reusable templates and city data. Future cities such as Abu Dhabi, Sharjah, Ras Al Khaimah, Ajman, Fujairah and Umm Al Quwain can use the same structure without duplicating page code.`,
      },
    ],
    faqs: [
      {
        id: `${city.slug}-${transactionType}-faq-1`,
        question: `Are ${config.label.toLowerCase()} in ${city.name} good for investment?`,
        answer:
          "They can be strong options when price, community demand, handover or readiness, property type and long-term rental potential are reviewed carefully.",
      },
      {
        id: `${city.slug}-${transactionType}-faq-2`,
        question: `Can foreigners buy property in ${city.name}?`,
        answer:
          "Foreign buyers can purchase eligible properties in designated freehold areas, subject to the rules that apply to the selected community and project.",
      },
      {
        id: `${city.slug}-${transactionType}-faq-3`,
        question: "Can this page support other cities?",
        answer:
          "Yes. The route uses city data, shared APIL templates and reusable listing sections, so other city slugs can use the same UI with different API filters and content.",
      },
    ],
  };
}

export function getCityTransactionStaticParams(
  transactionType: TransactionPageType,
) {
  return getCityPageStaticParams().map(({ country, city }) => ({
    country,
    city,
    transactionType,
  }));
}

export function getCommunityTransactionPage({
  countrySlug,
  citySlug,
  communityData,
  transactionType,
  countryPage,
  cityPage,
}: {
  countrySlug: string;
  citySlug: string;
  communityData: CommunityDetailData;
  transactionType: TransactionPageType;
  countryPage?: ReturnType<typeof getCountryPage>;
  cityPage?: ReturnType<typeof getCityPage>;
}): TransactionListingPageData | null {
  const country = countryPage || getCountryPage(countrySlug);
  const city = cityPage || getCityPage(countrySlug, citySlug);
  const communityPage = buildCommunityDetailPage(
    countrySlug,
    citySlug,
    communityData,
    { country, city },
  );
  const config = transactionConfig[transactionType];

  if (!country || !city || !communityPage) {
    return null;
  }

  const route = `${communityPage.route}/${config.routeSegment}`;
  const title = `${config.label} in ${communityData.name}`;
  const description =
    transactionType === "offplan"
      ? `Explore off-plan projects in ${communityData.name} with flexible payment plans, developer launches and investment-focused opportunities.`
      : `Browse resale properties in ${communityData.name}, including ready and near-ready homes across this established community.`;

  return {
    countrySlug: country.slug,
    citySlug: city.slug,
    communitySlug: communityData.slug,
    scope: "community",
    transactionType,
    route,
    cityName: communityData.name,
    countryShortName: country.shortName,
    hero: {
      title,
      description,
      image:
        transactionType === "offplan"
          ? communityPage.hero.image
          : country.resale.hero.image,
      imageAlt: `${title} with APIL Properties`,
    },
    seo: {
      title: `${title} | APIL Properties`,
      description,
      keywords: `${config.keywords} in ${communityData.name}, ${city.name} communities, APIL Properties`,
    },
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: country.shortName, href: country.route },
      { label: city.name, href: city.route },
      { label: "Communities", href: `${city.route}/communities` },
      { label: communityData.name, href: communityPage.route },
      { label: title, href: route },
    ],
    filters:
      transactionType === "offplan"
        ? country.offPlan.filters
        : country.resale.filters,
    listingHeading: config.listingHeading,
    listingFallbackCount: config.fallbackCount,
    developersHeading: undefined,
    seoBlocks: [
      {
        title: `Explore ${title}`,
        body:
          transactionType === "offplan"
            ? `${communityData.name} off-plan projects help buyers compare new launches, payment plans, developers and handover timelines inside ${city.name}.`
            : `${communityData.name} resale properties help buyers compare ready homes, layouts, current prices and community access before shortlisting options.`,
      },
      {
        title: `A Dynamic ${communityData.name} ${config.label} Page`,
        body: "The community transaction page uses the same reusable APIL template as country and city transaction pages, with community-specific breadcrumbs, content and API filters.",
      },
    ],
    faqs: [
      {
        id: `${communityData.slug}-${transactionType}-faq-1`,
        question: `Are ${config.label.toLowerCase()} in ${communityData.name} good for investment?`,
        answer:
          "They can be strong options when price, location, property type, readiness or handover timeline and rental demand are reviewed carefully.",
      },
      {
        id: `${communityData.slug}-${transactionType}-faq-2`,
        question: `Can foreigners buy property in ${communityData.name}?`,
        answer:
          "Foreign buyers can purchase eligible properties in designated freehold areas, subject to the rules that apply to the selected project and community.",
      },
      {
        id: `${communityData.slug}-${transactionType}-faq-3`,
        question: "Can this page support other communities?",
        answer:
          "Yes. The page is generated from community data and shared templates, so every community slug can reuse the same UI with different content and API filters.",
      },
    ],
  };
}
