import type { IProperty, IPropertyResponse } from "@/types/property";
import { resolveApiCategorySlug } from "@/utils/categorySlugResolver";
import { CachedFetch, type ApiLocale } from "@/utils/fetch";

export type RelatedTransactionType = "sale" | "offplan" | "resale" | "rent";

export interface RelatedPageContext {
  locale?: ApiLocale;
  countrySlug?: string;
  countryId?: number;
  citySlug?: string;
  cityId?: number;
  communitySlug?: string;
  communityId?: number;
  developerSlug?: string;
  developerId?: number;
  projectSlug?: string;
  projectId?: number;
  transactionType?: RelatedTransactionType;
  categorySlug?: string;
  categoryId?: number;
  bedroomSlug?: string;
  statusId?: number;
  projectUnique?: boolean | string;
  page?: number | string;
  perPage?: number;
  priceOrder?: "asc" | "desc";
  orderBy?: "asc" | "desc";
}

interface ProjectResponse {
  data?: any[];
  meta?: {
    total?: number;
    current_page?: number;
    last_page?: number;
  };
}

const SALE_PROPERTY_TYPE_ID = 2;
const RESALE_PROPERTY_TYPE_ID = 5;
const RENT_PROPERTY_TYPE_ID = 3;
const OFFPLAN_STATUS_ID = 3;
const DEFAULT_PROPERTY_LIMIT = 6;
const PROPERTY_SECTION_PAGE_SIZE = 9;
const DEFAULT_PROJECT_LIMIT = 4;

