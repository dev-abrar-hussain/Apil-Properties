import {
  appendListingPaginationReference,
  buildListingPaginationRoute,
  DEFAULT_LISTING_PAGINATION_PAGE,
  getListingPaginationPage,
  getListingPaginationPageLabel,
  getListingPaginationSeoState,
  isSecondaryListingPaginationPage,
  parseListingPaginationPage,
  resolveListingPaginationHeroDescription,
  type ListingPaginationLocale,
  type ListingPaginationSearchParams,
  type ListingPaginationSeoState,
} from "@/utils/listingPaginationSeo";

export type PropertyPaginationLocale = ListingPaginationLocale;
export type PropertyPaginationSearchParams = ListingPaginationSearchParams;
export type PropertyPaginationSeoState = ListingPaginationSeoState;

export const DEFAULT_PROPERTY_PAGINATION_PAGE =
  DEFAULT_LISTING_PAGINATION_PAGE;

export const PROPERTY_PAGINATION_HERO_DESCRIPTIONS: Record<
  PropertyPaginationLocale,
  string
> = {
  en: "Explore more property listings, including homes and investment opportunities available through APIL Properties.",
  ar: "استكشف المزيد من القوائم العقارية، بما في ذلك المنازل والفرص الاستثمارية المتاحة عبر أبيل العقارية.",
};

export function parsePropertyPaginationPage(value: unknown) {
  return parseListingPaginationPage(value);
}

export function getPropertyPaginationPage(
  searchParams?: PropertyPaginationSearchParams | null,
) {
  return getListingPaginationPage(searchParams);
}

export function isSecondaryPropertyPaginationPage(page: number) {
  return isSecondaryListingPaginationPage(page);
}

export function buildPropertyPaginationRoute(route: string, page: number) {
  return buildListingPaginationRoute(route, page);
}

export function getPropertyPaginationPageLabel(
  page: number,
  locale: PropertyPaginationLocale,
) {
  return getListingPaginationPageLabel(page, locale);
}

export function appendPropertyPaginationReference(
  value: string,
  page: number,
  locale: PropertyPaginationLocale,
) {
  return appendListingPaginationReference(value, page, locale);
}

export function resolvePropertyPaginationHeroDescription(
  originalDescription: string,
  page: number,
  locale: PropertyPaginationLocale,
) {
  return resolveListingPaginationHeroDescription(
    originalDescription,
    page,
    PROPERTY_PAGINATION_HERO_DESCRIPTIONS[locale],
  );
}

export function getPropertyPaginationSeoState({
  route,
  searchParams,
  locale = "en",
}: {
  route: string;
  searchParams?: PropertyPaginationSearchParams | null;
  locale?: PropertyPaginationLocale;
}): PropertyPaginationSeoState {
  return getListingPaginationSeoState({
    route,
    searchParams,
    locale,
    secondaryHeroDescription: PROPERTY_PAGINATION_HERO_DESCRIPTIONS[locale],
  });
}
