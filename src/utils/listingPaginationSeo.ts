export type ListingPaginationLocale = "en" | "ar";

export type ListingPaginationSearchParams = Record<
  string,
  string | string[] | undefined
>;

export interface ListingPaginationSeoState {
  page: number;
  isSecondaryPage: boolean;
  canonicalRoute: string;
  pageLabel: string;
  heroDescription?: string;
  shouldNoIndex?: boolean;
}

export interface ListingIndexabilityState {
  isIndexable: boolean;
  shouldNoIndex: boolean;
  hasNonPaginationParams: boolean;
  hasInvalidPaginationParam: boolean;
}

export const DEFAULT_LISTING_PAGINATION_PAGE = 1;

// shortcut: only sort/filter params noindex; tracking params (utm_*, gclid) stay indexable
export function hasSortOrFilterParams(
  searchParams?: ListingPaginationSearchParams | null,
) {
  return Object.keys(searchParams ?? {}).some(
    (key) =>
      key === "price_by_order" ||
      key === "order_by" ||
      key.startsWith("filter"),
  );
}

function isValidStandalonePaginationValue(value: unknown) {
  const values = Array.isArray(value) ? value : [value];

  if (values.length !== 1 || typeof values[0] !== "string") {
    return false;
  }

  const cleanValue = values[0].trim();

  if (!/^\d+$/.test(cleanValue)) {
    return false;
  }

  const page = Number(cleanValue);

  return Number.isSafeInteger(page) && page > 0;
}

export function getListingIndexabilityState(
  searchParams?: ListingPaginationSearchParams | null,
): ListingIndexabilityState {
  const presentParams = Object.entries(searchParams ?? {}).filter(
    ([, value]) => value !== undefined,
  );
  const hasNonPaginationParams = presentParams.some(
    ([key]) => key !== "page",
  );
  const pageParam = presentParams.find(([key]) => key === "page");
  const hasInvalidPaginationParam = Boolean(
    pageParam && !isValidStandalonePaginationValue(pageParam[1]),
  );
  const isIndexable =
    !hasNonPaginationParams && !hasInvalidPaginationParam;

  return {
    isIndexable,
    shouldNoIndex: !isIndexable,
    hasNonPaginationParams,
    hasInvalidPaginationParam,
  };
}

function normalizeResolvedPage(value: unknown) {
  if (typeof value === "number") {
    return Number.isSafeInteger(value) && value > 0
      ? value
      : DEFAULT_LISTING_PAGINATION_PAGE;
  }

  const firstValue = Array.isArray(value) ? value[0] : value;

  if (typeof firstValue !== "string") {
    return DEFAULT_LISTING_PAGINATION_PAGE;
  }

  const cleanValue = firstValue.trim();

  if (!/^\d+$/.test(cleanValue)) {
    return DEFAULT_LISTING_PAGINATION_PAGE;
  }

  const page = Number(cleanValue);

  return Number.isSafeInteger(page) && page > 0
    ? page
    : DEFAULT_LISTING_PAGINATION_PAGE;
}

export function parseListingPaginationPage(value: unknown) {
  return normalizeResolvedPage(value);
}

export function getListingPaginationPage(
  searchParams?: ListingPaginationSearchParams | null,
) {
  return parseListingPaginationPage(searchParams?.page);
}

export function isSecondaryListingPaginationPage(page: number) {
  return normalizeResolvedPage(page) > DEFAULT_LISTING_PAGINATION_PAGE;
}

export function buildListingPaginationRoute(route: string, page: number) {
  const resolvedPage = normalizeResolvedPage(page);
  const hashIndex = route.indexOf("#");
  const hash = hashIndex >= 0 ? route.slice(hashIndex) : "";
  const routeWithoutHash = hashIndex >= 0 ? route.slice(0, hashIndex) : route;
  const queryIndex = routeWithoutHash.indexOf("?");
  const pathname =
    queryIndex >= 0 ? routeWithoutHash.slice(0, queryIndex) : routeWithoutHash;
  const query = queryIndex >= 0 ? routeWithoutHash.slice(queryIndex + 1) : "";
  const params = new URLSearchParams(query);

  if (isSecondaryListingPaginationPage(resolvedPage)) {
    params.set("page", String(resolvedPage));
  } else {
    params.delete("page");
  }

  const resolvedQuery = params.toString();

  return `${pathname}${resolvedQuery ? `?${resolvedQuery}` : ""}${hash}`;
}

export function getListingPaginationPageLabel(
  page: number,
  locale: ListingPaginationLocale,
) {
  const resolvedPage = normalizeResolvedPage(page);

  if (!isSecondaryListingPaginationPage(resolvedPage)) return "";

  return locale === "ar" ? `الصفحة ${resolvedPage}` : `Page ${resolvedPage}`;
}

export function appendListingPaginationReference(
  value: string,
  page: number,
  locale: ListingPaginationLocale,
) {
  const pageLabel = getListingPaginationPageLabel(page, locale);

  if (!pageLabel) return value;

  const valueWithoutExistingReference = value
    .replace(/\s*\|\s*(?:Page|الصفحة)\s+\d+\s*$/iu, "")
    .trimEnd();

  return valueWithoutExistingReference
    ? `${valueWithoutExistingReference} | ${pageLabel}`
    : pageLabel;
}

export function resolveListingPaginationHeroDescription(
  originalDescription: string,
  page: number,
  secondaryDescription?: string,
) {
  return isSecondaryListingPaginationPage(page) && secondaryDescription
    ? secondaryDescription
    : originalDescription;
}

export function isListingPaginationPageOutOfRange(
  page: number,
  lastPage: number,
) {
  const resolvedPage = normalizeResolvedPage(page);
  const resolvedLastPage =
    Number.isSafeInteger(lastPage) && lastPage > 0
      ? lastPage
      : DEFAULT_LISTING_PAGINATION_PAGE;

  return resolvedPage > resolvedLastPage;
}

export function getListingPaginationSeoState({
  route,
  searchParams,
  locale = "en",
  secondaryHeroDescription,
}: {
  route: string;
  searchParams?: ListingPaginationSearchParams | null;
  locale?: ListingPaginationLocale;
  secondaryHeroDescription?: string;
}): ListingPaginationSeoState {
  const page = getListingPaginationPage(searchParams);
  const isSecondaryPage = isSecondaryListingPaginationPage(page);

  return {
    page,
    isSecondaryPage,
    canonicalRoute: buildListingPaginationRoute(route, page),
    pageLabel: getListingPaginationPageLabel(page, locale),
    heroDescription:
      isSecondaryPage && secondaryHeroDescription
        ? secondaryHeroDescription
        : undefined,
    shouldNoIndex: hasSortOrFilterParams(searchParams),
  };
}
