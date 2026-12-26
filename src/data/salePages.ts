import type {
  CountryBreadcrumbItem,
  CountryFAQItem,
  CountryImageCard,
  CountryInternalLinkItem,
  CountryPageData,
  CountrySeoBlock,
} from "./countries";
import type { CityPageData } from "./cities";
import { getCityPage, getCityPageStaticParams } from "./cities";
import { buildCommunityDetailPage } from "./communityDetails";
import { getCountryPage } from "./countries";
import type { CommunityDetailData } from "@/utils/communityDetailFetch";
import type { CommonListingContentBlock } from "@/utils/commonListingContent";
import type { ChartSectionApiData } from "@/components/charts/types";
import { resolveCityPage } from "@/utils/cityPageFetch";
import { resolveCountryPage } from "@/utils/countryPageFetch";
import type { ApiLocale } from "@/utils/fetch";

export type SalePageScope = "country" | "city" | "community" | "propertyType";

export interface SalePageData extends ChartSectionApiData {
  slug: string;
  countrySlug: string;
  countryId?: number;
  citySlug?: string;
  communitySlug?: string;
  scope: SalePageScope;
  locationName: string;
  shortLocationName: string;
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
  locationSection: {
    title: string;
    actionLabel: string;
    actionHref: string;
    items: CountryImageCard[];
  };
  offPlanProjectsEndpoint: string;
  resalePropertiesEndpoint: string;
  seoBlocks: CountrySeoBlock[];
  seoContentHtml?: string;
  contentBlocks?: CommonListingContentBlock[];
  apiContentBacked?: boolean;
  recommended_searches?: boolean;
  canonicalUrl?: string | null;
  internalLinks: CountryInternalLinkItem[];
  faqs: CountryFAQItem[];
  cta: {
    title: string;
    description: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
  };
}

export const salePages: Record<string, SalePageData> = {
  uae: {
    slug: "uae",
    countrySlug: "uae",
    scope: "country",
    locationName: "United Arab Emirates",
    shortLocationName: "UAE",
    route: "/uae/sale",
    hero: {
      title: "Properties for Sale in UAE",
      description:
        "Explore properties for sale across the UAE and find your perfect home or investment.",
      image:
        "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1800&q=80",
      imageAlt: "Dubai skyline and waterfront representing properties for sale in UAE",
    },
    seo: {
      title: "Properties for Sale in UAE | Apartments, Villas & Townhouses",
      description:
        "Browse properties for sale in UAE with APIL Properties. Explore emirates, property types, off-plan projects, resale homes, FAQs and investment-ready content.",
      keywords:
        "properties for sale in UAE, buy property UAE, apartments for sale UAE, villas for sale UAE, UAE real estate",
    },
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "UAE", href: "/uae" },
      { label: "Properties for Sale in UAE", href: "/uae/sale" },
    ],
    locationSection: {
      title: "Explore Properties by Emirate",
      actionLabel: "View all emirates",
      actionHref: "/uae",
      items: [
        {
          title: "Dubai",
          href: "/uae/dubai/sale",
          image: "/assets/images/Downtown.png",
          imageAlt: "Dubai skyline",
          meta: "160K+ Properties",
        },
        {
          title: "Abu Dhabi",
          href: "/uae/abu-dhabi/sale",
          image: "/assets/images/CommunityImage.png",
          imageAlt: "Abu Dhabi skyline",
          meta: "20K+ Properties",
        },
        {
          title: "Sharjah",
          href: "/uae/sharjah/sale",
          image: "/assets/images/community-project.png",
          imageAlt: "Sharjah skyline",
          meta: "8K+ Properties",
        },
        {
          title: "Ras Al Khaimah",
          href: "/uae/ras-al-khaimah/sale",
          image: "/assets/images/palmjumeirah.png",
          imageAlt: "Ras Al Khaimah waterfront",
          meta: "3K+ Properties",
        },
        {
          title: "Ajman",
          href: "/uae/ajman/sale",
          image: "/assets/images/Dubai Marina.png",
          imageAlt: "Ajman skyline",
          meta: "2K+ Properties",
        },
      ],
    },
    offPlanProjectsEndpoint: "projects?per_page=4",
    resalePropertiesEndpoint: "properties?per_page=3&filter[property_type_id]=5",
    seoBlocks: [
      {
        title: "Find Properties for Sale Across UAE",
        body:
          "The UAE property market includes ready homes, resale listings, off-plan communities and investment-led developments across Dubai, Abu Dhabi, Sharjah, Ras Al Khaimah and other emirates. This page helps buyers move from country-level discovery into emirates, property types and live opportunities.",
      },
      {
        title: "Compare Sale Options by Location and Property Type",
        body:
          "Use this sale page as a structured entry point for apartments, villas, townhouses, penthouses and mansions. The same template can support future country, city and property-type sale pages by changing the data source while keeping APIL UI consistency.",
      },
    ],
    internalLinks: [
      {
        label: "Properties for Sale in Dubai",
        href: "/uae/dubai/sale",
        description: "Explore Dubai sale listings and investment communities.",
      },
      {
        label: "Properties for Sale in Abu Dhabi",
        href: "/uae/abu-dhabi/sale",
        description: "View ready and off-plan homes in Abu Dhabi.",
      },
      {
        label: "Off-Plan Properties in UAE",
        href: "/uae/offplan",
        description: "Discover new launches and payment-plan projects.",
      },
      {
        label: "Resale Properties in UAE",
        href: "/uae/resale",
        description: "Find ready and near-ready homes listed for resale.",
      },
    ],
    faqs: [
      {
        id: "uae-sale-faq-1",
        question: "Can foreigners buy property for sale in the UAE?",
        answer:
          "Yes. Foreign buyers can purchase property in designated freehold areas across several UAE emirates, subject to the rules of the selected location and project.",
      },
      {
        id: "uae-sale-faq-2",
        question: "Which emirate is best for buying property in the UAE?",
        answer:
          "Dubai is the most active market, while Abu Dhabi, Sharjah, Ras Al Khaimah and Ajman can fit different budgets, lifestyles and investment goals.",
      },
      {
        id: "uae-sale-faq-3",
        question: "Can this sale template support city and property-type pages?",
        answer:
          "Yes. The sale template is data-driven, so the same layout can support country pages, city pages like Dubai, and property-type pages such as apartments or villas for sale.",
      },
    ],
    cta: {
      title: "Need help buying property in UAE?",
      description:
        "Share your budget, preferred emirate and property type. APIL advisors will help shortlist sale options that match your goals.",
      primaryLabel: "Talk to an Advisor",
      primaryHref: "/uae/contact",
      secondaryLabel: "View All Properties",
      secondaryHref: "/properties",
    },
  },
};

