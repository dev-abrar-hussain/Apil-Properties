import {
  appendPropertyPaginationReference,
  DEFAULT_PROPERTY_PAGINATION_PAGE,
  type PropertyPaginationLocale,
  type PropertyPaginationSeoState,
} from "../propertyPaginationSeo";
import { buildCanonicalUrl } from "./schemaUrls";

export interface PropertyPaginationSchemaState {
  page: number;
  isSecondaryPage: boolean;
  pageLabel: string;
  pageUrl: string;
  name?: string;
  description?: string;
}

interface GetPropertyPaginationSchemaStateOptions {
  route: string;
  paginationSeo?: PropertyPaginationSeoState;
  baseUrl?: string;
  locale?: PropertyPaginationLocale;
  name?: string;
  description?: string;
}

function withoutFragment(value: string) {
  return value.split("#", 1)[0];
}

export function buildPropertyPaginationSchemaId(
  pageUrl: string,
  fragment: string,
) {
  const normalizedPageUrl = withoutFragment(pageUrl.trim());
  const normalizedFragment = fragment.trim().replace(/^#+/, "");

  if (!normalizedPageUrl) return "";

  return normalizedFragment
    ? `${normalizedPageUrl}#${normalizedFragment}`
    : normalizedPageUrl;
}

export function getPropertyPaginationSchemaState({
  route,
  paginationSeo,
  baseUrl,
  locale = "en",
  name,
  description,
}: GetPropertyPaginationSchemaStateOptions): PropertyPaginationSchemaState {
  const page = paginationSeo?.page ?? DEFAULT_PROPERTY_PAGINATION_PAGE;
  const isSecondaryPage = paginationSeo?.isSecondaryPage ?? false;
  const pageLabel = paginationSeo?.pageLabel ?? "";
  const canonicalRoute = paginationSeo?.canonicalRoute || route;
  const pageUrl = withoutFragment(buildCanonicalUrl(canonicalRoute, baseUrl));

  return {
    page,
    isSecondaryPage,
    pageLabel,
    pageUrl,
    name:
      name === undefined
        ? undefined
        : appendPropertyPaginationReference(name, page, locale),
    description:
      description === undefined
        ? undefined
        : paginationSeo?.heroDescription || description,
  };
}
