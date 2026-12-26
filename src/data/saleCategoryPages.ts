import { getCityPageStaticParams, type CityPageData } from "./cities";
import {
  type CountryBreadcrumbItem,
  type CountryFAQItem,
  type CountryInternalLinkItem,
  type CountryPageData,
  type CountrySeoBlock,
} from "./countries";
import type { CommunityDetailData } from "@/utils/communityDetailFetch";
import {
  type CommonListingContentBlock,
  getAssetUrl,
} from "@/utils/commonListingContent";
import type { ChartSectionApiData } from "@/components/charts/types";
import { resolveCityPage } from "@/utils/cityPageFetch";
import { resolveCountryPage } from "@/utils/countryPageFetch";
import type { ApiLocale } from "@/utils/fetch";
import {
  fetchApiCategorySlugs,
  resolveApiCategory,
  type ApiCategoryItem,
} from "@/utils/categorySlugResolver";

export interface SaleCategoryDefinition {
  slug: string;
  singularName: string;
  pluralName: string;
  image?: string | null;
  imageAlt?: string | null;
}

export interface SaleCategoryPageData extends ChartSectionApiData {
  countrySlug: string;
  citySlug?: string;
  communitySlug?: string;
  categorySlug: string;
  locationName: string;
  shortLocationName: string;
  route: string;
  category: SaleCategoryDefinition;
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
  propertiesHeading: string;
  projectsHeading: string;
  seoBlocks: CountrySeoBlock[];
  seoContentHtml?: string;
  contentBlocks?: CommonListingContentBlock[];
  canonicalUrl?: string | null;
  apiContentBacked?: boolean;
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

export function getSaleCategoryDefinition(category: ApiCategoryItem) {
  const slug = category.slug?.trim();
  const name = category.name?.trim();
  if (!slug || !name) return null;

  return {
    slug,
    singularName: name,
    pluralName: name,
    image: getAssetUrl(category.image) || null,
    imageAlt: category.image_alt,
  } satisfies SaleCategoryDefinition;
}

export async function resolveSaleCategoryDefinition(
  categorySlug: string,
  locale?: ApiLocale,
) {
  const category = await resolveApiCategory(categorySlug, locale);
  return category ? getSaleCategoryDefinition(category) : null;
}

function buildSaleCategoryPage({
  country,
  city,
  communityData,
  category,
}: {
  country: CountryPageData;
  city?: CityPageData | null;
  communityData?: CommunityDetailData;
  category: SaleCategoryDefinition;
}): SaleCategoryPageData | null {
  if (communityData && !city) {
    return null;
  }

  const communityRoute =
    communityData && city ? `${city.route}/communities/${communityData.slug}` : null;
  const locationName = communityData?.name || city?.name || country.countryName;
  const shortLocationName = communityData?.name || city?.name || country.shortName;
  const parentRoute = communityRoute || city?.route || country.route;
  const saleRoute = `${parentRoute}/sale`;
  const route = `${saleRoute}/${category.slug}`;
  const title = `${category.pluralName} for Sale in ${shortLocationName}`;
  const description = `Browse ${category.pluralName.toLowerCase()} for sale in ${shortLocationName} with APIL Properties. Compare ready listings, related projects, communities and investment-ready options.`;

  const breadcrumbs: CountryBreadcrumbItem[] = [
    { label: "Home", href: "/" },
    { label: country.shortName, href: country.route },
  ];

  if (city) {
    breadcrumbs.push({ label: city.name, href: city.route });
  }

  if (communityData && communityRoute && city) {
    breadcrumbs.push(
      { label: "Communities", href: `${city.route}/communities` },
      { label: communityData.name, href: communityRoute },
    );
  }

  breadcrumbs.push(
    { label: `Properties for Sale in ${shortLocationName}`, href: saleRoute },
    { label: title, href: route },
  );

  return {
    countrySlug: country.slug,
    citySlug: city?.slug,
    communitySlug: communityData?.slug,
    categorySlug: category.slug,
    locationName,
    shortLocationName,
    route,
    category,
    hero: {
      title,
      description,
      image:
        category.image || country.hero.image,
      imageAlt:
        category.imageAlt ||
        `${category.pluralName} for sale in ${shortLocationName}`,
    },
    seo: {
      title: `${title} | APIL Properties`,
      description,
      keywords: `${category.pluralName.toLowerCase()} for sale in ${shortLocationName}, buy ${category.singularName.toLowerCase()} ${shortLocationName}, ${shortLocationName} real estate`,
    },
    breadcrumbs,
    propertiesHeading: title,
    projectsHeading: `Related Projects for ${category.pluralName} in ${shortLocationName}`,
    seoBlocks: [
      {
        title: `Explore ${category.pluralName} for Sale in ${shortLocationName}`,
        body: `${category.pluralName} for sale in ${shortLocationName} can suit different budgets, lifestyle needs and investment goals. APIL Properties helps buyers compare live listings, project options, locations and long-term value in one clean page structure.`,
      },
      {
        title: `Find the Right ${category.singularName} in ${shortLocationName}`,
        body: `This sale category template is dynamic by property type and location. The same layout supports villas, apartments, townhouses, penthouses, mansions and future property types across country and city pages while preserving consistent APIL UI and SEO hierarchy.`,
      },
    ],
    internalLinks: [
      {
        label: `Properties for Sale in ${shortLocationName}`,
        href: saleRoute,
        description: `View all property types for sale in ${shortLocationName}.`,
      },
      {
        label: `Off-Plan Properties in ${shortLocationName}`,
        href: `${parentRoute}/offplan`,
        description: "Explore new launches and payment-plan projects.",
      },
      {
        label: `Resale Properties in ${shortLocationName}`,
        href: `${parentRoute}/resale`,
        description: "Browse ready and near-ready homes for resale.",
      },
    ].filter((link) => link.href !== route),
    faqs: [
      {
        id: `${country.slug}-${city?.slug || "country"}-${category.slug}-sale-faq-1`,
        question: `Are ${category.pluralName.toLowerCase()} for sale in ${shortLocationName} good for investment?`,
        answer: `They can be strong options when location, price, size, handover status, community demand and rental potential are reviewed carefully.`,
      },
      {
        id: `${country.slug}-${city?.slug || "country"}-${category.slug}-sale-faq-2`,
        question: `Can foreigners buy ${category.pluralName.toLowerCase()} in ${shortLocationName}?`,
        answer:
          "Foreign buyers can purchase eligible properties in designated freehold areas, subject to the rules that apply to the selected location and project.",
      },
      {
        id: `${country.slug}-${city?.slug || "country"}-${category.slug}-sale-faq-3`,
        question: "Can this page support other property categories?",
        answer:
          "Yes. The page is generated from category and location data, so villas, apartments, townhouses, penthouses, mansions and future property types can reuse the same template.",
      },
    ],
    cta: {
      title: `Need help finding ${category.pluralName.toLowerCase()} in ${shortLocationName}?`,
      description: `Share your budget, preferred location and property goals. APIL advisors will help shortlist suitable ${category.pluralName.toLowerCase()} for sale.`,
      primaryLabel: "Talk to an Advisor",
      primaryHref: "/uae/contact",
      secondaryLabel: "View All Properties",
      secondaryHref: "/properties",
    },
  };
}

export async function resolveSaleCategoryPage({
  countrySlug,
  citySlug,
  communityData,
  categorySlug,
  locale,
}: {
  countrySlug: string;
  citySlug?: string;
  communityData?: CommunityDetailData;
  categorySlug: string;
  locale?: ApiLocale;
}): Promise<SaleCategoryPageData | null> {
  const [country, city, category] = await Promise.all([
    resolveCountryPage(countrySlug, locale),
    citySlug
      ? resolveCityPage(countrySlug, citySlug, locale)
      : Promise.resolve(null),
    resolveSaleCategoryDefinition(categorySlug, locale),
  ]);

  if (!country || !category || (citySlug && !city)) {
    return null;
  }

  return buildSaleCategoryPage({
    country,
    city,
    communityData,
    category,
  });
}

export async function getCountrySaleCategoryStaticParams(locale?: ApiLocale) {
  const categories = await fetchApiCategorySlugs(locale);
  return categories.map((category) => ({
    country: "uae",
    category,
  }));
}

export async function getCitySaleCategoryStaticParams(locale?: ApiLocale) {
  const categories = await fetchApiCategorySlugs(locale);
  return getCityPageStaticParams().flatMap(({ country, city }) =>
    categories.map((category) => ({
      country,
      city,
      category,
    })),
  );
}
