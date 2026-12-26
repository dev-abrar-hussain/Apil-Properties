import { getCityPageStaticParams, type CityPageData } from "./cities";
import {
  getCountryPageSlugs,
  type CountryBreadcrumbItem,
  type CountryFAQItem,
  type CountryInternalLinkItem,
  type CountryPageData,
  type CountrySeoBlock,
} from "./countries";
import {
  resolveSaleCategoryDefinition,
  type SaleCategoryDefinition,
} from "./saleCategoryPages";
import type { CommunityDetailData } from "@/utils/communityDetailFetch";
import { resolveCityPage } from "@/utils/cityPageFetch";
import { resolveCountryPage } from "@/utils/countryPageFetch";
import type { ChartSectionApiData } from "@/components/charts/types";
import type { ApiLocale } from "@/utils/fetch";
import { fetchApiCategorySlugs } from "@/utils/categorySlugResolver";

export type TransactionCategoryType = "offplan" | "resale";
export type TransactionLocationLevel = "country" | "city" | "community";

export interface TransactionCategoryPageData extends ChartSectionApiData {
  countrySlug: string;
  citySlug?: string;
  communitySlug?: string;
  categorySlug: string;
  transactionType: TransactionCategoryType;
  locationLevel: TransactionLocationLevel;
  locationName: string;
  shortLocationName: string;
  route: string;
  category: SaleCategoryDefinition;
  templateKey: string;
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

const transactionCopy = {
  offplan: {
    label: "Off-Plan",
    parentTitle: "Off-Plan Properties",
    routeSegment: "offplan",
    keyword: "off-plan",
    intro:
      "Compare new launches, payment plans, handover timelines and developer-backed opportunities",
    propertyContext: "new launch and payment-plan",
    ctaVerb: "shortlisting",
  },
  resale: {
    label: "Resale",
    parentTitle: "Resale Properties",
    routeSegment: "resale",
    keyword: "resale",
    intro:
      "Compare ready and near-ready listings, community options and investment-ready homes",
    propertyContext: "ready and near-ready",
    ctaVerb: "finding",
  },
} as const;

function titleFromSlug(slug: string) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function buildTransactionCategoryPage({
  country,
  city,
  communitySlug,
  communityData,
  transactionType,
  category,
}: {
  country: CountryPageData;
  city?: CityPageData | null;
  communitySlug?: string;
  communityData?: CommunityDetailData;
  transactionType: TransactionCategoryType;
  category: SaleCategoryDefinition;
}): TransactionCategoryPageData | null {
  const transaction = transactionCopy[transactionType];
  const resolvedCommunitySlug = communityData?.slug || communitySlug;

  if (resolvedCommunitySlug && !city) {
    return null;
  }

  const locationLevel: TransactionLocationLevel = resolvedCommunitySlug
    ? "community"
    : city
      ? "city"
      : "country";
  const communityName = communityData?.name || (resolvedCommunitySlug ? titleFromSlug(resolvedCommunitySlug) : "");
  const locationName = communityName || city?.name || country.countryName;
  const shortLocationName = communityName || city?.name || country.shortName;
  const parentRoute = resolvedCommunitySlug && city
    ? `${city.route}/communities/${resolvedCommunitySlug}`
    : city
      ? city.route
      : country.route;
  const transactionRoute = `${parentRoute}/${transaction.routeSegment}`;
  const route = `${transactionRoute}/${category.slug}`;
  const title = `${transaction.label} ${category.pluralName} in ${shortLocationName}`;
  const description = `${transaction.intro} for ${category.pluralName.toLowerCase()} in ${shortLocationName} with APIL Properties.`;

  const breadcrumbs: CountryBreadcrumbItem[] = [
    { label: "Home", href: "/" },
    { label: country.shortName, href: country.route },
  ];

  if (city) {
    breadcrumbs.push({ label: city.name, href: city.route });
  }

  if (resolvedCommunitySlug && city) {
    breadcrumbs.push(
      { label: "Communities", href: `${city.route}/communities` },
      { label: communityName, href: parentRoute },
    );
  }

  breadcrumbs.push(
    {
      label: `${transaction.parentTitle} in ${shortLocationName}`,
      href: transactionRoute,
    },
    { label: title, href: route },
  );

  const oppositeType: TransactionCategoryType =
    transactionType === "offplan" ? "resale" : "offplan";
  const oppositeTransaction = transactionCopy[oppositeType];
  const saleRoute = `${parentRoute}/sale`;

  return {
    countrySlug: country.slug,
    citySlug: city?.slug,
    communitySlug: resolvedCommunitySlug,
    categorySlug: category.slug,
    transactionType,
    locationLevel,
    locationName,
    shortLocationName,
    route,
    category,
    templateKey: `${country.slug}-${city?.slug || "country"}-${resolvedCommunitySlug || locationLevel}-${transactionType}-${category.slug}`,
    hero: {
      title,
      description,
      image:
        category.image ||
        (transactionType === "offplan"
          ? country.offPlan.hero.image
          : country.resale.hero.image),
      imageAlt: category.imageAlt || `${title} with APIL Properties`,
    },
    seo: {
      title: `${title} | APIL Properties`,
      description,
      keywords: `${transaction.keyword} ${category.pluralName.toLowerCase()} ${shortLocationName}, ${title.toLowerCase()}, ${shortLocationName} real estate`,
    },
    breadcrumbs,
    propertiesHeading: title,
    projectsHeading:
      transactionType === "offplan"
        ? `Related Off-Plan Projects for ${category.pluralName} in ${shortLocationName}`
        : `Related Projects for ${category.pluralName} in ${shortLocationName}`,
    seoBlocks: [
      {
        title: `Explore ${title}`,
        body: `${title} can suit different budgets, layouts and investment goals. APIL Properties helps buyers compare ${transaction.propertyContext} options, active listings, locations and long-term value in one SEO-ready page.`,
      },
      {
        title: `A Dynamic ${transaction.label} Category Template`,
        body: `This page is generated from transaction type, category and location data. The same structure supports country, city and community-level pages for apartments, villas, townhouses, penthouses, mansions and future property types without duplicating layout code.`,
      },
    ],
    internalLinks: [
      {
        label: `${transaction.parentTitle} in ${shortLocationName}`,
        href: transactionRoute,
        description: `View all ${transaction.keyword} options in ${shortLocationName}.`,
      },
      {
        label: `Properties for Sale in ${shortLocationName}`,
        href: saleRoute,
        description: `Browse sale listings and property types in ${shortLocationName}.`,
      },
      {
        label: `${oppositeTransaction.parentTitle} in ${shortLocationName}`,
        href: `${parentRoute}/${oppositeTransaction.routeSegment}`,
        description: `Compare ${oppositeTransaction.keyword} homes and projects.`,
      },
    ].filter((link) => link.href !== route),
    faqs: [
      {
        id: `${country.slug}-${city?.slug || "country"}-${resolvedCommunitySlug || locationLevel}-${transactionType}-${category.slug}-faq-1`,
        question: `Are ${title.toLowerCase()} good for investment?`,
        answer:
          "They can be strong options when price, location, payment plan or readiness, community demand and long-term rental potential are reviewed carefully.",
      },
      {
        id: `${country.slug}-${city?.slug || "country"}-${resolvedCommunitySlug || locationLevel}-${transactionType}-${category.slug}-faq-2`,
        question: `Can foreigners buy ${category.pluralName.toLowerCase()} in ${shortLocationName}?`,
        answer:
          "Foreign buyers can purchase eligible properties in designated freehold areas, subject to the rules that apply to the selected location and project.",
      },
      {
        id: `${country.slug}-${city?.slug || "country"}-${resolvedCommunitySlug || locationLevel}-${transactionType}-${category.slug}-faq-3`,
        question: "Can this template support other categories and locations?",
        answer:
          "Yes. The page is powered by reusable transaction, category and location data, so future country, city and community pages can reuse the same template.",
      },
    ],
    cta: {
      title: `Need help ${transaction.ctaVerb} ${category.pluralName.toLowerCase()} in ${shortLocationName}?`,
      description: `Share your budget, preferred location and property goals. APIL advisors will help shortlist suitable ${transaction.keyword} ${category.pluralName.toLowerCase()}.`,
      primaryLabel: "Talk to an Advisor",
      primaryHref: "/uae/contact",
      secondaryLabel: "View All Properties",
      secondaryHref: "/properties",
    },
  };
}

export async function resolveTransactionCategoryPage({
  countrySlug,
  citySlug,
  communitySlug,
  communityData,
  transactionType,
  categorySlug,
  locale,
}: {
  countrySlug: string;
  citySlug?: string;
  communitySlug?: string;
  communityData?: CommunityDetailData;
  transactionType: TransactionCategoryType;
  categorySlug: string;
  locale?: ApiLocale;
}): Promise<TransactionCategoryPageData | null> {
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

  return buildTransactionCategoryPage({
    country,
    city,
    communitySlug,
    communityData,
    transactionType,
    category,
  });
}

export async function getCountryTransactionCategoryStaticParams(
  transactionType: TransactionCategoryType,
  locale?: ApiLocale,
) {
  const categories = await fetchApiCategorySlugs(locale);
  return getCountryPageSlugs().flatMap((country) =>
    categories.map((category) => ({
      country,
      category,
      transactionType,
    })),
  );
}

export async function getCityTransactionCategoryStaticParams(
  transactionType: TransactionCategoryType,
  locale?: ApiLocale,
) {
  const categories = await fetchApiCategorySlugs(locale);
  return getCityPageStaticParams().flatMap(({ country, city }) =>
    categories.map((category) => ({
      country,
      city,
      category,
      transactionType,
    })),
  );
}