export function getCountrySalePage(countrySlug: string) {
  return salePages[countrySlug.toLowerCase()];
}

export function getCountrySalePageSlugs() {
  return Object.keys(salePages);
}

function buildCitySalePage(
  country: CountryPageData,
  city: CityPageData,
): SalePageData {
  const route = `${city.route}/sale`;
  const title = `Properties for Sale in ${city.name}`;
  const description = `Browse properties for sale in ${city.name} with APIL Properties. Compare communities, property types, off-plan projects and resale homes.`;
  return {
    slug: city.slug,
    countrySlug: country.slug,
    countryId: country.countryId,
    citySlug: city.slug,
    scope: "city" as const,
    locationName: city.name,
    shortLocationName: city.name,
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
      keywords: `properties for sale in ${city.name}, buy property ${city.name}, apartments for sale ${city.name}, villas for sale ${city.name}`,
    },
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: country.shortName, href: country.route },
      { label: city.name, href: city.route },
      { label: title, href: route },
    ],
    locationSection: {
      title: `Explore Properties by Community`,
      actionLabel: "View all communities",
      actionHref: `${city.route}/communities`,
      items: city.communities,
    },
    offPlanProjectsEndpoint: "projects?per_page=4",
    resalePropertiesEndpoint:
      "properties?per_page=3&filter[property_type_id]=5",
    seoBlocks: [
      {
        title: `Find Properties for Sale in ${city.name}`,
        body: `${city.name} offers a mix of ready homes, resale listings, off-plan projects and community-led opportunities. This page helps buyers compare property types, communities and live options from one SEO-ready city page.`,
      },
      {
        title: `Compare Sale Options Across ${city.name}`,
        body: `The city sale template is powered by reusable data and shared APIL UI sections. Other cities can reuse the same page structure by changing city data and API filters, without duplicating layout code.`,
      },
    ],
    internalLinks: [],
    faqs: [
      {
        id: `${city.slug}-sale-faq-1`,
        question: `Can foreigners buy property for sale in ${city.name}?`,
        answer:
          "Foreign buyers can purchase eligible properties in designated freehold areas, subject to the rules that apply to the selected community and project.",
      },
      {
        id: `${city.slug}-sale-faq-2`,
        question: `What property types are available for sale in ${city.name}?`,
        answer:
          "Buyers can compare apartments, villas, townhouses, penthouses, mansions and other available property types depending on community and budget.",
      },
      {
        id: `${city.slug}-sale-faq-3`,
        question: "Can this sale page support other cities?",
        answer:
          "Yes. The page is generated from city data and shared components, so Abu Dhabi, Sharjah and other cities can use the same design with different content.",
      },
    ],
    cta: {
      title: `Need help buying property in ${city.name}?`,
      description: `Share your budget and preferred community. APIL advisors will help shortlist sale options in ${city.name}.`,
      primaryLabel: "Talk to an Advisor",
      primaryHref: "/uae/contact",
      secondaryLabel: "View All Properties",
      secondaryHref: "/properties",
    },
  } satisfies SalePageData;
}

export function getCitySalePage(countrySlug: string, citySlug: string) {
  const country = getCountryPage(countrySlug);
  const city = getCityPage(countrySlug, citySlug);

  if (!country || !city) {
    return null;
  }

  return buildCitySalePage(country, city);
}

