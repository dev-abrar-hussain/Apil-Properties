import type { CountryBreadcrumbItem, CountryFAQItem } from "@/data/countries";
import type { CountryImageCard } from "@/data/countries";
import { resolveChartSectionApiData } from "@/components/charts/chartSectionData";
import type { ChartSectionApiData } from "@/components/charts/types";
import type { ICountryCitiesResponse, ICountryCityItem } from "@/types/city";
import type { IProperty } from "@/types/property";
import type { CountryServicePreviewItem } from "@/types/service";
import type { IVideo, IVideoResponse } from "@/types/video";
import type { IVideoCategoryResponse } from "@/types/videoCategory";
import {
  applyCommonListingContent,
  fetchCommonListingContent,
} from "@/utils/commonListingContent";
import type { CommonListingContentBlock } from "@/utils/commonListingContent";
import { resolveCityPage } from "@/utils/cityPageFetch";
import {
  fetchServicePreviewItems,
  resolveCountryPage,
} from "@/utils/countryPageFetch";
import { CachedFetch, type ApiLocale } from "@/utils/fetch";
import {
  fetchRelatedProperties,
  getPropertyViewMoreUrl,
} from "@/utils/relatedListings";
import { safeSchemaFirstSentence } from "@/utils/structured-data";

export interface VideoCategoryPreview {
  id?: number;
  name: string;
  slug: string;
  count?: number;
  countrySlug?: string;
  citySlug?: string;
}

export interface CountryVideosPageData extends ChartSectionApiData {
  countrySlug: string;
  citySlug?: string;
  searchQuery?: string;
  countryName: string;
  shortCountryName: string;
  route: string;
  locale?: ApiLocale;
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
  faqs: CountryFAQItem[];
  categories: VideoCategoryPreview[];
  videos: IVideo[];
  pagination?: VideoPagination;
  cities?: CountryImageCard[];
  seoContentHtml?: string;
  contentBlocks?: CommonListingContentBlock[];
  canonicalUrl?: string | null;
  apiContentBacked?: boolean;
  services?: CountryServicePreviewItem[];
  propertiesPreview?: IProperty[];
  servicesHref?: string;
  propertiesHref?: string;
}

export interface VideoPagination {
  currentPage: number;
  lastPage: number;
  total: number;
  perPage: number;
}

export interface CountryVideoCategoryPageData extends CountryVideosPageData {
  category: VideoCategoryPreview;
}

export interface CountrySingleVideoPageData extends CountryVideoCategoryPageData {
  video: IVideo;
  relatedVideos: IVideo[];
}

interface VideoCategoryDetail extends ChartSectionApiData {
  id?: number;
  video_category_name?: string | null;
  slug?: string | null;
  image?: string | null;
  image_alt?: string | null;
  hero?: {
    title?: string | null;
    description?: string | null;
    image?: string | null;
    img_alt?: string | null;
  } | null;
  content?: {
    title?: string | null;
    description?: string | null;
    content?: string | null;
  } | null;
  description?: string | null;
  seo_data?: {
    meta_title?: string | null;
    meta_keyword?: string | null;
    meta_description?: string | null;
    canonical_url?: string | null;
  } | null;
  country?: {
    id?: number;
    name?: string | null;
    slug?: string | null;
  } | null;
  city?: {
    id?: number;
    name?: string | null;
    slug?: string | null;
  } | null;
  faqs?: {
    id?: number | string;
    question?: string | null;
    answer?: string | null;
  }[];
}

interface VideoCategoryDetailResponse {
  data?: VideoCategoryDetail | null;
}

const CITY_CARD_FALLBACK_IMAGE = "/assets/images/CommunityImage.png";

function getCleanString(value?: unknown) {
  if (typeof value !== "string") return undefined;
  const cleanValue = value.trim();
  return cleanValue ? cleanValue : undefined;
}

