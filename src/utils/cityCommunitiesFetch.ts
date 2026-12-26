import { CachedFetch, type ApiLocale } from "@/utils/fetch";
import type { IPaginationMeta } from "@/types/common";
import type { CountryImageCard as CountryImageCardData } from "@/data/countries";

export interface CityCommunityItem {
  id: number;
  name: string;
  slug: string;
  explore_more_property?: {
    explore_more_property_image?: string;
    explore_more_property_img_alt?: string;
  };
}

interface CityCommunitiesResponse {
  data: CityCommunityItem[];
  meta?: IPaginationMeta;
}

interface CommonListingCommunityItem {
  communityArea?: {
    slug?: string | null;
    name?: string | null;
  } | null;
}

interface CommonListingCommunityResponse {
  data?: CommonListingCommunityItem[];
}

function getCleanString(value?: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function normalizeSlug(value?: string | null) {
  return getCleanString(value)?.toLowerCase();
}

function getAssetUrl(path?: string | null) {
  const cleanPath = getCleanString(path);

  if (!cleanPath) return "/assets/images/CommunityImage.png";
  if (/^https?:\/\//i.test(cleanPath) || cleanPath.startsWith("/")) {
    return cleanPath;
  }

  const baseUrl = process.env.NEXT_PUBLIC_IMG_URL?.replace(/\/$/, "");
  return baseUrl
    ? `${baseUrl}/${cleanPath.replace(/^\//, "")}`
    : cleanPath;
}

export function mapCityCommunitiesToCards(
  communities: CityCommunityItem[],
  cityName: string,
  route: string,
  getCommunityHref?: (community: CityCommunityItem) => string,
  options?: { locale?: ApiLocale },
): CountryImageCardData[] {
  const isArabic = options?.locale === "ar" || route.startsWith("/ar") || route.includes("/ar/");
  return communities.reduce<CountryImageCardData[]>((cards, community) => {
    const name = getCleanString(community.name);
    const slug = getCleanString(community.slug);

    if (!name || !slug) return cards;

    cards.push({
      title: name,
      href: getCommunityHref?.(community) ?? `${route.replace(/\/$/, "")}/${slug}`,
      image: getAssetUrl(
        community.explore_more_property?.explore_more_property_image,
      ),
      imageAlt:
        getCleanString(
          community.explore_more_property?.explore_more_property_img_alt,
        ) || `${name} community in ${cityName}`,
      meta: isArabic ? "دليل المجتمع" : "Community Guide",
    });

    return cards;
  }, []);
}

function buildCityCommunitiesEndpoint({
  citySlug,
  page,
  perPage,
  keyword,
  statusId,
}: {
  citySlug: string;
  page: number;
  perPage: number;
  keyword: string;
  statusId?: string | number;
}) {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
    "filter[city_slug]": citySlug,
  });
  const trimmedKeyword = keyword.trim();

  if (trimmedKeyword) {
    params.set("name", trimmedKeyword);
  }

  if (statusId) {
    params.set("filter[status_id]", String(statusId));
  }

  return `community-areas?${params.toString()}`;
}

function buildCommunityCommonListingEndpoint({
  countrySlug,
  citySlug,
  communitySlug,
}: {
  countrySlug?: string;
  citySlug: string;
  communitySlug: string;
}) {
  const params = new URLSearchParams({
    "filter[city_slug]": citySlug,
    "filter[community_area_slug]": communitySlug,
  });

  if (countrySlug) {
    params.set("filter[country_slug]", countrySlug);
  }

  return `common-listing?${params.toString()}`;
}

async function hasPublishedCommunityListing({
  countrySlug,
  citySlug,
  communitySlug,
  locale,
}: {
  countrySlug?: string;
  citySlug: string;
  communitySlug: string;
  locale?: ApiLocale;
}) {
  const response = await CachedFetch<CommonListingCommunityResponse>(
    buildCommunityCommonListingEndpoint({
      countrySlug,
      citySlug,
      communitySlug,
    }),
    0,
    locale,
  ).catch(() => null);

  return Boolean(response?.data?.length);
}

async function fetchAllCityCommunities({
  citySlug,
  keyword,
  statusId,
  locale,
}: {
  citySlug: string;
  keyword: string;
  statusId?: string | number;
  locale?: ApiLocale;
}) {
  const communities: CityCommunityItem[] = [];
  let page = 1;
  let lastPage = 1;

  do {
    const response = await CachedFetch<CityCommunitiesResponse>(
      buildCityCommunitiesEndpoint({
        citySlug,
        page,
        perPage: 500,
        keyword,
        statusId,
      }),
      0,
      locale,
    ).catch(() => null);

    if (!response?.data?.length) break;

    communities.push(...response.data);
    lastPage = response.meta?.last_page || page;
    page += 1;
  } while (page <= lastPage);

  return communities;
}

function buildFilteredMeta({
  page,
  perPage,
  total,
}: {
  page: number;
  perPage: number;
  total: number;
}): IPaginationMeta {
  const lastPage = Math.max(1, Math.ceil(total / perPage));
  const currentPage = Math.min(Math.max(page, 1), lastPage);
  const from = total ? (currentPage - 1) * perPage + 1 : 0;
  const to = total ? Math.min(currentPage * perPage, total) : 0;

  return {
    current_page: currentPage,
    from,
    last_page: lastPage,
    links: [{ url: null, label: String(currentPage), active: true }],
    path: "",
    per_page: perPage,
    to,
    total,
  };
}

export async function fetchCityCommunities(
  citySlug: string,
  page = 1,
  perPage = 20,
  keyword = "",
  countrySlug?: string,
  options: { statusId?: string | number; locale?: ApiLocale } = {},
) {
  try {
    const communities = await fetchAllCityCommunities({
      citySlug,
      keyword,
      statusId: options.statusId,
      locale: options.locale,
    });
    const availability = await Promise.all(
      communities.map(async (community) => {
        const slug = normalizeSlug(community.slug);

        if (!slug) return false;

        return hasPublishedCommunityListing({
          countrySlug,
          citySlug,
          communitySlug: slug,
          locale: options.locale,
        });
      }),
    );
    const filteredCommunities = communities.filter(
      (_, index) => availability[index],
    );
    const start = Math.max(page - 1, 0) * perPage;

    return {
      communities: filteredCommunities.slice(start, start + perPage),
      meta: buildFilteredMeta({
        page,
        perPage,
        total: filteredCommunities.length,
      }),
    };
  } catch (error) {
    console.error("Error fetching city communities:", error);
    return {
      communities: [],
      meta: undefined,
    };
  }
}
