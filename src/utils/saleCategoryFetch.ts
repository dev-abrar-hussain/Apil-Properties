import type { SaleCategoryDefinition } from "@/data/saleCategoryPages";
import { CachedFetch, type ApiLocale } from "@/utils/fetch";
import {
  fetchRelatedProjects,
  fetchRelatedProperties,
  PROPERTY_SECTION_PAGE_SIZE,
  resolveCountryIdFromSlug,
  type RelatedPageContext,
} from "@/utils/relatedListings";
import type { PropertySortApiOptions } from "@/utils/propertySort";

export type CategoryListingTransaction = "sale" | "offplan" | "resale";

interface ApiCityResponse {
  data?: {
    id?: number;
    name?: string;
    slug?: string;
  };
}

async function getCityId(citySlug?: string, locale?: ApiLocale) {
  if (!citySlug) return undefined;

  try {
    const cityResponse = await CachedFetch<ApiCityResponse>(
      `cities/${citySlug}`,
      3600,
      locale,
    );
    return cityResponse.data?.id;
  } catch (error) {
    if (!(error instanceof Error) || !error.message.includes("status 404")) {
      console.error("Error fetching sale category city filter:", error);
    }
    return undefined;
  }
}

export async function fetchCategoryPageListings({
  countrySlug,
  category,
  citySlug,
  communitySlug,
  communityId,
  bedroomSlug,
  transactionType,
  propertyPage = 1,
  locale,
  priceOrder,
  orderBy,
}: {
  countrySlug?: string;
  category: SaleCategoryDefinition;
  citySlug?: string;
  communitySlug?: string;
  communityId?: number;
  bedroomSlug?: string;
  transactionType: CategoryListingTransaction;
  propertyPage?: number;
  locale?: ApiLocale;
} & PropertySortApiOptions) {
  const [cityId, countryId] = await Promise.all([
    getCityId(citySlug, locale),
    resolveCountryIdFromSlug(countrySlug, locale),
  ]);
  const listingContext: RelatedPageContext = {
    countrySlug,
    countryId,
    citySlug,
    cityId,
    communitySlug,
    communityId,
    bedroomSlug,
    categorySlug: category.slug,
    transactionType,
    locale,
    priceOrder,
    orderBy,
  };

  const [propertiesRes, projectsRes] = await Promise.all([
    fetchRelatedProperties({
      ...listingContext,
      perPage: PROPERTY_SECTION_PAGE_SIZE,
      page: propertyPage,
    }),
    transactionType === "resale"
      ? Promise.resolve({ projects: [] })
      : fetchRelatedProjects({ ...listingContext, perPage: 4 }),
  ]);

  return {
    properties: propertiesRes.properties || [],
    totalProperties: propertiesRes.total,
    currentPropertyPage: propertiesRes.currentPage,
    lastPropertyPage: propertiesRes.lastPage,
    propertyPerPage: propertiesRes.perPage,
    projects: projectsRes.projects || [],
  };
}

export async function fetchSaleCategoryPageListings({
  countrySlug,
  category,
  citySlug,
  communitySlug,
  communityId,
  bedroomSlug,
  propertyPage,
  locale,
  priceOrder,
  orderBy,
}: {
  countrySlug?: string;
  category: SaleCategoryDefinition;
  citySlug?: string;
  communitySlug?: string;
  communityId?: number;
  bedroomSlug?: string;
  propertyPage?: number;
  locale?: ApiLocale;
} & PropertySortApiOptions) {
  return fetchCategoryPageListings({
    countrySlug,
    category,
    citySlug,
    communitySlug,
    communityId,
    bedroomSlug,
    transactionType: "sale",
    propertyPage,
    locale,
    priceOrder,
    orderBy,
  });
}

export async function fetchTransactionCategoryPageListings({
  countrySlug,
  category,
  citySlug,
  communitySlug,
  communityId,
  transactionType,
  propertyPage,
  locale,
  priceOrder,
  orderBy,
}: {
  countrySlug?: string;
  category: SaleCategoryDefinition;
  citySlug?: string;
  communitySlug?: string;
  communityId?: number;
  transactionType: Exclude<CategoryListingTransaction, "sale">;
  propertyPage?: number;
  locale?: ApiLocale;
} & PropertySortApiOptions) {
  return fetchCategoryPageListings({
    countrySlug,
    category,
    citySlug,
    communitySlug,
    communityId,
    transactionType,
    propertyPage,
    locale,
    priceOrder,
    orderBy,
  });
}
