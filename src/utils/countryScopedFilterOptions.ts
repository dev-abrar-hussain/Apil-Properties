export type CountryScopedFilterLocale = "en" | "ar";

export interface CountryScopedCityOption {
  id?: number;
  name?: unknown;
  slug?: string | null;
}

export interface CountryScopedCommunityOption {
  id?: number;
  name?: unknown;
  slug?: string | null;
}

interface ApiListResponse<T> {
  data?: T[];
}

interface CountryScopedLocationOptions {
  cities: CountryScopedCityOption[];
  communities: CountryScopedCommunityOption[];
}

function getApiUrl(
  apiBaseUrl: string,
  endpoint: string,
  locale: CountryScopedFilterLocale,
) {
  const baseUrl = apiBaseUrl.replace(/\/$/, "");
  const params = new URLSearchParams(endpoint.split("?")[1] || "");
  const pathname = endpoint.split("?")[0];

  if (locale === "ar") {
    params.set("locale", "ar");
  }

  const query = params.toString();
  return `${baseUrl}/${pathname}${query ? `?${query}` : ""}`;
}

async function fetchApiList<T>({
  apiBaseUrl,
  endpoint,
  locale,
  signal,
}: {
  apiBaseUrl: string;
  endpoint: string;
  locale: CountryScopedFilterLocale;
  signal?: AbortSignal;
}) {
  if (!apiBaseUrl) return [];

  const response = await fetch(getApiUrl(apiBaseUrl, endpoint, locale), {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const payload = (await response.json()) as ApiListResponse<T>;
  return Array.isArray(payload.data) ? payload.data : [];
}

function getCommunityEndpoint({
  countrySlug,
  citySlug,
  query,
  includePriceRange,
}: {
  countrySlug?: string;
  citySlug?: string;
  query?: string;
  includePriceRange?: boolean;
}) {
  const params = new URLSearchParams({
    page: "1",
    per_page: "500",
  });

  if (citySlug?.trim()) {
    params.set("filter[city_slug]", citySlug.trim());
  }

  if (countrySlug?.trim()) {
    params.set("filter[country_slug]", countrySlug.trim());
  }

  if (query?.trim()) {
    params.set("name", query.trim());
  }

  if (includePriceRange) {
    params.set("min_max_price_size", "");
  }

  return `community-areas?${params.toString()}`;
}

function dedupeCommunities(items: CountryScopedCommunityOption[]) {
  const seen = new Set<string>();

  return items.filter((item, index) => {
    const key = String(
      item.id ?? item.slug?.trim() ?? String(item.name ?? "").trim() ?? index,
    );

    if (!key || seen.has(key)) return false;

    seen.add(key);
    return true;
  });
}

export async function fetchCountryScopedCities({
  apiBaseUrl,
  countrySlug,
  locale = "en",
  signal,
}: {
  apiBaseUrl: string;
  countrySlug: string;
  locale?: CountryScopedFilterLocale;
  signal?: AbortSignal;
}) {
  const params = new URLSearchParams({
    page: "1",
    per_page: "500",
    "filter[country_slug]": countrySlug.trim(),
  });

  return fetchApiList<CountryScopedCityOption>({
    apiBaseUrl,
    endpoint: `cities?${params.toString()}`,
    locale,
    signal,
  });
}

async function fetchCommunitiesForCities({
  apiBaseUrl,
  cities,
  query,
  includePriceRange,
  locale,
  signal,
}: {
  apiBaseUrl: string;
  cities: CountryScopedCityOption[];
  query?: string;
  includePriceRange?: boolean;
  locale: CountryScopedFilterLocale;
  signal?: AbortSignal;
}) {
  const citySlugs = Array.from(
    new Set(
      cities
        .map((city) => city.slug?.trim())
        .filter((slug): slug is string => Boolean(slug)),
    ),
  );

  if (!citySlugs.length) return [];

  const communityGroups = await Promise.all(
    citySlugs.map((citySlug) =>
      fetchApiList<CountryScopedCommunityOption>({
        apiBaseUrl,
        endpoint: getCommunityEndpoint({
          citySlug,
          query,
          includePriceRange,
        }),
        locale,
        signal,
      }).catch((error) => {
        if (signal?.aborted) throw error;
        return [];
      }),
    ),
  );

  return dedupeCommunities(communityGroups.flat());
}

export async function fetchCountryScopedCommunities({
  apiBaseUrl,
  countrySlug,
  citySlug,
  query,
  includePriceRange = false,
  locale = "en",
  signal,
}: {
  apiBaseUrl: string;
  countrySlug?: string;
  citySlug?: string;
  query?: string;
  includePriceRange?: boolean;
  locale?: CountryScopedFilterLocale;
  signal?: AbortSignal;
}) {
  if (citySlug?.trim()) {
    return fetchApiList<CountryScopedCommunityOption>({
      apiBaseUrl,
      endpoint: getCommunityEndpoint({
        countrySlug,
        citySlug,
        query,
        includePriceRange,
      }),
      locale,
      signal,
    });
  }

  if (countrySlug?.trim()) {
    // Use filter[country_slug] directly on the community-areas endpoint
    // instead of fetching all cities first (N+1 approach).
    return fetchApiList<CountryScopedCommunityOption>({
      apiBaseUrl,
      endpoint: getCommunityEndpoint({
        countrySlug,
        query,
        includePriceRange,
      }),
      locale,
      signal,
    });
  }

  return fetchApiList<CountryScopedCommunityOption>({
    apiBaseUrl,
    endpoint: getCommunityEndpoint({ query, includePriceRange }),
    locale,
    signal,
  });
}

export async function fetchCountryScopedLocationOptions({
  apiBaseUrl,
  countrySlug,
  locale = "en",
  signal,
}: {
  apiBaseUrl: string;
  countrySlug: string;
  locale?: CountryScopedFilterLocale;
  signal?: AbortSignal;
}): Promise<CountryScopedLocationOptions> {
  const cities = await fetchCountryScopedCities({
    apiBaseUrl,
    countrySlug,
    locale,
    signal,
  });
  const communities = await fetchCommunitiesForCities({
    apiBaseUrl,
    cities,
    locale,
    signal,
  });

  return { cities, communities };
}
