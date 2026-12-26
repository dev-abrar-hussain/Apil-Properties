import type { ApiLocale } from "@/utils/fetch";

type PropertySearchStatus = "any" | "ready" | "offplan";
export type PropertySearchTransaction = "sale" | "resale" | "offplan";

const statusIdByValue: Record<Exclude<PropertySearchStatus, "any">, string> = {
  ready: "1",
  offplan: "3",
};

const propertyTypeIdByTransaction: Record<PropertySearchTransaction, string> = {
  sale: "2",
  resale: "5",
  offplan: "2",
};

const listingPathByTransaction: Record<PropertySearchTransaction, string> = {
  sale: "/properties",
  resale: "/properties",
  offplan: "/properties",
};

export const OPEN_ENDED_MAX_PRICE = "999999999999999";

export function buildPropertyPriceRange(
  minPrice?: string | number | null,
  maxPrice?: string | number | null,
) {
  const min =
    minPrice === undefined || minPrice === null ? "" : String(minPrice).trim();
  const max =
    maxPrice === undefined || maxPrice === null ? "" : String(maxPrice).trim();

  if (!min && !max) return undefined;

  return `${min || "0"}-${max || OPEN_ENDED_MAX_PRICE}`;
}

export function parsePropertyPriceRange(value?: string | null) {
  const [min = "", max = ""] = (value || "").split("-", 2);

  return {
    min: min === "0" ? "" : min,
    max: max === OPEN_ENDED_MAX_PRICE ? "" : max,
  };
}

function normalizeSearchCategorySlug(value?: string | null) {
  return value?.trim() || undefined;
}

export function buildPropertiesSaleHref({
  transactionType,
  keyword,
  countrySlug,
  citySlug,
  communitySlug,
  communityId,
  categorySlug,
  bedroomId,
  minPrice,
  maxPrice,
  status = "any",
  statusId,
  locale,
  isArabic,
}: {
  transactionType?: PropertySearchTransaction;
  keyword?: string;
  countrySlug?: string;
  citySlug?: string;
  communitySlug?: string;
  communityId?: string | number;
  categorySlug?: string;
  bedroomId?: string | number;
  minPrice?: string | number;
  maxPrice?: string | number;
  status?: PropertySearchStatus;
  statusId?: string | number;
  locale?: ApiLocale;
  isArabic?: boolean;
}) {
  const params = new URLSearchParams();

  if (transactionType) {
    if (transactionType === "sale") {
      params.set("filter[property_type_ids]", "2,5");
    } else {
      params.set(
        "filter[property_type_ids]",
        propertyTypeIdByTransaction[transactionType],
      );
    }
  }

  if (countrySlug?.trim()) {
    params.set("filter[country_slug]", countrySlug.trim());
  }

  if (citySlug?.trim()) {
    params.set("filter[city_slug]", citySlug.trim());
  }

  if (
    communityId !== undefined &&
    communityId !== null &&
    String(communityId).trim()
  ) {
    params.set("filter[community_area_id]", String(communityId).trim());
  } else if (communitySlug?.trim()) {
    params.set("filter[community_area_slug]", communitySlug.trim());
  } else if (keyword?.trim()) {
    params.set("filter[combined_search]", keyword.trim());
  }

  const normalizedCategorySlug = normalizeSearchCategorySlug(categorySlug);

  if (normalizedCategorySlug) {
    params.set("category_slug", normalizedCategorySlug);
  }

  if (
    bedroomId !== undefined &&
    bedroomId !== null &&
    String(bedroomId).trim()
  ) {
    params.set("filter[bedroom_id]", String(bedroomId).trim());
  }

  const priceRange = buildPropertyPriceRange(minPrice, maxPrice);

  if (priceRange) params.set("filter[price]", priceRange);

  if (statusId !== undefined && statusId !== null && String(statusId).trim()) {
    params.set("filter[status_id]", String(statusId).trim());
  } else if (status !== "any") {
    params.set("filter[status_id]", statusIdByValue[status]);
  }

  let basePath = transactionType
    ? listingPathByTransaction[transactionType]
    : "/properties";

  if (locale === "ar" || isArabic) {
    basePath = `/ar${basePath}`;
  }

  const query = params.toString();

  return query ? `${basePath}?${query}` : basePath;
}
