import type { Metadata } from "next";
import type { CountryFAQItem, CountryPropertyType } from "@/data/countries";
import type {
  ChartMasterApiItem,
  ChartSectionApiData,
  ChartSectionApiPayload,
} from "@/components/charts/types";
import { normalizeChartSectionApiData } from "@/components/charts/chartSectionData";
import { resolveApiCategorySlug } from "@/utils/categorySlugResolver";
import { CachedFetch, type ApiLocale } from "@/utils/fetch";
import {
  appendPropertyPaginationReference,
  type PropertyPaginationSeoState,
} from "@/utils/propertyPaginationSeo";

export type CommonListingTransactionType = "sale" | "resale" | "offplan";
export type CommonListingLocationLevel = "country" | "city" | "community";

export interface CommonListingPageContext {
  locale?: ApiLocale;
  countrySlug?: string;
  citySlug?: string;
  communitySlug?: string;
  serviceSlug?: string;
  developerSlug?: string;
  developerId?: number;
  transactionType?: CommonListingTransactionType;
  categorySlug?: string;
  bedroomSlug?: string;
  statusId?: number;
  categoryList?: boolean;
  bedroomList?: boolean;
  hub?: string;
}

interface CommonListingApiEntity {
  id?: number;
  name?: string | null;
  slug?: string | null;
}

interface CommonListingApiItem extends ChartSectionApiPayload {
  id?: number;
  country?: CommonListingApiEntity | null;
  city?: CommonListingApiEntity | null;
  propertyType?: CommonListingApiEntity | null;
  status?: CommonListingApiEntity | null;
  category?: CommonListingApiEntity | null;
  bedroom?: CommonListingApiEntity | null;
  communityArea?: CommonListingApiEntity | null;
  service?: CommonListingApiEntity | null;
  developer?: CommonListingApiEntity | null;
  content?: {

    title?: string | null;
    description?: string | null;
    content?: string | null;
  } | null;
  hero?: {
    title?: string | null;
    description?: string | null;
    image?: string | null;
    img_alt?: string | null;
  } | null;
  hub_page?: string | null;
  contents?: {
    content?: string | null;
    image?: string | null;
    img_alt?: string | null;
    chart_master?: ChartMasterApiItem | null;
  }[];
  seo_data?: {
    meta_title?: string | null;
    meta_keyword?: string | null;
    meta_description?: string | null;
    canonical_url?: string | null;
  } | null;
  faqs?: {
    id?: number | string;
    question?: string | null;
    answer?: string | null;
  }[];
  recommended_searches?: boolean | number | string | null;
}

interface CommonListingApiResponse {
  data?: CommonListingApiItem[];
}

interface CommonListingBedroomApiItem {
  id?: number;
  slug?: string | null;
  name?: string | null;
}

interface CommonListingBedroomApiResponse {
  data?: CommonListingBedroomApiItem[];
}

export interface CommonListingBedroomItem {
  id: number | string;
  slug: string;
  name: string;
}

interface CommonListingCategoryApiItem {
  id?: number;
  slug?: string | null;
  name?: string | null;
  image?: string | null;
  image_alt?: string | null;
}

interface CommonListingCategoryApiResponse {
  data?: CommonListingCategoryApiItem[];
}

export interface CommonListingContentBlock {
  content?: string;
  image?: string;
  imageAlt?: string;
  chartMaster?: any;
}

export interface NormalizedCommonListingContent extends ChartSectionApiData {
  apiContentBacked?: boolean;
  heroTitle?: string;
  heroDescription?: string;
  heroImage?: string;
  heroImageAlt?: string;
  seoContentHtml?: string;
  contentBlocks: CommonListingContentBlock[];
  seo: {
    title?: string;
    description?: string;
    keywords?: string;
  };
  canonicalUrl?: string | null;
  faqs: CountryFAQItem[];
  sourceId?: number;
  recommended_searches?: boolean;
}

type PageWithCommonListingFields = ChartSectionApiData & {
  hero: {
    title: string;
    description: string;
    image?: string;
    imageAlt?: string;
  };
  seo: {
    title: string;
    description: string;
    keywords: string;
  };
  breadcrumbs?: Array<{ label: string; href: string }>;
  faqs: CountryFAQItem[];
  seoContentHtml?: string;
  contentBlocks?: CommonListingContentBlock[];
  canonicalUrl?: string | null;
  apiContentBacked?: boolean;
};