function normalizeSlug(value?: string | null) {
  return getCleanString(value)
    ?.toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const VIDEO_CATEGORY_ROUTE_ALIASES: Record<string, string[]> = {
  cities: ["city-overview"],
  city: ["city-overview"],
  "city-videos": ["city-overview"],
  communities: ["community-overview"],
  community: ["community-overview"],
  "community-videos": ["community-overview"],
};

function getVideoCategoryRouteCandidates(categorySlug?: string | null) {
  const normalizedCategorySlug = normalizeSlug(categorySlug);
  const candidates = new Set<string>();

  if (!normalizedCategorySlug) return candidates;

  candidates.add(normalizedCategorySlug);
  VIDEO_CATEGORY_ROUTE_ALIASES[normalizedCategorySlug]?.forEach((alias) => {
    const normalizedAlias = normalizeSlug(alias);

    if (normalizedAlias) candidates.add(normalizedAlias);
  });

  return candidates;
}

function videoCategoryMatchesRoute({
  slug,
  name,
  candidates,
}: {
  slug?: string | null;
  name?: string | null;
  candidates: Set<string>;
}) {
  const normalizedSlug = normalizeSlug(slug);
  const normalizedName = normalizeSlug(name);

  return Boolean(
    (normalizedSlug && candidates.has(normalizedSlug)) ||
      (normalizedName && candidates.has(normalizedName)),
  );
}

function getPlainText(value?: unknown) {
  return getCleanString(value)
    ?.replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeVideoPageDescriptions<T extends CountryVideosPageData>(
  page: T,
): T {
  const heroDescription = safeSchemaFirstSentence(
    page.hero.description,
    page.seo.description,
  );
  const seoDescription = safeSchemaFirstSentence(
    page.seo.description,
    heroDescription,
  );

  return {
    ...page,
    hero: {
      ...page.hero,
      description: heroDescription,
    },
    seo: {
      ...page.seo,
      description: seoDescription,
    },
  };
}

function sanitizeHtml(value?: unknown) {
  const html = getCleanString(value);

  if (!html) return undefined;

  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .replace(/<p\b[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, "")
    .replace(/(?:<br\s*\/?>\s*){3,}/gi, "<br><br>")
    .trim();
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function mapVideoCategoryFaqs(faqs?: VideoCategoryDetail["faqs"]) {
  if (!faqs?.length) return [];

  return faqs.reduce<CountryFAQItem[]>((items, faq, index) => {
    const question = getCleanString(faq.question);
    const answer = getCleanString(faq.answer);

    if (!question || !answer) return items;

    items.push({
      id: faq.id ?? `video-category-faq-${index}`,
      question,
      answer,
    });

    return items;
  }, []);
}

function buildVideoCategoryContentBlock(
  categoryDetail?: VideoCategoryDetail | null,
): CommonListingContentBlock[] {
  const title = getCleanString(categoryDetail?.content?.title);
  const description = sanitizeHtml(categoryDetail?.content?.description);
  const content = sanitizeHtml(categoryDetail?.content?.content);
  const htmlParts = [
    title ? `<h2>${escapeHtml(title)}</h2>` : undefined,
    description,
    content,
  ].filter((part): part is string => Boolean(part));

  if (!htmlParts.length) return [];

  return [
    {
      content: htmlParts.join("\n"),
      image: getAssetUrl(categoryDetail?.image),
      imageAlt: getCleanString(categoryDetail?.image_alt),
    },
  ];
}

function getAssetUrl(path?: string | null) {
  const cleanPath = getCleanString(path);

  if (!cleanPath) return undefined;
  if (/^https?:\/\//i.test(cleanPath) || cleanPath.startsWith("/")) {
    return cleanPath;
  }

  const baseUrl = process.env.NEXT_PUBLIC_IMG_URL?.replace(/\/$/, "");
  return baseUrl ? `${baseUrl}/${cleanPath.replace(/^\//, "")}` : cleanPath;
}

function buildVideosEndpoint({
  perPage = 8,
  page = 1,
  countrySlug,
  citySlug,
  categorySlug,
  searchQuery,
}: {
  perPage?: number;
  page?: number;
  countrySlug?: string;
  citySlug?: string;
  categorySlug?: string;
  searchQuery?: string;
} = {}) {
  const params = new URLSearchParams();
  if (countrySlug) params.set("filter[country.slug]", countrySlug);
  if (citySlug) params.set("filter[city.slug]", citySlug);
  if (categorySlug) params.set("filter[video_category_slug]", categorySlug);
  if (searchQuery?.trim()) params.set("filter[search]", searchQuery.trim());
  params.set("per_page", String(perPage));
  params.set("page", String(page));

  return `videos?${params.toString()}`;
}

function buildVideoCategoriesEndpoint({
  countrySlug,
  citySlug,
  perPage = 100,
}: {
  countrySlug?: string;
  citySlug?: string;
  perPage?: number;
} = {}) {
  const params = new URLSearchParams();
  if (countrySlug) params.set("filter[country.slug]", countrySlug);
  if (citySlug) params.set("filter[city.slug]", citySlug);
  params.set("category_list", "true");
  params.set("per_page", String(perPage));

  return `videos?${params.toString()}`;
}

async function fetchVideos({
  perPage,
  page,
  countrySlug,
  citySlug,
  categorySlug,
  searchQuery,
  locale,
}: {
  perPage: number;
  page?: number;
  countrySlug?: string;
  citySlug?: string;
  categorySlug?: string;
  searchQuery?: string;
  locale?: ApiLocale;
}) {
  const result = await fetchVideosWithPagination({
    perPage,
    page,
    countrySlug,
    citySlug,
    categorySlug,
    searchQuery,
    locale,
  });

  return result.videos;
}

function mapVideoPagination(
  meta: IVideoResponse["meta"] | undefined,
  fallbackPage: number,
  fallbackPerPage: number,
  total: number,
): VideoPagination {
  return {
    currentPage: Number(meta?.current_page) || fallbackPage,
    lastPage: Number(meta?.last_page) || 1,
    total: Number(meta?.total) || total,
    perPage: Number(meta?.per_page) || fallbackPerPage,
  };
}

async function fetchVideosWithPagination({
  perPage,
  page = 1,
  countrySlug,
  citySlug,
  categorySlug,
  searchQuery,
  locale,
}: {
  perPage: number;
  page?: number;
  countrySlug?: string;
  citySlug?: string;
  categorySlug?: string;
  searchQuery?: string;
  locale?: ApiLocale;
}) {
  const safePage = Math.max(1, Number(page) || 1);

  try {
    const videosResponse = await CachedFetch<IVideoResponse>(
      buildVideosEndpoint({
        perPage,
        page: safePage,
        countrySlug,
        citySlug,
        categorySlug,
        searchQuery,
      }),
      0,
      locale,
    );
    const videos = videosResponse.data || [];
    return {
      videos,
      pagination: mapVideoPagination(
        videosResponse.meta,
        safePage,
        perPage,
        videos.length,
      ),
    };
  } catch (error) {
    console.error("Error fetching videos:", error);
    return {
      videos: [],
      pagination: mapVideoPagination(undefined, safePage, perPage, 0),
    };
  }
}

function mapVideoCategories(
  response: IVideoCategoryResponse | null,
): VideoCategoryPreview[] {
  if (!response?.data?.length) return [];

  const seenSlugs = new Set<string>();

  return response.data.reduce<VideoCategoryPreview[]>((items, item) => {
    const name = getCleanString(item.video_category_name);
    const slug = getCleanString(item.slug);

    if (!name || !slug || seenSlugs.has(slug)) return items;

    seenSlugs.add(slug);
    items.push({
      id: item.id,
      name,
      slug,
      count: item.video_count,
      countrySlug: getCleanString(item.country?.slug),
      citySlug: getCleanString(item.city?.slug),
    });

    return items;
  }, []);
}

function buildVideoCategoryPreviewFromDetail(
  detail: VideoCategoryDetail | null,
  fallbackSlug: string,
): VideoCategoryPreview | null {
  if (!detail) return null;

  const slug = getCleanString(detail.slug) || fallbackSlug;
  const name =
    getCleanString(detail.video_category_name) ||
    slug
      .split("-")
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");

  if (!slug || !name) return null;

  return {
    id: detail.id,
    name,
    slug,
    countrySlug: getCleanString(detail.country?.slug),
    citySlug: getCleanString(detail.city?.slug),
  };
}

function findVideoCategoryByRouteSlug(
  categories: VideoCategoryPreview[],
  categorySlug: string,
) {
  const candidates = getVideoCategoryRouteCandidates(categorySlug);

  return categories.find((item) =>
    videoCategoryMatchesRoute({
      slug: item.slug,
      name: item.name,
      candidates,
    }),
  );
}

async function fetchFallbackVideoCategoryDetail({
  category,
  currentDetail,
  countrySlug,
  citySlug,
  locale,
}: {
  category?: VideoCategoryPreview | null;
  currentDetail?: VideoCategoryDetail | null;
  countrySlug?: string;
  citySlug?: string;
  locale?: ApiLocale;
}) {
  if (currentDetail || !category) return currentDetail || null;

  const detailSlug = normalizeSlug(category.name);

  if (!detailSlug || detailSlug === normalizeSlug(category.slug)) {
    return null;
  }

  return fetchVideoCategoryDetail({
    categorySlug: detailSlug,
    countrySlug,
    citySlug,
    locale,
  });
}

function buildVideoCategoryListEndpoint({
  countrySlug,
  citySlug,
}: {
  countrySlug?: string;
  citySlug?: string;
}) {
  const params = new URLSearchParams();

  if (countrySlug) params.set("filter[country_slug]", countrySlug);
  if (citySlug) params.set("filter[city_slug]", citySlug);
  params.set("per_page", "100");

  const query = params.toString();

  return `video-category${query ? `?${query}` : ""}`;
}

function findScopedVideoCategoryId({
  response,
  categorySlug,
  countrySlug,
  citySlug,
}: {
  response: IVideoCategoryResponse | null;
  categorySlug: string;
  countrySlug?: string;
  citySlug?: string;
}) {
  const requestedCategorySlugs = getVideoCategoryRouteCandidates(categorySlug);
  const requestedCountrySlug = normalizeSlug(countrySlug);
  const requestedCitySlug = normalizeSlug(citySlug);
  const candidates =
    response?.data?.filter(
      (item) =>
        requestedCategorySlugs.size &&
        videoCategoryMatchesRoute({
          slug: item.slug,
          name: item.video_category_name,
          candidates: requestedCategorySlugs,
        }),
    ) || [];

  if (!candidates.length) return undefined;

  const exactMatch = candidates.find((item) => {
    const itemCountrySlug = normalizeSlug(item.country?.slug);
    const itemCitySlug = normalizeSlug(item.city?.slug);
    const countryMatches =
      !requestedCountrySlug || itemCountrySlug === requestedCountrySlug;

    if (!countryMatches) return false;

    return requestedCitySlug
      ? itemCitySlug === requestedCitySlug
      : !itemCitySlug;
  });

  if (exactMatch?.id) return exactMatch.id;

  if (requestedCitySlug) {
    const countryFallback = candidates.find((item) => {
      const itemCountrySlug = normalizeSlug(item.country?.slug);
      const itemCitySlug = normalizeSlug(item.city?.slug);

      return (
        (!requestedCountrySlug || itemCountrySlug === requestedCountrySlug) &&
        !itemCitySlug
      );
    });

    if (countryFallback?.id) return countryFallback.id;
  }

  return undefined;
}

async function fetchVideoCategoryDetailByIdentifier({
  identifier,
  categorySlug,
  countrySlug,
  citySlug,
  locale,
}: {
  identifier: string | number;
  categorySlug: string;
  countrySlug?: string;
  citySlug?: string;
  locale?: ApiLocale;
}) {
  const response = await CachedFetch<VideoCategoryDetailResponse>(
    buildVideoCategoryDetailEndpoint({
      categorySlug: String(identifier),
      countrySlug,
      citySlug,
    }),
    0,
    locale,
  );
  const detail = response.data || null;

  if (
    detail &&
    !isVideoCategoryDetailForScope({
      detail,
      categorySlug,
      countrySlug,
      citySlug,
    })
  ) {
    return null;
  }

  return detail;
}

async function fetchScopedVideoCategoryDetail({
  categorySlug,
  countrySlug,
  citySlug,
  locale,
}: {
  categorySlug: string;
  countrySlug?: string;
  citySlug?: string;
  locale?: ApiLocale;
}) {
  if (!countrySlug && !citySlug) return null;

  try {
    const response = await CachedFetch<IVideoCategoryResponse>(
      buildVideoCategoryListEndpoint({ countrySlug, citySlug }),
      0,
      locale,
    );
    const scopedCategoryId = findScopedVideoCategoryId({
      response,
      categorySlug,
      countrySlug,
      citySlug,
    });

    if (!scopedCategoryId) return null;

    return fetchVideoCategoryDetailByIdentifier({
      identifier: scopedCategoryId,
      categorySlug,
      countrySlug,
      citySlug,
      locale,
    });
  } catch (error) {
    console.error("Error fetching scoped video category detail:", error);
    return null;
  }
}

export async function fetchVideoCategories({
  countrySlug,
  citySlug,
  locale,
}: {
  countrySlug?: string;
  citySlug?: string;
  locale?: ApiLocale;
}) {
  try {
    const response = await CachedFetch<IVideoCategoryResponse>(
      buildVideoCategoriesEndpoint({ countrySlug, citySlug }),
      0,
      locale,
    );
    const categories = mapVideoCategories(response);

    if (!categories.length) return categories;

    const scopedCounts = await Promise.all(
      categories.map(async (category) => {
        try {
          const videosResponse = await CachedFetch<IVideoResponse>(
            buildVideosEndpoint({
              perPage: 1,
              countrySlug,
              citySlug,
              categorySlug: category.slug,
            }),
            0,
            locale,
          );

          return {
            slug: category.slug,
            count: Number(videosResponse.meta?.total) || 0,
          };
        } catch (error) {
          console.error(
            `Error fetching scoped video count for ${category.slug}:`,
            error,
          );
          return {
            slug: category.slug,
            count: 0,
          };
        }
      }),
    );
    const countsBySlug = new Map(
      scopedCounts.map((item) => [item.slug, item.count]),
    );

    return categories
      .map((category) => ({
        ...category,
        count: countsBySlug.get(category.slug) ?? category.count,
      }))
      .filter((category) => (category.count ?? 0) > 0);
  } catch (error) {
    console.error("Error fetching video categories:", error);
    return [];
  }
}

function buildVideoCategoryDetailEndpoint({
  categorySlug,
  countrySlug,
  citySlug,
}: {
  categorySlug: string;
  countrySlug?: string;
  citySlug?: string;
}) {
  const params = new URLSearchParams();

  if (countrySlug) params.set("filter[country_slug]", countrySlug);
  if (citySlug) params.set("filter[city_slug]", citySlug);

  const query = params.toString();

  return `video-category/${categorySlug}${query ? `?${query}` : ""}`;
}

function isVideoCategoryDetailForScope({
  detail,
  categorySlug,
  countrySlug,
  citySlug,
}: {
  detail: VideoCategoryDetail;
  categorySlug: string;
  countrySlug?: string;
  citySlug?: string;
}) {
  const requestedCategorySlugs = getVideoCategoryRouteCandidates(categorySlug);
  const requestedCountrySlug = normalizeSlug(countrySlug);
  const requestedCitySlug = normalizeSlug(citySlug);
  const detailCategorySlug = normalizeSlug(detail.slug);
  const detailCountrySlug = normalizeSlug(detail.country?.slug);
  const detailCitySlug = normalizeSlug(detail.city?.slug);

  if (
    requestedCategorySlugs.size &&
    detailCategorySlug &&
    !requestedCategorySlugs.has(detailCategorySlug)
  ) {
    return false;
  }

  if (
    requestedCountrySlug &&
    detailCountrySlug &&
    detailCountrySlug !== requestedCountrySlug
  ) {
    return false;
  }

  if (requestedCitySlug) {
    return !detailCitySlug || detailCitySlug === requestedCitySlug;
  }

  return !detailCitySlug;
}

async function fetchVideoCategoryDetail({
  categorySlug,
  countrySlug,
  citySlug,
  locale,
}: {
  categorySlug: string;
  countrySlug?: string;
  citySlug?: string;
  locale?: ApiLocale;
}) {
  try {
    const scopedDetail = await fetchScopedVideoCategoryDetail({
      categorySlug,
      countrySlug,
      citySlug,
      locale,
    });

    if (scopedDetail) return scopedDetail;

    return fetchVideoCategoryDetailByIdentifier({
      identifier: categorySlug,
      categorySlug,
      countrySlug,
      citySlug,
      locale,
    });
  } catch (error) {
    console.error("Error fetching video category detail:", error);
    return null;
  }
}

function isCityForCountry(item: ICountryCityItem, countrySlug: string) {
  if (!item.country?.slug) return true;
  return item.country.slug.toLowerCase() === countrySlug;
}

function getCityDisplayName(city: ICountryCityItem) {
  return getCleanString(city.name);
}

function mapVideoCities(
  response: ICountryCitiesResponse | null,
  countrySlug: string,
  countryRoute: string,
  allowedCitySlugs?: Set<string>,
): CountryImageCard[] {
  if (!response?.data?.length) return [];

  return response.data.reduce<CountryImageCard[]>((items, city) => {
    if (!isCityForCountry(city, countrySlug)) return items;

    const slug = getCleanString(city.slug);
    const title = getCityDisplayName(city);

    if (!slug || !title) return items;
    if (allowedCitySlugs && !allowedCitySlugs.has(slug)) return items;

    items.push({
      title,
      href: `${countryRoute}/${slug}/videos`,
      image:
        getAssetUrl(city.image) ||
        getAssetUrl(city.explore_more_property?.explore_more_property_image) ||
        CITY_CARD_FALLBACK_IMAGE,
      imageAlt:
        getCleanString(city.img_alt) ||
        getCleanString(
          city.explore_more_property?.explore_more_property_img_alt,
        ) || title,
      description:
        getPlainText(
          city.explore_more_property?.explore_more_property_description,
        ) || getPlainText(city.details),
    });

    return items;
  }, []);
}

async function fetchVideoCityCards(
  countrySlug: string,
  countryRoute: string,
  locale?: ApiLocale,
) {
  try {
    const response = await CachedFetch<ICountryCitiesResponse>(
      "cities?per_page=500",
      0,
      locale,
    );
    const candidateCities = (response.data || []).filter((city) => {
      const slug = getCleanString(city.slug);
      return slug && isCityForCountry(city, countrySlug);
    });
    const cityVideoCounts = await Promise.all(
      candidateCities.map(async (city) => {
        const slug = getCleanString(city.slug);
        if (!slug) return null;

        try {
          const videosResponse = await CachedFetch<IVideoResponse>(
            buildVideosEndpoint({
              perPage: 1,
              countrySlug,
              citySlug: slug,
            }),
            0,
            locale,
          );

          return {
            slug,
            total: Number(videosResponse.meta?.total) || 0,
          };
        } catch (error) {
          console.error(`Error checking video city count for ${slug}:`, error);
          return {
            slug,
            total: 0,
          };
        }
      }),
    );
    const citySlugs = new Set(
      cityVideoCounts
        .filter((item): item is { slug: string; total: number } =>
          Boolean(item),
        )
        .filter((item) => item.total > 0)
        .map((item) => item.slug),
    );

    if (!citySlugs.size) return [];

    return mapVideoCities(response, countrySlug, countryRoute, citySlugs);
  } catch (error) {
    console.error("Error fetching video city cards:", error);
    return [];
  }
}

export async function fetchVideoPreviewItems({
  countrySlug,
  citySlug,
  perPage = 4,
  locale,
}: {
  countrySlug: string;
  citySlug?: string;
  perPage?: number;
  locale?: ApiLocale;
}) {
  return fetchVideos({ perPage, countrySlug, citySlug, locale });
}

export async function fetchCountryVideosPageData(
  countrySlug: string,
  options: { searchQuery?: string; page?: number; locale?: ApiLocale } = {},
): Promise<CountryVideosPageData | null> {
  const country = await resolveCountryPage(countrySlug, options.locale);

  if (!country) return null;

  const route = `${country.route}/videos`;
  const [
    videoResult,
    categories,
    cities,
    commonContent,
    services,
    propertiesResult,
  ] = await Promise.all([
    fetchVideosWithPagination({
      perPage: 8,
      page: options.page,
      countrySlug: country.slug,
      searchQuery: options.searchQuery,
      locale: options.locale,
    }),
    fetchVideoCategories({ countrySlug: country.slug, locale: options.locale }),
    fetchVideoCityCards(country.slug, country.route, options.locale),
    fetchCommonListingContent({
      countrySlug: country.slug,
      hub: "videos",
      locale: options.locale,
    }),
    fetchServicePreviewItems({
      countrySlug: country.slug,
      baseRoute: country.route,
      locale: options.locale,
    }),
    fetchRelatedProperties({
      countrySlug: country.slug,
      perPage: 3,
      locale: options.locale,
      projectUnique: true,
    }),
  ]);

  const locale = options.locale;
  const page: CountryVideosPageData = {
    countrySlug: country.slug,
    searchQuery: options.searchQuery,
    countryName: country.countryName,
    shortCountryName: country.shortName,
    route,
    locale,
    hero: {
      title: country.shortName,
      description: "",
      image: country.hero.image,
      imageAlt: country.shortName,
    },
    seo: {
      title: `${country.shortName} | APIL Properties`,
      description: "",
      keywords: country.shortName,
    },
    breadcrumbs: [
      { label: locale === "ar" ? "الرئيسية" : "Home", href: locale === "ar" ? "/ar" : "/" },
      { label: locale === "ar" ? country.shortName : country.shortName, href: country.route },
      { label: locale === "ar" ? "الفيديوهات" : "Videos", href: route },
    ],
    faqs: [],
    categories,
    videos: videoResult.videos,
    pagination: videoResult.pagination,
    cities,
    services,
    propertiesPreview: propertiesResult.properties.slice(0, 3),
    servicesHref: `${country.route}/services`,
    propertiesHref: getPropertyViewMoreUrl({ countrySlug: country.slug }),
  };

  const appliedPage = normalizeVideoPageDescriptions(
    applyCommonListingContent(page, commonContent),
  );

  if (!appliedPage.apiContentBacked) return null;

  return videoResult.videos.length || categories.length
    ? {
        ...appliedPage,
        apiContentBacked: true,
      }
    : null;
}

export async function fetchCityVideosPageData({
  countrySlug,
  citySlug,
  searchQuery,
  page: currentPage,
  locale,
}: {
  countrySlug: string;
  citySlug: string;
  searchQuery?: string;
  page?: number;
  locale?: ApiLocale;
}): Promise<CountryVideosPageData | null> {
  const country = await resolveCountryPage(countrySlug, locale);
  const city = await resolveCityPage(countrySlug, citySlug, locale);

  if (!country || !city) return null;

  const route = `${city.route}/videos`;
  const [videoResult, categories, commonContent, services, propertiesResult] =
    await Promise.all([
      fetchVideosWithPagination({
        perPage: 8,
        page: currentPage,
        countrySlug: country.slug,
        citySlug: city.slug,
        searchQuery,
        locale,
      }),
      fetchVideoCategories({
        countrySlug: country.slug,
        citySlug: city.slug,
        locale,
      }),
      fetchCommonListingContent({
        countrySlug: country.slug,
        citySlug: city.slug,
        hub: "videos",
        locale,
      }),
      fetchServicePreviewItems({
        countrySlug: country.slug,
        baseRoute: country.route,
        locale,
      }),
      fetchRelatedProperties({
        countrySlug: country.slug,
        citySlug: city.slug,
        perPage: 3,
        locale,
        projectUnique: true,
      }),
    ]);

  const page: CountryVideosPageData = {
    countrySlug: country.slug,
    citySlug: city.slug,
    searchQuery,
    countryName: country.countryName,
    shortCountryName: city.name,
    route,
    locale,
    hero: {
      title: city.name,
      description: "",
      image: city.hero.image,
      imageAlt: city.name,
    },
    seo: {
      title: `${city.name} | APIL Properties`,
      description: "",
      keywords: city.name,
    },
    breadcrumbs: [
      { label: locale === "ar" ? "الرئيسية" : "Home", href: locale === "ar" ? "/ar" : "/" },
      { label: locale === "ar" ? country.shortName : country.shortName, href: country.route },
      { label: locale === "ar" ? city.name : city.name, href: city.route },
      { label: locale === "ar" ? "الفيديوهات" : "Videos", href: route },
    ],
    faqs: [],
    categories,
    videos: videoResult.videos,
    pagination: videoResult.pagination,
    services,
    propertiesPreview: propertiesResult.properties.slice(0, 3),
    servicesHref: `${country.route}/services`,
    propertiesHref: getPropertyViewMoreUrl({
      countrySlug: country.slug,
      citySlug: city.slug,
    }),
  };

  const appliedPage = normalizeVideoPageDescriptions(
    applyCommonListingContent(page, commonContent),
  );

  if (!appliedPage.apiContentBacked) return null;

  return videoResult.videos.length || categories.length
    ? {
        ...appliedPage,
        apiContentBacked: true,
      }
    : null;
}

function buildVideoHubBasePage({
  countrySlug,
  citySlug,
  countryName,
  shortCountryName,
  route,
  heroImage,
  heroImageAlt,
  breadcrumbs,
  categories,
  locale,
}: {
  countrySlug: string;
  citySlug?: string;
  countryName: string;
  shortCountryName: string;
  route: string;
  heroImage: string;
  heroImageAlt: string;
  breadcrumbs: CountryBreadcrumbItem[];
  categories: VideoCategoryPreview[];
  locale?: ApiLocale;
}): CountryVideosPageData {
  return {
    countrySlug,
    citySlug,
    countryName,
    shortCountryName,
    route,
    locale,
    hero: {
      title: shortCountryName,
      description: "",
      image: heroImage,
      imageAlt: heroImageAlt,
    },
    seo: {
      title: `${shortCountryName} | APIL Properties`,
      description: "",
      keywords: shortCountryName,
    },
    breadcrumbs,
    faqs: [],
    categories,
    videos: [],
  };
}

function buildVideoCategoryPageData({
  page,
  category,
  route,
  videos,
  pagination,
  categoryDetail,
}: {
  page: CountryVideosPageData;
  category: VideoCategoryPreview;
  route: string;
  videos: IVideo[];
  pagination?: VideoPagination;
  categoryDetail?: VideoCategoryDetail | null;
}): CountryVideoCategoryPageData {
  const categoryName =
    getCleanString(categoryDetail?.video_category_name) || category.name;
  const resolvedCategory = {
    ...category,
    name: categoryName,
  };
  const fallbackHeroTitle = categoryName;
  const fallbackHeroDescription = "";
  const heroImage =
    getAssetUrl(categoryDetail?.hero?.image) ||
    getAssetUrl(categoryDetail?.image);
  const heroImageAlt =
    getCleanString(categoryDetail?.hero?.img_alt) ||
    getCleanString(categoryDetail?.image_alt);
  const seoData = categoryDetail?.seo_data;
  const categoryFaqs = mapVideoCategoryFaqs(categoryDetail?.faqs);
  const categoryContentBlocks = buildVideoCategoryContentBlock(categoryDetail);
  const heroDescription = safeSchemaFirstSentence(
    getPlainText(categoryDetail?.hero?.description) ||
      getPlainText(categoryDetail?.content?.description) ||
      getPlainText(categoryDetail?.description),
    page.hero.description,
  );
  const seoDescription = safeSchemaFirstSentence(
    getCleanString(seoData?.meta_description),
    heroDescription,
  );

  return {
    ...page,
    ...resolveChartSectionApiData(categoryDetail),
    route,
    category: resolvedCategory,
    hero: {
      ...page.hero,
      title:
        getCleanString(categoryDetail?.hero?.title) ||
        getCleanString(categoryDetail?.content?.title) ||
        fallbackHeroTitle,
      description: heroDescription || fallbackHeroDescription,
      ...(heroImage ? { image: heroImage } : {}),
      imageAlt: heroImageAlt || page.hero.imageAlt,
    },
    seo: {
      title:
        getCleanString(seoData?.meta_title) ||
        `${categoryName} | APIL Properties`,
      description: seoDescription,
      keywords:
        getCleanString(seoData?.meta_keyword) || categoryName,
    },
    faqs: categoryFaqs,
    contentBlocks: categoryContentBlocks.length
      ? categoryContentBlocks
      : page.contentBlocks,
    seoContentHtml: categoryContentBlocks.length
      ? undefined
      : page.seoContentHtml,
    breadcrumbs: [
      ...page.breadcrumbs,
      { label: categoryName, href: route },
    ],
    videos,
    pagination,
  };
}

export async function fetchCountryVideoCategoryPageData({
  countrySlug,
  categorySlug,
  page: currentPage,
  locale,
}: {
  countrySlug: string;
  categorySlug: string;
  page?: number;
  locale?: ApiLocale;
}): Promise<CountryVideoCategoryPageData | null> {
  const country = await resolveCountryPage(countrySlug, locale);

  if (!country) return null;

  const parentRoute = `${country.route}/videos`;
  const [categories, initialVideoResult, initialCategoryDetail] = await Promise.all(
    [
      fetchVideoCategories({ countrySlug: country.slug, locale }),
      fetchVideosWithPagination({
        perPage: 12,
        page: currentPage,
        countrySlug: country.slug,
        categorySlug,
        locale,
      }),
      fetchVideoCategoryDetail({
        categorySlug,
        countrySlug: country.slug,
        locale,
      }),
    ],
  );
  const category =
    findVideoCategoryByRouteSlug(categories, categorySlug) ||
    buildVideoCategoryPreviewFromDetail(initialCategoryDetail, categorySlug);

  if (!category) return null;

  const categoryDetail = await fetchFallbackVideoCategoryDetail({
    category,
    currentDetail: initialCategoryDetail,
    countrySlug: country.slug,
    locale,
  });
  const videoResult =
    category.slug !== categorySlug && !initialVideoResult.videos.length
      ? await fetchVideosWithPagination({
          perPage: 12,
          page: currentPage,
          countrySlug: country.slug,
          categorySlug: category.slug,
          locale,
        })
      : initialVideoResult;
  const route = `${parentRoute}/${category.slug}`;
  const page = buildVideoHubBasePage({
    countrySlug: country.slug,
    countryName: country.countryName,
    shortCountryName: country.shortName,
    route: parentRoute,
    heroImage: country.hero.image,
    heroImageAlt: `${country.shortName} real estate videos`,
    breadcrumbs: [
      { label: locale === "ar" ? "الرئيسية" : "Home", href: locale === "ar" ? "/ar" : "/" },
      { label: locale === "ar" ? country.shortName : country.shortName, href: country.route },
      { label: locale === "ar" ? "الفيديوهات" : "Videos", href: parentRoute },
    ],
    categories,
    locale,
  });
  const [services, propertiesResult] = await Promise.all([
    fetchServicePreviewItems({
      countrySlug: country.slug,
      baseRoute: country.route,
      locale,
    }),
    fetchRelatedProperties({
      countrySlug: country.slug,
      perPage: 3,
      locale,
      projectUnique: true,
    }),
  ]);

  return {
    ...buildVideoCategoryPageData({
      page,
      route,
      category,
      videos: videoResult.videos,
      pagination: videoResult.pagination,
      categoryDetail,
    }),
    services,
    propertiesPreview: propertiesResult.properties.slice(0, 3),
    servicesHref: `${country.route}/services`,
    propertiesHref: getPropertyViewMoreUrl({ countrySlug: country.slug }),
  };
}

export async function fetchCityVideoCategoryPageData({
  countrySlug,
  citySlug,
  categorySlug,
  page: currentPage,
  locale,
}: {
  countrySlug: string;
  citySlug: string;
  categorySlug: string;
  page?: number;
  locale?: ApiLocale;
}): Promise<CountryVideoCategoryPageData | null> {
  const country = await resolveCountryPage(countrySlug, locale);
  const city = await resolveCityPage(countrySlug, citySlug, locale);

  if (!country || !city) return null;

  const parentRoute = `${city.route}/videos`;
  const [categories, initialVideoResult, initialCategoryDetail] = await Promise.all(
    [
      fetchVideoCategories({
        countrySlug: country.slug,
        citySlug: city.slug,
        locale,
      }),
      fetchVideosWithPagination({
        perPage: 12,
        page: currentPage,
        countrySlug: country.slug,
        citySlug: city.slug,
        categorySlug,
        locale,
      }),
      fetchVideoCategoryDetail({
        categorySlug,
        countrySlug: country.slug,
        citySlug: city.slug,
        locale,
      }),
    ],
  );
  const category =
    findVideoCategoryByRouteSlug(categories, categorySlug) ||
    buildVideoCategoryPreviewFromDetail(initialCategoryDetail, categorySlug);

  if (!category) return null;

  const categoryDetail = await fetchFallbackVideoCategoryDetail({
    category,
    currentDetail: initialCategoryDetail,
    countrySlug: country.slug,
    citySlug: city.slug,
    locale,
  });
  const videoResult =
    category.slug !== categorySlug && !initialVideoResult.videos.length
      ? await fetchVideosWithPagination({
          perPage: 12,
          page: currentPage,
          countrySlug: country.slug,
          citySlug: city.slug,
          categorySlug: category.slug,
          locale,
        })
      : initialVideoResult;
  const route = `${parentRoute}/${category.slug}`;
  const page = buildVideoHubBasePage({
    countrySlug: country.slug,
    citySlug: city.slug,
    countryName: country.countryName,
    shortCountryName: city.name,
    route: parentRoute,
    heroImage: city.hero.image,
    heroImageAlt: `${city.name} real estate videos`,
    breadcrumbs: [
      { label: locale === "ar" ? "الرئيسية" : "Home", href: locale === "ar" ? "/ar" : "/" },
      { label: locale === "ar" ? country.shortName : country.shortName, href: country.route },
      { label: locale === "ar" ? city.name : city.name, href: city.route },
      { label: locale === "ar" ? "الفيديوهات" : "Videos", href: parentRoute },
    ],
    categories,
    locale,
  });
  const [services, propertiesResult] = await Promise.all([
    fetchServicePreviewItems({
      countrySlug: country.slug,
      baseRoute: country.route,
      locale,
    }),
    fetchRelatedProperties({
      countrySlug: country.slug,
      citySlug: city.slug,
      perPage: 3,
      locale,
      projectUnique: true,
    }),
  ]);

  return {
    ...buildVideoCategoryPageData({
      page,
      route,
      category,
      videos: videoResult.videos,
      pagination: videoResult.pagination,
      categoryDetail,
    }),
    services,
    propertiesPreview: propertiesResult.properties.slice(0, 3),
    servicesHref: `${country.route}/services`,
    propertiesHref: getPropertyViewMoreUrl({
      countrySlug: country.slug,
      citySlug: city.slug,
    }),
  };
}

async function fetchVideoBySlug(videoSlug: string, locale?: ApiLocale) {
  try {
    const response = await CachedFetch<{ data: IVideo }>(
      `videos/${videoSlug}`,
      0,
      locale,
    );
    return response.data || null;
  } catch (error) {
    console.error("Error fetching video detail:", error);
    return null;
  }
}

function videoHasCategory(video: IVideo, categorySlug: string) {
  const candidates = getVideoCategoryRouteCandidates(categorySlug);

  return (
    videoCategoryMatchesRoute({
      slug: video.video_category?.slug,
      name: video.video_category?.video_category_name,
      candidates,
    }) ||
    videoCategoryMatchesRoute({
      slug: video.category?.slug,
      name: video.category?.name,
      candidates,
    })
  );
}

function videoBelongsToScope({
  video,
  countrySlug,
  citySlug,
  categorySlug,
}: {
  video: IVideo;
  countrySlug: string;
  citySlug?: string;
  categorySlug: string;
}) {
  if (video.country?.slug && video.country.slug !== countrySlug) return false;
  if (citySlug && video.city?.slug !== citySlug) return false;
  return videoHasCategory(video, categorySlug);
}

export async function fetchCountrySingleVideoPageData({
  countrySlug,
  categorySlug,
  videoSlug,
  locale,
}: {
  countrySlug: string;
  categorySlug: string;
  videoSlug: string;
  locale?: ApiLocale;
}): Promise<CountrySingleVideoPageData | null> {
  const categoryPage = await fetchCountryVideoCategoryPageData({
    countrySlug,
    categorySlug,
    locale,
  });

  if (!categoryPage) return null;

  const video = await fetchVideoBySlug(videoSlug, locale);

  if (
    !video ||
    !videoBelongsToScope({
      video,
      countrySlug: categoryPage.countrySlug,
      categorySlug: categoryPage.category.slug,
    })
  ) {
    return null;
  }

  const route = `${categoryPage.route}/${video.slug}`;
  const relatedVideos = (
    await fetchVideos({
      perPage: 4,
      countrySlug: categoryPage.countrySlug,
      citySlug: categoryPage.citySlug,
      categorySlug: categoryPage.category.slug,
      locale,
    })
  ).filter((item) => item.slug !== video.slug);

  return {
    ...categoryPage,
    ...resolveChartSectionApiData(video),
    route,
    video,
    relatedVideos,
    hero: {
      ...categoryPage.hero,
      title: video.title,
      description: safeSchemaFirstSentence(video.description),
      image: categoryPage.hero.image,
      imageAlt: video.thumbnail_alt || video.title,
    },
    seo: {
      title: video.seo_data?.meta_title || `${video.title} | APIL Properties`,
      description: safeSchemaFirstSentence(
        video.seo_data?.meta_description,
        video.description,
      ),
      keywords:
        video.seo_data?.meta_keyword || video.title,
    },
    breadcrumbs: [
      ...categoryPage.breadcrumbs,
      { label: video.title, href: route },
    ],
  };
}

export async function fetchCitySingleVideoPageData({
  countrySlug,
  citySlug,
  categorySlug,
  videoSlug,
  locale,
}: {
  countrySlug: string;
  citySlug: string;
  categorySlug: string;
  videoSlug: string;
  locale?: ApiLocale;
}): Promise<CountrySingleVideoPageData | null> {
  const categoryPage = await fetchCityVideoCategoryPageData({
    countrySlug,
    citySlug,
    categorySlug,
    locale,
  });

  if (!categoryPage) return null;

  const video = await fetchVideoBySlug(videoSlug, locale);

  if (
    !video ||
    !videoBelongsToScope({
      video,
      countrySlug: categoryPage.countrySlug,
      citySlug: categoryPage.citySlug,
      categorySlug: categoryPage.category.slug,
    })
  ) {
    return null;
  }

  const route = `${categoryPage.route}/${video.slug}`;
  const relatedVideos = (
    await fetchVideos({
      perPage: 4,
      countrySlug: categoryPage.countrySlug,
      citySlug: categoryPage.citySlug,
      categorySlug: categoryPage.category.slug,
      locale,
    })
  ).filter((item) => item.slug !== video.slug);

  return {
    ...categoryPage,
    ...resolveChartSectionApiData(video),
    route,
    video,
    relatedVideos,
    hero: {
      ...categoryPage.hero,
      title: video.title,
      description: safeSchemaFirstSentence(video.description),
      image: categoryPage.hero.image,
      imageAlt: video.thumbnail_alt || video.title,
    },
    seo: {
      title: video.seo_data?.meta_title || `${video.title} | APIL Properties`,
      description: safeSchemaFirstSentence(
        video.seo_data?.meta_description,
        video.description,
      ),
      keywords:
        video.seo_data?.meta_keyword || video.title,
    },
    breadcrumbs: [
      ...categoryPage.breadcrumbs,
      { label: video.title, href: route },
    ],
  };
}
