/**
 * Shared property sorting helpers (safe for both server and client usage).
 *
 * URL contract (unchanged API params):
 *   - Default (no params)        -> latest properties (the API default)
 *   - `price_by_order=asc`       -> price low to high
 *   - `price_by_order=desc`      -> price high to low
 *   - `order_by=desc`            -> latest properties
 */

export type PropertySortValue = "price-asc" | "price-desc" | "latest";

export const DEFAULT_PROPERTY_SORT: PropertySortValue = "latest";

export const PROPERTY_PRICE_SORT_PARAM = "price_by_order";
export const PROPERTY_LATEST_SORT_PARAM = "order_by";

type QueryLike =
  | URLSearchParams
  | Record<string, string | number | string[] | undefined | null>
  | undefined
  | null;

function readParam(source: QueryLike, key: string) {
  if (!source) return undefined;

  if (source instanceof URLSearchParams) {
    return source.get(key) ?? undefined;
  }

  const value = source[key];
  const firstValue = Array.isArray(value) ? value[0] : value;

  return firstValue === undefined || firstValue === null
    ? undefined
    : String(firstValue);
}

/** Resolves the active sort option from URL/search params. */
export function getPropertySortFromParams(
  source: QueryLike,
): PropertySortValue {
  if (readParam(source, PROPERTY_LATEST_SORT_PARAM) === "desc") return "latest";
  if (readParam(source, PROPERTY_PRICE_SORT_PARAM) === "asc")
    return "price-asc";
  if (readParam(source, PROPERTY_PRICE_SORT_PARAM) === "desc")
    return "price-desc";

  return DEFAULT_PROPERTY_SORT;
}

export interface PropertySortApiOptions {
  priceOrder?: "asc" | "desc";
  orderBy?: "asc" | "desc";
}

/** Maps the visible sort selection to the property API context. */
export function getPropertySortApiOptions(
  source: QueryLike,
): PropertySortApiOptions {
  const latestOrder = readParam(source, PROPERTY_LATEST_SORT_PARAM);
  const priceOrder = readParam(source, PROPERTY_PRICE_SORT_PARAM);

  if (latestOrder === "desc") return { orderBy: "desc" };
  if (priceOrder === "asc" || priceOrder === "desc") {
    return { priceOrder };
  }

  return {};
}

/**
 * Returns only explicit URL params. The latest default stays empty so the API
 * can apply its native latest-first ordering and page URLs remain clean.
 */
export function getPropertySortQueryParams(source: QueryLike) {
  const latestOrder = readParam(source, PROPERTY_LATEST_SORT_PARAM);
  const priceOrder = readParam(source, PROPERTY_PRICE_SORT_PARAM);

  if (latestOrder === "desc") {
    return { [PROPERTY_LATEST_SORT_PARAM]: "desc" };
  }
  if (priceOrder === "asc" || priceOrder === "desc") {
    return { [PROPERTY_PRICE_SORT_PARAM]: priceOrder };
  }

  return {};
}

export function getPropertySortState(source: QueryLike) {
  return {
    apiOptions: getPropertySortApiOptions(source),
    queryParams: getPropertySortQueryParams(source),
  };
}

/**
 * Writes the sort option into params. Latest is the API default, so selecting
 * it removes sort params. Price options are always explicit.
 */
export function applyPropertySortToParams(
  params: URLSearchParams,
  sort: PropertySortValue,
) {
  params.delete(PROPERTY_PRICE_SORT_PARAM);
  params.delete(PROPERTY_LATEST_SORT_PARAM);

  if (sort === "price-asc") {
    params.set(PROPERTY_PRICE_SORT_PARAM, "asc");
  } else if (sort === "price-desc") {
    params.set(PROPERTY_PRICE_SORT_PARAM, "desc");
  }

  return params;
}

/**
 * Returns a COPY of the API params. No default sort is injected: when neither
 * sort parameter is present, the API returns latest properties by default.
 */
export function withDefaultPropertySort(params: URLSearchParams) {
  return new URLSearchParams(params);
}

export const PROPERTY_SORT_OPTIONS: Record<
  "en" | "ar",
  { value: PropertySortValue; label: string }[]
> = {
  en: [
    { value: "latest", label: "Latest Properties" },
    { value: "price-asc", label: "Price: Low to High" },
    { value: "price-desc", label: "Price: High to Low" },
  ],
  ar: [
    { value: "latest", label: "أحدث العقارات" },
    { value: "price-asc", label: "السعر: من الأقل إلى الأعلى" },
    { value: "price-desc", label: "السعر: من الأعلى إلى الأقل" },
  ],
};