function getCleanString(value?: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function setParam(
  params: URLSearchParams,
  key: string,
  value?: string | number | null,
) {
  if (value !== undefined && value !== null && String(value).trim() !== "") {
    params.set(key, String(value));
  }
}

function makeEndpoint(path: string, params: URLSearchParams) {
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

function getApiCategorySlug(categorySlug?: string) {
  return getCleanString(categorySlug);
}

async function getContextWithResolvedCategorySlug(context: RelatedPageContext) {
  return {
    ...context,
    categorySlug: await resolveApiCategorySlug(
      context.categorySlug,
      context.locale,
    ),
  };
}

function getProjectCategoryFilterKey(key: string) {
  return key === "category_slug" ? "filter[category_slug]" : key;
}

function getPropertyTypeIdFromSlug(propertyTypeSlug?: string) {
  const cleanSlug = getCleanString(propertyTypeSlug)?.toLowerCase();

  if (cleanSlug === "sale") return SALE_PROPERTY_TYPE_ID;
  if (cleanSlug === "resale") return RESALE_PROPERTY_TYPE_ID;
  if (cleanSlug === "rent") return RENT_PROPERTY_TYPE_ID;

  return undefined;
}

export function getPropertyQueryFromPageContext(context: RelatedPageContext) {
  const params = new URLSearchParams();

  setParam(params, "per_page", context.perPage || DEFAULT_PROPERTY_LIMIT);
  setParam(params, "page", context.page);

  // No sort params means the API's native latest-first order.
  if (context.orderBy) {
    setParam(params, "order_by", context.orderBy);
  } else if (context.priceOrder) {
    setParam(params, "price_by_order", context.priceOrder);
  }

  if (context.transactionType === "sale") {
    setParam(params, "filter[property_type_ids]", "2,5");
  }

  if (context.transactionType === "resale") {
    setParam(params, "filter[property_type_ids]", RESALE_PROPERTY_TYPE_ID);
  }

  if (context.transactionType === "rent") {
    setParam(params, "filter[property_type_ids]", RENT_PROPERTY_TYPE_ID);
  }

  if (context.transactionType === "offplan") {
    setParam(
      params,
      "filter[status_id]",
      context.statusId || OFFPLAN_STATUS_ID,
    );
  }

  setParam(params, "filter[country_id]", context.countryId);
  setParam(params, "filter[city_id]", context.cityId);
  setParam(params, "filter[community_area_id]", context.communityId);
  setParam(params, "filter[developer_id]", context.developerId);
  setParam(params, "project_slug", context.projectSlug);
  setParam(params, "category_slug", getApiCategorySlug(context.categorySlug));
  setParam(params, "filter[bedroom_slug]", context.bedroomSlug);

  if (!context.categorySlug) {
    setParam(params, "filter[category_id]", context.categoryId);
  }

  if (context.projectUnique) {
    setParam(params, "project_unique", "true");
  }

  return makeEndpoint("properties", params);
}

export function getProjectQueryFromPageContext(context: RelatedPageContext) {
  const params = new URLSearchParams();

  setParam(params, "per_page", context.perPage || DEFAULT_PROJECT_LIMIT);
  setParam(params, "page", context.page);
  setParam(params, "filter[country_slug]", context.countrySlug);
  setParam(params, "filter[city_slug]", context.citySlug);
  setParam(params, "filter[community_area_slug]", context.communitySlug);
  setParam(params, "filter[community_area_id]", context.communityId);
  setParam(params, "filter[developer_id]", context.developerId);
  setParam(params, "filter[developer_slug]", context.developerSlug);
  setParam(params, "project_slug", context.projectSlug);
  setParam(
    params,
    "filter[category_slug]",
    getApiCategorySlug(context.categorySlug),
  );
  setParam(params, "filter[category_id]", context.categoryId);

  return makeEndpoint("projects", params);
}

function getPropertyListingBasePath(locale?: ApiLocale) {
  return locale === "ar" ? "/ar/properties" : "/properties";
}

export function getPropertyViewMoreUrl(context: RelatedPageContext) {
  const params = new URLSearchParams();

  if (context.transactionType === "sale") {
    setParam(params, "filter[property_type_ids]", "2,5");
  }

  if (context.transactionType === "resale") {
    setParam(params, "filter[property_type_ids]", RESALE_PROPERTY_TYPE_ID);
  }

  if (context.transactionType === "rent") {
    setParam(params, "filter[property_type_ids]", RENT_PROPERTY_TYPE_ID);
  }

  if (context.transactionType === "offplan") {
    setParam(
      params,
      "filter[status_id]",
      context.statusId || OFFPLAN_STATUS_ID,
    );
  }

  setParam(params, "filter[country_slug]", context.countrySlug);
  setParam(params, "filter[country_id]", context.countryId);
  setParam(params, "filter[city_slug]", context.citySlug);
  setParam(params, "filter[city_id]", context.cityId);
  setParam(params, "filter[community_area_slug]", context.communitySlug);
  setParam(params, "filter[community_area_id]", context.communityId);
  setParam(params, "filter[developer_id]", context.developerId);
  setParam(params, "project_slug", context.projectSlug);
  setParam(params, "category_slug", getApiCategorySlug(context.categorySlug));
  setParam(params, "filter[category_id]", context.categoryId);

  const basePath = getPropertyListingBasePath(context.locale);
  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

export function getProjectViewMoreUrl(context: RelatedPageContext) {
  const endpoint = getProjectQueryFromPageContext({
    ...context,
    perPage: undefined,
    page: undefined,
  });
  const query = endpoint.split("?")[1];
  const basePath = context.locale === "ar" ? "/ar/projects" : "/projects";

  return query ? `${basePath}?${query}` : basePath;
}

export function normalizePropertyApiResponse(
  response?: IPropertyResponse | null,
) {
  return {
    properties: response?.data || [],
    total: response?.meta?.total,
    currentPage: response?.meta?.current_page,
    lastPage: response?.meta?.last_page,
    perPage: response?.meta?.per_page,
  };
}

export function normalizeProjectApiResponse(response?: ProjectResponse | null) {
  return {
    projects: response?.data || [],
    total: response?.meta?.total,
  };
}

export async function fetchRelatedProperties(context: RelatedPageContext) {
  try {
    const resolvedContext = await getContextWithResolvedCategorySlug(context);

    if (!resolvedContext.countryId && resolvedContext.countrySlug) {
      resolvedContext.countryId = await resolveCountryIdFromSlug(
        resolvedContext.countrySlug,
        resolvedContext.locale,
      );
    }
    if (!resolvedContext.cityId && resolvedContext.citySlug) {
      resolvedContext.cityId = await resolveCityIdFromSlug(
        resolvedContext.citySlug,
        resolvedContext.locale,
      );
    }
    if (!resolvedContext.communityId && resolvedContext.communitySlug) {
      resolvedContext.communityId = await resolveCommunityIdFromSlug(
        resolvedContext.communitySlug,
        resolvedContext.locale,
      );
    }

    const revalidateTime = resolvedContext.projectUnique ? 0 : 3600;
    const response = await CachedFetch<IPropertyResponse>(
      getPropertyQueryFromPageContext(resolvedContext),
      revalidateTime,
      resolvedContext.locale,
    );

    return normalizePropertyApiResponse(response);
  } catch (error) {
    console.error("Error fetching related properties:", error);
    return {
      properties: [] as IProperty[],
      total: undefined,
      currentPage: undefined,
      lastPage: undefined,
      perPage: undefined,
    };
  }
}

export async function fetchRelatedProjects(context: RelatedPageContext) {
  try {
    const resolvedContext = await getContextWithResolvedCategorySlug(context);
    const response = await CachedFetch<ProjectResponse>(
      getProjectQueryFromPageContext(resolvedContext),
      3600,
      resolvedContext.locale,
    );

    return normalizeProjectApiResponse(response);
  } catch (error) {
    console.error("Error fetching related projects:", error);
    return { projects: [] as any[], total: undefined };
  }
}

function getFirstParamValue(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

export type ListingSearchParams = Record<string, string | string[] | undefined>;

export function getListingPageFromSearchParams(
  searchParams?: ListingSearchParams | null,
) {
  const page = Number.parseInt(
    getFirstParamValue(searchParams?.page) || "",
    10,
  );

  return Number.isFinite(page) && page > 0 ? page : 1;
}

export function getPropertySectionPagination({
  basePath,
  requestedPage,
  currentPage,
  lastPage,
  total,
  perPage = PROPERTY_SECTION_PAGE_SIZE,
  queryParams,
}: {
  basePath: string;
  requestedPage?: number;
  currentPage?: number;
  lastPage?: number;
  total?: number;
  perPage?: number;
  queryParams?: Record<string, string | number | undefined>;
}) {
  const resolvedLastPage =
    lastPage || (total && perPage ? Math.ceil(total / perPage) : 1);
  const safeLastPage = Math.max(1, resolvedLastPage || 1);
  const resolvedCurrentPage = currentPage || requestedPage || 1;
  const safeCurrentPage = Math.min(
    Math.max(1, resolvedCurrentPage),
    safeLastPage,
  );

  return {
    currentPage: safeCurrentPage,
    lastPage: safeLastPage,
    basePath,
    queryParams,
  };
}

const projectListingParamKeys = [
  "filter[project_name]",
  "filter[developer_name]",
  "filter[community_area_name]",
  "filter[top_card_handover]",
  "filter[starting_price]",
  "filter[show_on_home]",
  "filter[country_id]",
  "filter[country_slug]",
  "filter[city_id]",
  "filter[city_slug]",
  "filter[community_area_id]",
  "filter[community_area_slug]",
  "filter[developer_id]",
  "filter[developer_slug]",
  "filter[developer_name]",
  "filter[category_id]",
  "filter[category_slug]",
  "filter[status_id]",
  "filter[property_type_id]",
  "filter[property_type_slug]",
  "project_slug",
  "category_slug",
  "property_type_slug",
  "per_page",
  "page",
] as const;

const visibleProjectSearchParamKeys = new Set([
  "filter[project_name]",
  "filter[developer_name]",
  "filter[community_area_name]",
  "filter[city_name]",
  "filter[city_slug]",
  "filter[top_card_handover]",
  "filter[starting_price]",
  "page",
]);

export async function buildProjectListingParams(
  searchParams: ListingSearchParams,
) {
  const params = new URLSearchParams();

  for (const key of projectListingParamKeys) {
    const value = getCleanString(getFirstParamValue(searchParams[key]));

    if (!value) continue;

    if (key === "category_slug" || key === "filter[category_slug]") {
      const categorySlug = await resolveApiCategorySlug(value);
      if (categorySlug) params.set("filter[category_slug]", categorySlug);
      continue;
    }

    params.set(key, value);
  }

  if (!params.get("page")) {
    params.set("page", "1");
  }

  return params;
}

export async function buildProjectListingEndpoint(
  searchParams: ListingSearchParams,
) {
  return makeEndpoint(
    "projects",
    await buildProjectListingParams(searchParams),
  );
}

export async function getProjectHiddenFilters(
  searchParams: ListingSearchParams,
) {
  const hiddenFilters: Record<string, string> = {};

  for (const key of projectListingParamKeys) {
    if (visibleProjectSearchParamKeys.has(key)) continue;

    const value = getCleanString(getFirstParamValue(searchParams[key]));

    if (value) {
      const normalizedKey = getProjectCategoryFilterKey(key);
      if (key === "category_slug" || key === "filter[category_slug]") {
        const categorySlug = await resolveApiCategorySlug(value);
        if (categorySlug) hiddenFilters[normalizedKey] = categorySlug;
      } else {
        hiddenFilters[normalizedKey] = value;
      }
    }
  }

  return hiddenFilters;
}

export async function resolveCountryIdFromSlug(
  countrySlug?: string,
  locale?: ApiLocale,
) {
  const cleanSlug = getCleanString(countrySlug)?.toLowerCase();

  if (!cleanSlug) return undefined;

  try {
    const response = await CachedFetch<{
      data?: { id?: number; slug?: string | null }[];
    }>("country", undefined, locale);

    return response.data?.find((country) => {
      return country.slug?.toLowerCase() === cleanSlug;
    })?.id;
  } catch (error) {
    console.error("Error resolving country slug filter:", error);
    return undefined;
  }
}

async function resolveCityIdFromSlug(citySlug?: string, locale?: ApiLocale) {
  const cleanSlug = getCleanString(citySlug);

  if (!cleanSlug) return undefined;

  try {
    const response = await CachedFetch<{ data?: { id?: number } }>(
      `cities/${cleanSlug}`,
      3600,
      locale,
    );

    return response.data?.id;
  } catch (error) {
    console.error("Error resolving city slug filter:", error);
    return undefined;
  }
}

async function resolveCommunityIdFromSlug(
  communitySlug?: string,
  locale?: ApiLocale,
) {
  const cleanSlug = getCleanString(communitySlug);

  if (!cleanSlug) return undefined;

  try {
    const response = await CachedFetch<{ data?: { id?: number } }>(
      `community-areas/${cleanSlug}`,
      3600,
      locale,
    );

    return response.data?.id;
  } catch (error) {
    console.error("Error resolving community slug filter:", error);
    return undefined;
  }
}

export async function resolvePropertyListingSearchParams(
  searchParams: Record<string, string | string[] | undefined>,
) {
  const params = new URLSearchParams();

  Object.entries(searchParams).forEach(([key, value]) => {
    const normalizedValue = getFirstParamValue(value);

    if (!normalizedValue) return;

    if (key === "email") {
      return;
    }

    if (
      key === "filter[country_slug]" ||
      key === "filter[city_slug]" ||
      key === "filter[community_area_slug]" ||
      key === "filter[category_slug]" ||
      key === "filter[property_type_slug]" ||
      key === "property_type_slug"
    ) {
      return;
    }

    params.set(key, normalizedValue);
  });

  const countrySlug = getFirstParamValue(searchParams["filter[country_slug]"]);
  const citySlug = getFirstParamValue(searchParams["filter[city_slug]"]);
  const communitySlug = getFirstParamValue(
    searchParams["filter[community_area_slug]"],
  );
  const categorySlug =
    getFirstParamValue(searchParams.category_slug) ||
    getFirstParamValue(searchParams["filter[category_slug]"]);
  const propertyTypeSlug =
    getFirstParamValue(searchParams.property_type_slug) ||
    getFirstParamValue(searchParams["filter[property_type_slug]"]);

  if (!params.get("filter[country_id]")) {
    setParam(
      params,
      "filter[country_id]",
      await resolveCountryIdFromSlug(countrySlug),
    );
  }

  if (!params.get("filter[city_id]")) {
    setParam(params, "filter[city_id]", await resolveCityIdFromSlug(citySlug));
  }

  if (!params.get("filter[community_area_id]")) {
    setParam(
      params,
      "filter[community_area_id]",
      await resolveCommunityIdFromSlug(communitySlug),
    );
  }

  setParam(params, "category_slug", await resolveApiCategorySlug(categorySlug));

  const existingPropTypeId = params.get("filter[property_type_id]");
  const existingPropTypeIds = params.get("filter[property_type_ids]");

  if (existingPropTypeId === "2" || existingPropTypeIds === "2") {
    params.delete("filter[property_type_id]");
    params.set("filter[property_type_ids]", "2,5");
  } else if (existingPropTypeId) {
    params.delete("filter[property_type_id]");
    params.set("filter[property_type_ids]", existingPropTypeId);
  } else if (!existingPropTypeIds) {
    const typeId = getPropertyTypeIdFromSlug(propertyTypeSlug);
    if (typeId === SALE_PROPERTY_TYPE_ID) {
      params.set("filter[property_type_ids]", "2,5");
    } else if (typeId) {
      params.set("filter[property_type_ids]", String(typeId));
    }
  }

  return params;
}

export {
  DEFAULT_PROJECT_LIMIT,
  DEFAULT_PROPERTY_LIMIT,
  OFFPLAN_STATUS_ID,
  PROPERTY_SECTION_PAGE_SIZE,
  RENT_PROPERTY_TYPE_ID,
  RESALE_PROPERTY_TYPE_ID,
  SALE_PROPERTY_TYPE_ID,
};