export async function resolveCitySalePage(
  countrySlug: string,
  citySlug: string,
  locale?: ApiLocale,
) {
  const normalizedCountrySlug = countrySlug.trim().toLowerCase();
  const normalizedCitySlug = citySlug.trim().toLowerCase();
  const staticPage =
    locale === "ar"
      ? null
      : getCitySalePage(normalizedCountrySlug, normalizedCitySlug);

  if (staticPage) {
    return staticPage;
  }

  const [country, city] = await Promise.all([
    resolveCountryPage(normalizedCountrySlug, locale),
    resolveCityPage(normalizedCountrySlug, normalizedCitySlug, locale),
  ]);

  if (
    !country ||
    !city ||
    city.countrySlug.toLowerCase() !== country.slug.toLowerCase()
  ) {
    return null;
  }

  return buildCitySalePage(country, city);
}

export function getCitySalePageStaticParams() {
  return getCityPageStaticParams();
}

export function getCommunitySalePage(
  countrySlug: string,
  citySlug: string,
  communityData: CommunityDetailData,
  resolvedPages: {
    country?: ReturnType<typeof getCountryPage>;
    city?: ReturnType<typeof getCityPage>;
  } = {},
) {
  const country = resolvedPages.country || getCountryPage(countrySlug);
  const city = resolvedPages.city || getCityPage(countrySlug, citySlug);
  const communityPage = buildCommunityDetailPage(
    countrySlug,
    citySlug,
    communityData,
    { country, city },
  );

  if (!country || !city || !communityPage) {
    return null;
  }

  const route = `${communityPage.route}/sale`;
  const title = `Properties for Sale in ${communityData.name}`;
  const description = `Browse properties for sale in ${communityData.name} with APIL Properties. Compare property types, off-plan projects and resale homes in this community.`;
  const nearbyCommunities = city.communities.filter(
    (community) => !community.href.endsWith(`/${communityData.slug}`),
  );

  return {
    slug: communityData.slug,
    countrySlug: country.slug,
    citySlug: city.slug,
    communitySlug: communityData.slug,
    scope: "community" as const,
    locationName: communityData.name,
    shortLocationName: communityData.name,
    route,
    hero: {
      title,
      description,
      image: communityPage.hero.image,
      imageAlt: `${title} with APIL Properties`,
    },
    seo: {
      title: `${title} | APIL Properties`,
      description,
      keywords: `properties for sale in ${communityData.name}, buy property ${communityData.name}, apartments for sale ${communityData.name}, villas for sale ${communityData.name}`,
    },
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: country.shortName, href: country.route },
      { label: city.name, href: city.route },
      { label: "Communities", href: `${city.route}/communities` },
      { label: communityData.name, href: communityPage.route },
      { label: title, href: route },
    ],
    locationSection: {
      title: `Explore Nearby Communities`,
      actionLabel: "View all communities",
      actionHref: `${city.route}/communities`,
      items: nearbyCommunities,
    },
    offPlanProjectsEndpoint: `projects?per_page=4&filter[community_area_name]=${encodeURIComponent(communityData.name)}`,
    resalePropertiesEndpoint:
      "properties?per_page=3&filter[property_type_id]=5&filter[community_area_id]={communityId}",
    seoBlocks: [
      {
        title: `Find Properties for Sale in ${communityData.name}`,
        body: `${communityData.name} offers ready homes, resale listings and off-plan opportunities inside ${city.name}. This page helps buyers compare property types and live APIL opportunities from one community-level sale hub.`,
      },
      {
        title: `Compare Sale Options in ${communityData.name}`,
        body: "The community sale page uses the same reusable APIL sale template as country and city pages, with community-specific API filters, breadcrumbs, FAQs and SEO content.",
      },
    ],
    internalLinks: [],
    faqs: [
      {
        id: `${communityData.slug}-sale-faq-1`,
        question: `Can foreigners buy property for sale in ${communityData.name}?`,
        answer:
          "Foreign buyers can purchase eligible properties in designated freehold areas, subject to the rules of the selected community and project.",
      },
      {
        id: `${communityData.slug}-sale-faq-2`,
        question: `What property types are available for sale in ${communityData.name}?`,
        answer:
          "Buyers can compare apartments, villas, townhouses, penthouses and other available property types depending on live inventory.",
      },
      {
        id: `${communityData.slug}-sale-faq-3`,
        question: "Can this sale page support other communities?",
        answer:
          "Yes. The page is generated from community data and shared components, so other community slugs can use the same layout with different content.",
      },
    ],
    cta: {
      title: `Need help buying property in ${communityData.name}?`,
      description: `Share your budget and preferred property type. APIL advisors will help shortlist sale options in ${communityData.name}.`,
      primaryLabel: "Talk to an Advisor",
      primaryHref: "/uae/contact",
      secondaryLabel: "View All Properties",
      secondaryHref: "/properties",
    },
  } satisfies SalePageData;
}