type PageWithAppliedCommonListing<TPage extends PageWithCommonListingFields> =
  TPage & {
    seoContentHtml?: string;
    contentBlocks?: CommonListingContentBlock[];
    canonicalUrl?: string | null;
    apiContentBacked?: boolean;
    recommended_searches?: boolean;
    chart_master_data?: ChartSectionApiData["chart_master_data"];
    chart_masters?: ChartMasterApiItem[] | null;
  };

const COMMON_LISTING_ENDPOINT = "common-listing";
const DEFAULT_REVALIDATE_SECONDS = 0;
const OFFPLAN_STATUS_ID = 3;

function getCleanString(value?: unknown) {
  if (typeof value !== "string") return undefined;

  const cleanValue = value.trim();
  return cleanValue ? cleanValue : undefined;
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

function normalizeComparableSlug(value?: string | null) {
  const cleanValue = getCleanString(value);

  if (!cleanValue) return undefined;

  return cleanValue
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getApiCategorySlug(categorySlug?: string) {
  return getCleanString(categorySlug);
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

function mapFaqs(faqs?: CommonListingApiItem["faqs"]) {
  if (!faqs?.length) return [];

  return faqs.reduce<CountryFAQItem[]>((items, faq, index) => {
    const question = getCleanString(faq.question);
    const answer = getCleanString(faq.answer);

    if (!question || !answer) return items;

    items.push({
      id: faq.id ?? `common-listing-faq-${index}`,
      question,
      answer,
    });

    return items;
  }, []);
}

export function getAssetUrl(path?: string | null) {
  const cleanPath = getCleanString(path);
  if (!cleanPath) return undefined;
  if (cleanPath.startsWith("http://") || cleanPath.startsWith("https://")) return cleanPath;
  if (cleanPath.startsWith("/")) return cleanPath;
  const baseUrl = process.env.NEXT_PUBLIC_IMG_URL?.replace(/\/$/, "");
  return baseUrl ? `${baseUrl}/${cleanPath}` : undefined;
}

function stripHtmlToText(value?: string | null) {
  if (!value) return undefined;
  return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() || undefined;
}

function mapContentBlocks(contents?: CommonListingApiItem["contents"]): CommonListingContentBlock[] {
  if (!contents?.length) return [];
  return contents.reduce<CommonListingContentBlock[]>((items, block) => {
    const content = getCleanString(block.content);
    const chartMaster = (block as any).chart_master || (block as any).chartMaster || null;
    if (!content && !chartMaster) return items;
    items.push({
      ...(content ? { content } : {}),
      image: getAssetUrl(block.image),
      imageAlt: getCleanString(block.img_alt),
      chartMaster,
    });
    return items;
  }, []);
}

export function collectCommonListingCharts(
  item?: ChartSectionApiPayload & {
    contents?: {
      chart_master?:
        | {
            title?: string | null;
            description?: string | null;
            slugs?: ChartMasterApiItem[] | null;
          }
        | ChartMasterApiItem
        | null;
    }[];
  },
) {
  const pageCharts = normalizeChartSectionApiData(item).chart_masters || [];
  const contentCharts = (item?.contents || []).reduce<ChartMasterApiItem[]>(
    (charts, block, sectionIndex) => {
      if (!block.chart_master) return charts;

      if ("slugs" in block.chart_master) {
        const masterGroup = block.chart_master;
        if (Array.isArray(masterGroup.slugs)) {
          masterGroup.slugs.forEach((chart) => {
            if (chart) {
              charts.push({
                ...chart,
                section_index: chart.section_index ?? sectionIndex,
                section_title: chart.section_title ?? (typeof masterGroup.title === "string" ? masterGroup.title : null),
                section_description: chart.section_description ?? (typeof masterGroup.description === "string" ? masterGroup.description : null),
              });
            }
          });
        }
        return charts;
      }

      const chart = block.chart_master as ChartMasterApiItem & { title?: string | null; description?: string | null };
      charts.push({
        ...chart,
        section_index: chart.section_index ?? sectionIndex,
        section_title: chart.section_title ?? (typeof chart.title === "string" ? chart.title : null),
        section_description: chart.section_description ?? (typeof chart.description === "string" ? chart.description : null),
      });
      return charts;
    },
    [],
  );

  return [...pageCharts, ...contentCharts];
}

export function getCommonListingQueryFromPageContext(
  context: CommonListingPageContext,
) {
  const params = new URLSearchParams();

  setParam(params, "filter[country_slug]", context.countrySlug);
  setParam(params, "filter[city_slug]", context.citySlug);
  setParam(params, "filter[community_area_slug]", context.communitySlug);
  setParam(params, "filter[service_slug]", context.serviceSlug);
  setParam(params, "filter[developer_slug]", context.developerSlug);
  setParam(params, "filter[developer_id]", context.developerId);
  setParam(params, "filter[hub]", context.hub);

  if (context.transactionType === "sale") {
    setParam(params, "filter[property_type_slug]", "sale");
  }

  if (context.transactionType === "resale") {
    setParam(params, "filter[property_type_slug]", "resale");
  }

  if (context.transactionType === "offplan") {
    setParam(params, "filter[status_id]", context.statusId || OFFPLAN_STATUS_ID);
  }

  setParam(params, "filter[category_slug]", context.categorySlug?.trim());
  setParam(params, "filter[bedroom_slug]", normalizeComparableSlug(context.bedroomSlug));
  if (context.categoryList) {
    setParam(params, "category_list", "true");
  }
  if (context.bedroomList) {
    setParam(params, "bedroom_list", "true");
  }

  const query = params.toString();
  return query ? `${COMMON_LISTING_ENDPOINT}?${query}` : COMMON_LISTING_ENDPOINT;
}

function getItemScore(item: CommonListingApiItem, context: CommonListingPageContext) {
  let score = 0;
  const categorySlug = context.categorySlug?.trim();
  const itemCategorySlug = item.category?.slug?.trim();

  if (categorySlug) {
    score += itemCategorySlug === categorySlug ? 20 : item.category ? -10 : -5;
  } else {
    score += item.category ? -10 : 10;
  }

  if (context.communitySlug) {
    const communitySlug =
      normalizeComparableSlug(item.communityArea?.slug) ||
      normalizeComparableSlug(item.communityArea?.name);
    score += communitySlug === normalizeComparableSlug(context.communitySlug) ? 8 : 0;
  } else if (!item.communityArea) {
    score += 2;
  }

  if (context.citySlug) {
    const citySlug =
      normalizeComparableSlug(item.city?.slug) ||
      normalizeComparableSlug(item.city?.name);
    score += citySlug === normalizeComparableSlug(context.citySlug) ? 5 : 0;
  } else if (!item.city) {
    score += 2;
  }

  if (context.hub) {
    score += item.hub_page === context.hub ? 25 : -10;
  } else if (!item.hub_page) {
    score += 2;
  }

  if (context.countrySlug) {
    const countrySlug =
      normalizeComparableSlug(item.country?.slug) ||
      normalizeComparableSlug(item.country?.name);
    score += countrySlug === normalizeComparableSlug(context.countrySlug) ? 3 : 0;
  }

  if (context.serviceSlug) {
    const serviceSlug =
      normalizeComparableSlug(item.service?.slug) ||
      normalizeComparableSlug(item.service?.name);
    score += serviceSlug === normalizeComparableSlug(context.serviceSlug) ? 20 : -10;
  } else if (!item.service) {
    score += 2;
  }

  if (context.developerSlug) {
    const developerSlug =
      normalizeComparableSlug(item.developer?.slug) ||
      normalizeComparableSlug(item.developer?.name);
    score += developerSlug === normalizeComparableSlug(context.developerSlug) ? 20 : -10;
  } else if (!item.developer) {
    score += 2;
  }

  if (context.developerId) {
    score += item.developer?.id === context.developerId ? 20 : -10;
  }

  return score;
}

function pickBestCommonListingItem(
  items: CommonListingApiItem[],
  context: CommonListingPageContext,
) {
  return [...items].sort((left, right) => {
    return getItemScore(right, context) - getItemScore(left, context);
  })[0];
}

export function normalizeCommonListingContent(
  response?: CommonListingApiResponse | null,
  context: CommonListingPageContext = {},
): NormalizedCommonListingContent {
  const item = response?.data?.length
    ? pickBestCommonListingItem(response.data, context)
    : undefined;
  const content = item?.content;
  const hero = item?.hero;
  const seoData = item?.seo_data;
  const chartSection = normalizeChartSectionApiData(item);

  return {
    apiContentBacked: Boolean(item?.id),
    heroTitle: getCleanString(hero?.title) || getCleanString(content?.title),
    heroDescription: stripHtmlToText(hero?.description) || getCleanString(content?.description),
    heroImage: getAssetUrl(hero?.image),
    heroImageAlt: getCleanString(hero?.img_alt),
    seoContentHtml: sanitizeHtml(content?.content),
    contentBlocks: mapContentBlocks(item?.contents),
    seo: {
      title: getCleanString(seoData?.meta_title),
      description: getCleanString(seoData?.meta_description),
      keywords: getCleanString(seoData?.meta_keyword),
    },
    canonicalUrl: getCleanString(seoData?.canonical_url) || null,
    faqs: mapFaqs(item?.faqs),
    chart_master_data: chartSection.chart_master_data,
    chart_masters: collectCommonListingCharts(item),
    sourceId: item?.id,
    recommended_searches: Boolean(item?.recommended_searches),
  };
}

export async function fetchCommonListingContent(
  context: CommonListingPageContext,
) {
  const resolvedContext = {
    ...context,
    categorySlug: await resolveApiCategorySlug(
      context.categorySlug,
      context.locale,
    ),
  };

  try {
    const response = await CachedFetch<CommonListingApiResponse>(
      getCommonListingQueryFromPageContext(resolvedContext),
      DEFAULT_REVALIDATE_SECONDS,
      resolvedContext.locale,
    );
    const content = normalizeCommonListingContent(response, resolvedContext);

    return content;
  } catch (error) {
    console.error("Error fetching common listing content:", error);
    return normalizeCommonListingContent(null, resolvedContext);
  }
}

function getTransactionTypeFromHref(href: string): CommonListingTransactionType | null {
  const pathname = href.split("?")[0]?.replace(/\/$/, "") || "";
  const lastSegment = pathname.split("/").pop();

  if (
    lastSegment === "sale" ||
    lastSegment === "resale" ||
    lastSegment === "offplan"
  ) {
    return lastSegment;
  }

  return null;
}

export async function fetchCommonListingAvailability(
  context: CommonListingPageContext,
  revalidateSeconds = DEFAULT_REVALIDATE_SECONDS,
) {
  const resolvedContext = {
    ...context,
    categorySlug: await resolveApiCategorySlug(
      context.categorySlug,
      context.locale,
    ),
  };

  try {
    const response = await CachedFetch<CommonListingApiResponse>(
      getCommonListingQueryFromPageContext(resolvedContext),
      revalidateSeconds,
      resolvedContext.locale,
    );

    return Boolean(response?.data?.length);
  } catch (error) {
    console.error("Error checking common listing availability:", error);
    return false;
  }
}

export async function filterTransactionIntentsByCommonListing<
  TIntent extends { href: string },
>(
  intents: TIntent[],
  context: Omit<CommonListingPageContext, "transactionType">,
) {
  const transactionEntries = intents
    .map((intent) => ({
      intent,
      transactionType: getTransactionTypeFromHref(intent.href),
    }))
    .filter(
      (
        entry,
      ): entry is { intent: TIntent; transactionType: CommonListingTransactionType } =>
        Boolean(entry.transactionType),
    );

  if (!transactionEntries.length) {
    return intents;
  }

  const availabilityEntries = await Promise.all(
    transactionEntries.map(async ({ transactionType }) => [
      transactionType,
      await fetchCommonListingAvailability({
        ...context,
        transactionType,
      }),
    ] as const),
  );
  const availabilityByTransaction = new Map(availabilityEntries);

  return intents.filter((intent) => {
    const transactionType = getTransactionTypeFromHref(intent.href);

    if (!transactionType) {
      return true;
    }

    return availabilityByTransaction.get(transactionType) === true;
  });
}

function buildPropertyTypeHref(parentRoute: string, categorySlug: string) {
  return `${parentRoute.replace(/\/$/, "")}/${categorySlug}`;
}

function mapCommonListingCategories(
  response: CommonListingCategoryApiResponse | null,
  parentRoute: string,
): CountryPropertyType[] {
  if (!response?.data?.length) return [];

  return response.data.reduce<CountryPropertyType[]>((items, item) => {
    const apiSlug = getCleanString(item.slug);
    const title = getCleanString(item.name);

    if (!apiSlug || !title) return items;

    const image = getAssetUrl(item.image);

    items.push({
      title,
      href: buildPropertyTypeHref(parentRoute, apiSlug),
      ...(image ? { image } : {}),
      ...(getCleanString(item.image_alt) ? { imageAlt: getCleanString(item.image_alt) } : {}),
    });

    return items;
  }, []);
}

export async function fetchCommonListingPropertyTypes({
  context,
  parentRoute,
}: {
  context: CommonListingPageContext;
  parentRoute: string;
}) {
  try {
    const response = await CachedFetch<CommonListingCategoryApiResponse>(
      getCommonListingQueryFromPageContext({
        ...context,
        categoryList: true,
        categorySlug: undefined,
      }),
      DEFAULT_REVALIDATE_SECONDS,
      context.locale,
    );
    const items = mapCommonListingCategories(response, parentRoute);

    return items;
  } catch (error) {
    console.error("Error fetching common listing property types:", error);
    return [];
  }
}

export async function fetchCommonListingBedrooms({
  context,
}: {
  context: CommonListingPageContext;
}) {
  const resolvedContext = {
    ...context,
    categorySlug: await resolveApiCategorySlug(
      context.categorySlug,
      context.locale,
    ),
  };

  try {
    const response = await CachedFetch<CommonListingBedroomApiResponse>(
      getCommonListingQueryFromPageContext({
        ...resolvedContext,
        bedroomList: true,
        bedroomSlug: undefined,
      }),
      DEFAULT_REVALIDATE_SECONDS,
      resolvedContext.locale,
    );

    if (!response.data?.length) {
      return [];
    }

    return response.data.reduce<CommonListingBedroomItem[]>(
      (items, bedroom, index) => {
        const name = getCleanString(bedroom.name);
        const slug = normalizeComparableSlug(bedroom.slug);

        if (!name || !slug) return items;

        items.push({
          id: bedroom.id ?? `${slug}-${index}`,
          name,
          slug,
        });
        return items;
      },
      [],
    );
  } catch (error) {
    console.error("Error fetching common listing bedrooms:", error);
    return [];
  }
}

export async function fetchAndApplyCommonListingContent<
  TPage extends PageWithCommonListingFields,
>(
  page: TPage,
  context: CommonListingPageContext,
): Promise<PageWithAppliedCommonListing<TPage>> {
  const content = await fetchCommonListingContent(context);
  return applyCommonListingContent(page, content);
}

export function applyCommonListingContent<TPage extends PageWithCommonListingFields>(
  page: TPage,
  content?: NormalizedCommonListingContent | null,
): PageWithAppliedCommonListing<TPage> {
  if (!content) return page as PageWithAppliedCommonListing<TPage>;

  const hasApiContent = Boolean(content.apiContentBacked || content.sourceId);

  return {
    ...page,
    hero: {
      ...page.hero,
      title: content.heroTitle || page.hero.title,
      description: content.heroDescription || page.hero.description,
      ...(content.heroImage ? { image: content.heroImage } : {}),
      ...(content.heroImageAlt ? { imageAlt: content.heroImageAlt } : {}),
    },
    seo: {
      ...page.seo,
      title: content.seo.title || page.seo.title,
      description: content.seo.description || page.seo.description,
      keywords: content.seo.keywords || page.seo.keywords,
    },
    ...(content.heroTitle && page.breadcrumbs?.length
      ? {
          breadcrumbs: [
            ...page.breadcrumbs.slice(0, -1),
            {
              ...page.breadcrumbs[page.breadcrumbs.length - 1],
              label: content.heroTitle,
            },
          ],
        }
      : {}),
    ...(hasApiContent && "seoBlocks" in page ? { seoBlocks: [] } : {}),
    ...(content.heroTitle && "heading" in page
      ? { heading: content.heroTitle }
      : {}),
    ...(content.heroDescription && "description" in page
      ? { description: content.heroDescription }
      : {}),
    faqs: hasApiContent ? content.faqs : [],
    seoContentHtml: hasApiContent ? content.seoContentHtml : undefined,
    contentBlocks: hasApiContent ? content.contentBlocks : [],
    canonicalUrl: content.canonicalUrl || null,
    chart_master_data: hasApiContent
      ? content.chart_master_data || null
      : null,
    chart_masters: hasApiContent
      ? content.chart_masters || []
      : [],
    apiContentBacked: hasApiContent,
    recommended_searches: hasApiContent ? content.recommended_searches : false,
  } as PageWithAppliedCommonListing<TPage>;
}

export function getSeoMetadataFromCommonListing({
  page,
  baseUrl,
  route,
  paginationSeo,
}: {
  page: {
    route: string;
    seo: {
      title: string;
      description: string;
      keywords: string;
    };
    canonicalUrl?: string | null;
    hero?: {
      image?: string;
      imageAlt?: string;
    };
  };
  baseUrl?: string;
  route?: string;
  paginationSeo?: PropertyPaginationSeoState;
}): Metadata {
  const targetRoute = paginationSeo?.canonicalRoute || route || page.route;
  const canonicalUrl = buildCanonicalUrl(targetRoute, baseUrl);
  const isArabicRoute = targetRoute === "/ar" || targetRoute.startsWith("/ar/");
  const locale = isArabicRoute ? "ar" : "en";
  const title = paginationSeo
    ? appendPropertyPaginationReference(
        page.seo.title,
        paginationSeo.page,
        locale,
      )
    : page.seo.title;
  const description = paginationSeo
    ? appendPropertyPaginationReference(
        page.seo.description,
        paginationSeo.page,
        locale,
      )
    : page.seo.description;
  const languageAlternates = buildLanguageAlternates(targetRoute);

  return {
    title,
    description,
    keywords: page.seo.keywords,
    ...(paginationSeo?.shouldNoIndex
      ? { robots: { index: false, follow: true } }
      : {}),
    alternates: {
      canonical: canonicalUrl,
      languages: languageAlternates,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      images: page.hero?.image
        ? [
            {
              url: page.hero.image,
              alt: page.hero.imageAlt || page.seo.title,
            },
          ]
        : undefined,
    },
  };
}

export function buildCanonicalUrl(
  route: string,
  baseUrl?: string,
) {
  if (route.startsWith("http://") || route.startsWith("https://")) {
    return route;
  }

  const isArabicRoute = route === "/ar" || route.startsWith("/ar/");
  const resolvedBaseUrl =
    baseUrl ||
    (isArabicRoute
      ? process.env.NEXT_PUBLIC_AR_BASE_URL
      : process.env.NEXT_PUBLIC_DOMAIN_BASE_URL) ||
    "";
  const normalizedBaseUrl = resolvedBaseUrl.replace(/\/$/, "");
  const normalizedRoute = route.startsWith("/") ? route : `/${route}`;
  const routeWithoutDuplicateLocale =
    normalizedBaseUrl.endsWith("/ar") && normalizedRoute.startsWith("/ar/")
      ? normalizedRoute.replace(/^\/ar/, "")
      : normalizedRoute === "/ar" && normalizedBaseUrl.endsWith("/ar")
        ? ""
        : normalizedRoute;

  const fullUrl = `${normalizedBaseUrl}${routeWithoutDuplicateLocale}`;
  const [withoutHash, hash = ""] = fullUrl.split("#");
  const [withoutQuery, query = ""] = withoutHash.split("?");
  const hasProtocol = /^[a-z][a-z\d+\-.]*:\/\//i.test(withoutQuery);

  if (hasProtocol) {
    try {
      const parsedUrl = new URL(withoutQuery);
      if (parsedUrl.pathname !== "/" && parsedUrl.pathname !== "/ar" && parsedUrl.pathname.endsWith("/")) {
        parsedUrl.pathname = parsedUrl.pathname.replace(/\/+$/, "");
      }
      return `${parsedUrl.toString()}${query ? `?${query}` : ""}${hash ? `#${hash}` : ""}`;
    } catch {
      // Fallback
    }
  }

  const cleanPath =
    withoutQuery !== "/" && withoutQuery !== "/ar" && withoutQuery.endsWith("/")
      ? withoutQuery.replace(/\/+$/, "")
      : withoutQuery;
  return `${cleanPath}${query ? `?${query}` : ""}${hash ? `#${hash}` : ""}`;
}

/**
 * Build reciprocal English/Arabic hreflang URLs for any localized route.
 * English is the default locale and Arabic uses the `/ar` prefix.
 */
export function buildLanguageAlternates(route: string) {
  const normalizedRoute = route.startsWith("/") ? route : `/${route}`;
  const englishRoute =
    normalizedRoute.replace(/^\/ar(?=\/|$)/, "") || "/";
  const arabicRoute =
    englishRoute === "/" ? "/ar" : `/ar${englishRoute}`;
  const englishUrl = buildCanonicalUrl(englishRoute);

  return {
    en: englishUrl,
    ar: buildCanonicalUrl(arabicRoute),
    "x-default": englishUrl,
  };
}

export { COMMON_LISTING_ENDPOINT, OFFPLAN_STATUS_ID };
