import type {
  CountryFAQItem,
  CountryImageCard,
  CountryPageData,
} from "@/data/countries";
import { getCountryPage } from "@/data/countries";
import type { ICountryCitiesResponse, ICountryCityItem } from "@/types/city";
import type {
  ICountryPageApiData,
  ICountryPageApiResponse,
} from "@/types/country";
import type {
  CountryServicePreviewItem,
  ICountryServiceListingItem,
  ICountryServiceListingResponse,
} from "@/types/service";
import type {
  ChartMasterApiItem,
  ChartSectionApiPayload,
} from "@/components/charts/types";
import { normalizeChartSectionApiData } from "@/components/charts/chartSectionData";
import {
  collectCommonListingCharts,
  fetchCommonListingAvailability,
  filterTransactionIntentsByCommonListing,
} from "@/utils/commonListingContent";
import { Fetch, type ApiLocale } from "@/utils/fetch";
import { fetchLocalizedLocationLabels } from "@/utils/localizedLocationLabels";

export const COUNTRY_PAGE_REVALIDATE = 3600;
const COUNTRY_PAGE_ENDPOINT = "country";
const COUNTRY_LIST_ENDPOINT = `${COUNTRY_PAGE_ENDPOINT}?per_page=500`;
const CITIES_ENDPOINT = "cities";
const COUNTRY_CITIES_ENDPOINT = "cities?per_page=500";
const COUNTRY_SERVICES_ENDPOINT = "services";
const COMMON_LISTING_ENDPOINT = "common-listing";
const COUNTRY_SERVICES_PREVIEW_LIMIT = 4;
const CITY_CARD_FALLBACK_IMAGE = "/assets/images/CommunityImage.png";
const COUNTRY_HERO_FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1800&q=80";

// ─── Common Listing API Types ────────────────────────────────────────────────

export interface CountryContentBlock {
  content?: string;
  image?: string;
  imageAlt?: string;
  chartMaster?: {
    title?: string;
    description?: string;
    charts: ChartMasterApiItem[];
  };
}

interface CommonListingApiItem extends ChartSectionApiPayload {
  id?: number;
  content?: {
    content?: string | null;
  } | null;
  hero?: {
    title?: string | null;
    description?: string | null;
    image?: string | null;
    img_alt?: string | null;
  } | null;
  contents?: {
    content?: string | null;
    image?: string | null;
    img_alt?: string | null;
    chart_master?: {
      title?: string | null;
      description?: string | null;
      slugs?: ChartMasterApiItem[] | null;
    } | null;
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

export interface ApiBackedCountryPageData extends CountryPageData {
  seoContentHtml?: string;
  contentBlocks?: CountryContentBlock[];
  canonicalUrl?: string | null;
  services: CountryServicePreviewItem[];
  apiContentBacked?: boolean;
}

export interface CountryPageFetchResult {
  country: ApiBackedCountryPageData | null;
  projects: any[];
  endpoints: {
    country: string;
    cities: string;
    services: string;
    projects?: string;
  };
}

function getCleanString(value?: unknown) {
  if (typeof value !== "string") {
    return undefined;
  }

  const cleanValue = value.trim();
  return cleanValue ? cleanValue : undefined;
}

function sanitizeCountryHtml(value?: unknown) {
  const html = getCleanString(value);

  if (!html) return undefined;

  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .trim();
}

function getPlainText(value?: unknown) {
  return getCleanString(value)
    ?.replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function truncateText(value: string, maxLength = 160) {
  if (value.length <= maxLength) return value;

  return `${value.slice(0, maxLength).trim()}...`;
}

function getCountryContentHtml(content: ICountryPageApiData["content"]) {
  if (typeof content === "string") {
    return sanitizeCountryHtml(content);
  }

  if (content && typeof content === "object") {
    return sanitizeCountryHtml(content.content);
  }

  return undefined;
}

function mapApiFaqs(faqs?: ICountryPageApiData["faqs"]) {
  if (!faqs?.length) return [];

  return faqs.reduce<CountryFAQItem[]>((items, faq) => {
    const question = getCleanString(faq.question);
    const answer = getCleanString(faq.answer);

    if (!question || !answer) {
      return items;
    }

    items.push({
      id: faq.id,
      question,
      answer,
    });

    return items;
  }, []);
}

function getAssetUrl(path?: string | null) {
  const cleanPath = getCleanString(path);

  if (!cleanPath) return undefined;

  if (cleanPath.startsWith("http://") || cleanPath.startsWith("https://")) {
    return cleanPath;
  }

  if (cleanPath.startsWith("/")) {
    return cleanPath;
  }

  const baseUrl = process.env.NEXT_PUBLIC_IMG_URL?.replace(/\/$/, "");

  return baseUrl ? `${baseUrl}/${cleanPath}` : undefined;
}

function normalizeSlug(value: string) {
  return value.trim().toLowerCase();
}

function toTitleCaseFromSlug(slug: string) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getDynamicCountryName(
  countrySlug: string,
  apiCountry?: ICountryPageApiData,
) {
  return (
    getCleanString(apiCountry?.country_name) ||
    toTitleCaseFromSlug(normalizeSlug(countrySlug))
  );
}

function buildDynamicCountryPage(
  countrySlug: string,
  apiCountry?: ICountryPageApiData,
  locale?: ApiLocale,
): CountryPageData {
  const slug = normalizeSlug(countrySlug);
  const countryName = getDynamicCountryName(slug, apiCountry);
  const route = `/${slug}`;
  const isArabic = locale === "ar";
  const heroImage =
    getAssetUrl(apiCountry?.image) || COUNTRY_HERO_FALLBACK_IMAGE;
  const imageAlt =
    getCleanString(apiCountry?.image_alt) ||
    (isArabic ? `عقارات ${countryName}` : `${countryName} real estate`);
  const description =
    getPlainText(
      typeof apiCountry?.content === "object"
        ? apiCountry.content?.description
        : apiCountry?.content,
    ) ||
    (isArabic
      ? `استكشف الفرص العقارية في ${countryName}.`
      : `Explore real estate opportunities, property types, cities, projects and market insights across ${countryName}.`);
  const breadcrumbs = [
    { label: isArabic ? "الرئيسية" : "Home", href: "/" },
    { label: countryName, href: route },
  ];

  return {
    slug,
    countryId: apiCountry?.id,
    countryName,
    shortName: countryName,
    route,
    hero: {
      title:
        getCleanString(
          typeof apiCountry?.content === "object"
            ? apiCountry.content?.title
            : undefined,
        ) ||
        (isArabic
          ? `العقارات في ${countryName}`
          : `Real Estate in ${countryName}`),
      description,
      image: heroImage,
      imageAlt,
      tabs: isArabic
        ? ["شراء", "إعادة البيع", "على الخارطة"]
        : ["Buy", "Resale", "Off Plan"],
    },
    seo: {
      title: isArabic
        ? `العقارات في ${countryName} | APIL Properties`
        : `Real Estate in ${countryName} | Properties & Investment Guide`,
      description,
      keywords: isArabic
        ? `عقارات ${countryName}`
        : `real estate in ${countryName}, properties in ${countryName}, ${countryName} property investment`,
    },
    breadcrumbs,
    cities: [],
    intents: [
      {
        title: isArabic
          ? `عقارات للبيع في ${countryName}`
          : `Properties for Sale in ${countryName}`,
        count: isArabic ? "استكشف العقارات المتاحة" : "Explore active listings",
        href: `${route}/sale`,
        ctaLabel: isArabic ? "عرض عقارات البيع" : "View sale listings",
        tone: "green",
      },
      {
        title: isArabic
          ? `عقارات على الخارطة في ${countryName}`
          : `Off-Plan Properties in ${countryName}`,
        count: isArabic ? "تصفح المشاريع الجديدة" : "Browse new projects",
        href: `${route}/offplan`,
        ctaLabel: isArabic ? "عرض العقارات على الخارطة" : "View off-plan",
        tone: "gold",
      },
      {
        title: isArabic
          ? `عقارات إعادة البيع في ${countryName}`
          : `Resale Properties in ${countryName}`,
        count: isArabic ? "قارن العقارات الجاهزة" : "Compare ready homes",
        href: `${route}/resale`,
        ctaLabel: isArabic ? "عرض عقارات إعادة البيع" : "View resale",
        tone: "blue",
      },
    ],
    featuredProjects: [],
    featuredProjectsEndpoint: `projects?filter[country_slug]=${slug}&per_page=4`,
    communities: [],
    seoBlocks: [
      {
        title: isArabic
          ? `العقارات في ${countryName}`
          : `Real Estate in ${countryName}`,
        body: description,
      },
    ],
    internalLinks: [
      {
        label: isArabic ? `مدن ${countryName}` : `Cities in ${countryName}`,
        href: route,
        description: isArabic
          ? `استكشف الخيارات العقارية في مدن ${countryName}.`
          : `Explore city-level real estate options in ${countryName}.`,
      },
      {
        label: isArabic
          ? `الخدمات العقارية في ${countryName}`
          : `Real Estate Services in ${countryName}`,
        href: `${route}/services`,
        description: isArabic
          ? `احصل على دعم عقاري متخصص في ${countryName}.`
          : `Get professional property support across ${countryName}.`,
      },
    ],
    faqs: mapApiFaqs(apiCountry?.faqs),
    cta: {
      title: isArabic
        ? `اعثر على فرص عقارية في ${countryName}`
        : `Find property opportunities in ${countryName}`,
      description: isArabic
        ? `تحدث مع APIL Properties للحصول على إرشادات عقارية في ${countryName}.`
        : `Speak with APIL Properties for guidance on buying, selling and investing in ${countryName}.`,
      primaryLabel: isArabic ? "تحدث إلى خبير" : "Talk to an Expert",
      primaryHref: `${route}/contact`,
      secondaryLabel: isArabic ? "استكشف العقارات" : "Explore Listings",
      secondaryHref: `${route}/sale`,
    },
    offPlan: {
      route: `${route}/offplan`,
      hero: {
        title: isArabic
          ? `عقارات على الخارطة في ${countryName}`
          : `Off-Plan Properties in ${countryName}`,
        description: isArabic
          ? ""
          : `Explore new-launch and upcoming real estate projects in ${countryName}.`,
        image: heroImage,
        imageAlt,
      },
      seo: {
        title: isArabic
          ? `عقارات على الخارطة في ${countryName}`
          : `Off-Plan Properties in ${countryName}`,
        description: isArabic
          ? ""
          : `Browse off-plan real estate projects and investment opportunities in ${countryName}.`,
        keywords: isArabic
          ? `عقارات على الخارطة في ${countryName}`
          : `off-plan properties in ${countryName}, new projects in ${countryName}`,
      },
      breadcrumbs: [
        ...breadcrumbs,
        { label: isArabic ? "على الخارطة" : "Off-Plan", href: `${route}/offplan` },
      ],
      filters: isArabic
        ? ["المشاريع", "المطورون", "خطط الدفع", "المواقع"]
        : ["Projects", "Developers", "Payment Plans", "Locations"],
      projectsHeading: isArabic
        ? `مشاريع مميزة على الخارطة في ${countryName}`
        : `Featured Off-Plan Projects in ${countryName}`,
      projectsFallbackCount: isArabic ? "استكشف المشاريع الجديدة" : "Explore new launches",
      projectsEndpoint: `projects?filter[country_slug]=${slug}&per_page=4`,
      developersHeading: isArabic
        ? `أبرز المطورين في ${countryName}`
        : `Top Developers in ${countryName}`,
      developersEndpoint: "developers?per_page=5",
      seoBlocks: [
        {
          title: isArabic
            ? `سوق العقارات على الخارطة في ${countryName}`
            : `Off-Plan Property Market in ${countryName}`,
          body: isArabic
            ? ""
            : `Compare off-plan projects in ${countryName} by location, developer, handover and payment plan.`,
        },
      ],
      internalLinks: [
        {
          label: isArabic
            ? `عقارات للبيع في ${countryName}`
            : `Properties for Sale in ${countryName}`,
          href: `${route}/sale`,
        },
        {
          label: isArabic
            ? `عقارات إعادة البيع في ${countryName}`
            : `Resale Properties in ${countryName}`,
          href: `${route}/resale`,
        },
      ],
      faqs: [],
      cta: {
        title: isArabic
          ? `استكشف فرص العقارات على الخارطة في ${countryName}`
          : `Explore off-plan opportunities in ${countryName}`,
        description: isArabic
          ? ""
          : `Get help comparing projects, payment plans and investment potential in ${countryName}.`,
        primaryLabel: isArabic ? "تحدث إلى خبير" : "Talk to an Expert",
        primaryHref: `${route}/contact`,
        secondaryLabel: isArabic ? "عرض عقارات البيع" : "View Sale Listings",
        secondaryHref: `${route}/sale`,
      },
    },
    resale: {
      route: `${route}/resale`,
      hero: {
        title: isArabic
          ? `عقارات إعادة البيع في ${countryName}`
          : `Resale Properties in ${countryName}`,
        description: isArabic
          ? ""
          : `Browse ready and resale real estate opportunities in ${countryName}.`,
        image: heroImage,
        imageAlt,
      },
      seo: {
        title: isArabic
          ? `عقارات إعادة البيع في ${countryName}`
          : `Resale Properties in ${countryName}`,
        description: isArabic
          ? ""
          : `Explore ready homes and resale property opportunities in ${countryName}.`,
        keywords: isArabic
          ? `عقارات إعادة البيع في ${countryName}`
          : `resale properties in ${countryName}, ready properties in ${countryName}`,
      },
      breadcrumbs: [
        ...breadcrumbs,
        { label: isArabic ? "إعادة البيع" : "Resale", href: `${route}/resale` },
      ],
      filters: isArabic
        ? ["عقارات جاهزة", "شقق", "فلل", "المواقع"]
        : ["Ready Homes", "Apartments", "Villas", "Locations"],
      propertiesHeading: isArabic
        ? `عقارات إعادة بيع مميزة في ${countryName}`
        : `Featured Resale Properties in ${countryName}`,
      propertiesFallbackCount: isArabic ? "استكشف العقارات الجاهزة" : "Explore ready homes",
      topCommunitiesHeading: isArabic
        ? `أفضل مناطق إعادة البيع في ${countryName}`
        : `Top Areas for Resale in ${countryName}`,
      topCommunities: [],
      seoBlocks: [
        {
          title: isArabic
            ? `سوق عقارات إعادة البيع في ${countryName}`
            : `Resale Property Market in ${countryName}`,
          body: isArabic
            ? ""
            : `Compare ready properties in ${countryName} by location, property type and investment fit.`,
        },
      ],
      internalLinks: [
        {
          label: isArabic
            ? `عقارات للبيع في ${countryName}`
            : `Properties for Sale in ${countryName}`,
          href: `${route}/sale`,
        },
        {
          label: isArabic
            ? `عقارات على الخارطة في ${countryName}`
            : `Off-Plan Properties in ${countryName}`,
          href: `${route}/offplan`,
        },
      ],
      faqs: [],
      cta: {
        title: isArabic
          ? `اعثر على عقارات جاهزة في ${countryName}`
          : `Find ready properties in ${countryName}`,
        description: isArabic
          ? ""
          : `Get expert support for comparing resale options and secure transactions in ${countryName}.`,
        primaryLabel: isArabic ? "تحدث إلى خبير" : "Talk to an Expert",
        primaryHref: `${route}/contact`,
        secondaryLabel: isArabic ? "عرض العقارات على الخارطة" : "View Off-Plan",
        secondaryHref: `${route}/offplan`,
      },
    },
  };
}

function getCityDisplayName(city: ICountryCityItem) {
  return getCleanString(city.name);
}

function isCityForCountry(city: ICountryCityItem, countrySlug: string) {
  const cityCountrySlug = city.country?.slug?.toLowerCase();

  if (cityCountrySlug) {
    return cityCountrySlug === countrySlug;
  }

  return countrySlug === "uae";
}

function mapCountryCities(
  response: ICountryCitiesResponse | null,
  countrySlug: string,
): CountryImageCard[] {
  if (!response?.data?.length) return [];

  return response.data.reduce<CountryImageCard[]>((items, city) => {
    const normalizedCountrySlug = countrySlug.toLowerCase();

    if (!isCityForCountry(city, normalizedCountrySlug)) {
      return items;
    }

    const slug = getCleanString(city.slug);
    const title = getCityDisplayName(city);
    const image =
      getAssetUrl(city.image) ||
      getAssetUrl(city.explore_more_property?.explore_more_property_image) ||
      CITY_CARD_FALLBACK_IMAGE;

    if (!slug || !title) {
      return items;
    }

    items.push({
      title,
      href: `/${normalizedCountrySlug}/${slug}`,
      image,
      imageAlt:
        getCleanString(city.img_alt) ||
        getCleanString(
          city.explore_more_property?.explore_more_property_img_alt,
        ) ||
        title,
      description:
        getPlainText(
          city.explore_more_property?.explore_more_property_description,
        ) || getPlainText(city.details),
    });

    return items;
  }, []);
}

function getSlugFromHref(href: string) {
  return href.split("?")[0]?.split("#")[0]?.split("/").filter(Boolean).pop();
}

async function filterCityCardsByCommonListing(
  cities: CountryImageCard[],
  countrySlug: string,
  locale?: ApiLocale,
) {
  if (!cities.length) return cities;

  const availability = await Promise.all(
    cities.map(async (city) => {
      const citySlug = getSlugFromHref(city.href);

      if (!citySlug) return false;

      return fetchCommonListingAvailability({
        locale,
        countrySlug,
        citySlug,
      });
    }),
  );

  return cities.filter((_, index) => availability[index]);
}

function isServiceForCountry(
  item: ICountryServiceListingItem,
  countrySlug: string,
) {
  if (!item.country?.slug) return true;

  return item.country?.slug?.toLowerCase() === countrySlug;
}

function isServiceForCity(item: ICountryServiceListingItem, citySlug?: string) {
  if (!citySlug) return !item.city?.slug;
  if (!item.city?.slug) return false;

  return item.city.slug.toLowerCase() === citySlug;
}

function buildServicesPreviewUrl({
  countrySlug,
  citySlug,
}: {
  countrySlug: string;
  citySlug?: string;
}) {
  const params = new URLSearchParams();
  params.set("filter[country.slug]", countrySlug);

  if (citySlug) {
    params.set("filter[city.slug]", citySlug);
  }

  params.set("per_page", String(COUNTRY_SERVICES_PREVIEW_LIMIT));

  return `${COUNTRY_SERVICES_ENDPOINT}?${params.toString()}`;
}

function mapCountryServices(
  response: ICountryServiceListingResponse | null,
  countrySlug: string,
  baseRoute: string,
  citySlug?: string,
): CountryServicePreviewItem[] {
  if (!response?.data?.length) return [];

  const normalizedCountrySlug = countrySlug.toLowerCase();
  const normalizedCitySlug = citySlug?.toLowerCase();

  return response.data.reduce<CountryServicePreviewItem[]>((items, item) => {
    if (
      !isServiceForCountry(item, normalizedCountrySlug) ||
      !isServiceForCity(item, normalizedCitySlug)
    ) {
      return items;
    }

    const serviceName =
      getCleanString(item.service?.name) || getCleanString(item.name);
    const serviceSlug =
      getCleanString(item.service?.slug) || getCleanString(item.slug);

    if (!serviceName || !serviceSlug) {
      return items;
    }

    const description =
      getPlainText(item.detail) ||
      getPlainText(item.content?.description) ||
      getPlainText(item.property_banner_detail?.banner_description) ||
      getPlainText(item.seo_data?.meta_description);

    items.push({
      id: item.id,
      title: serviceName,
      slug: serviceSlug,
      href: `${baseRoute}/services/${serviceSlug}`,
      description: description ? truncateText(description) : undefined,
      eyebrow:
        getCleanString(item.content?.title) ||
        getCleanString(item.property_banner_detail?.banner_title),
    });

    return items.slice(0, COUNTRY_SERVICES_PREVIEW_LIMIT);
  }, []);
}

export async function fetchServicePreviewItems({
  countrySlug,
  citySlug,
  baseRoute,
  locale,
}: {
  countrySlug: string;
  citySlug?: string;
  baseRoute: string;
  locale?: ApiLocale;
}) {
  try {
    const endpoint = buildServicesPreviewUrl({ countrySlug, citySlug });
    const response = await Fetch<ICountryServiceListingResponse>(endpoint, {
      showProgress: false,
      locale,
    });
    const services = mapCountryServices(
      response,
      countrySlug,
      baseRoute,
      citySlug,
    );

    return services;
  } catch (error) {
    console.error("Error fetching services preview:", error);
    return [];
  }
}

function findCountryApiData(
  response: ICountryPageApiResponse | null,
  countrySlug: string,
) {
  const normalizedSlug = countrySlug.toLowerCase();
  return response?.data?.find(
    (item) => item.slug?.toLowerCase() === normalizedSlug,
  );
}

async function fetchCountryApiResponse(locale?: ApiLocale) {
  return Fetch<ICountryPageApiResponse>(COUNTRY_LIST_ENDPOINT, {
    showProgress: false,
    locale,
  });
}

function withLocalizedCountryName(
  country: ICountryPageApiData | undefined,
  localizedName?: string,
) {
  return country && localizedName
    ? { ...country, country_name: localizedName }
    : country;
}

export async function fetchCountryPageSlugs(locale?: ApiLocale) {
  try {
    const response = await fetchCountryApiResponse(locale);

    return (response.data || [])
      .map((country) => getCleanString(country.slug))
      .filter((slug): slug is string => Boolean(slug));
  } catch (error) {
    console.error("Error fetching country page slugs:", error);
    return [];
  }
}

export async function resolveCountryPage(
  countrySlug: string,
  locale?: ApiLocale,
) {
  const normalizedSlug = normalizeSlug(countrySlug);
  const staticCountry = locale === "ar" ? undefined : getCountryPage(normalizedSlug);

  if (staticCountry) {
    return staticCountry;
  }

  try {
    const [response, labels] = await Promise.all([
      fetchCountryApiResponse(locale),
      fetchLocalizedLocationLabels({
        countrySlug: normalizedSlug,
        locale,
      }),
    ]);
    const apiCountry = withLocalizedCountryName(
      findCountryApiData(response, normalizedSlug),
      labels.country,
    );

    return apiCountry
      ? buildDynamicCountryPage(normalizedSlug, apiCountry, locale)
      : null;
  } catch (error) {
    console.error("Error resolving country page:", error);
    return null;
  }
}

export function mergeCountryApiData(
  country: CountryPageData,
  apiCountry?: ICountryPageApiData,
): ApiBackedCountryPageData {
  if (!apiCountry) {
    return {
      ...country,
      countryId: undefined,
      cities: [],
      faqs: [],
      services: [],
      seoContentHtml: undefined,
      canonicalUrl: null,
    };
  }

  const countryName = getCleanString(apiCountry.country_name);
  const seoData = apiCountry.seo_data;
  const apiFaqs = mapApiFaqs(apiCountry.faqs);
  const seoContentHtml = getCountryContentHtml(apiCountry.content);

  return {
    ...country,
    countryId: apiCountry.id,
    countryName: countryName || country.countryName,
    shortName: countryName || country.shortName,
    seo: {
      title: getCleanString(seoData?.meta_title) || country.seo.title,
      description:
        getCleanString(seoData?.meta_description) || country.seo.description,
      keywords: getCleanString(seoData?.meta_keyword) || country.seo.keywords,
    },
    faqs: apiFaqs,
    services: [],
    seoContentHtml: seoContentHtml || undefined,
    canonicalUrl: null,
  };
}

// ─── Common Listing Data Mapping ─────────────────────────────────────────────

function buildCommonListingUrl(countrySlug: string) {
  const params = new URLSearchParams();
  params.set("filter[country_slug]", countrySlug);
  return `${COMMON_LISTING_ENDPOINT}?${params.toString()}`;
}

function stripHtml(value?: string | null) {
  if (!value) return undefined;
  return (
    value
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim() || undefined
  );
}

function mapCommonListingFaqs(
  faqs?: CommonListingApiItem["faqs"],
): CountryFAQItem[] {
  if (!faqs?.length) return [];
  return faqs.reduce<CountryFAQItem[]>((items, faq, index) => {
    const question = faq.question?.trim();
    const answer = faq.answer?.trim();
    if (!question || !answer) return items;
    items.push({ id: faq.id ?? `cl-faq-${index}`, question, answer });
    return items;
  }, []);
}

function mapContentBlocks(
  contents?: CommonListingApiItem["contents"],
): CountryContentBlock[] {
  if (!contents?.length) return [];
  return contents.reduce<CountryContentBlock[]>((items, block) => {
    const content = block.content?.trim() || "";
    const image = getAssetUrl(block.image);
    const charts = Array.isArray(block.chart_master?.slugs)
      ? block.chart_master.slugs
      : [];

    if (!content && !image && charts.length === 0) return items;

    items.push({
      content,
      image,
      imageAlt: block.img_alt?.trim() || undefined,
      ...(charts.length
        ? {
            chartMaster: {
              title: getCleanString(block.chart_master?.title),
              description: sanitizeCountryHtml(block.chart_master?.description),
              charts,
            },
          }
        : {}),
    });
    return items;
  }, []);
}

function applyCommonListingData(
  country: ApiBackedCountryPageData,
  response?: CommonListingApiResponse | null,
): ApiBackedCountryPageData {
  const item = response?.data?.[0];
  if (!item) {
    return {
      ...country,
      apiContentBacked: false,
    };
  }

  const hero = item.hero;
  const seo = item.seo_data;
  const contentBlocks = mapContentBlocks(item.contents);
  const faqs = mapCommonListingFaqs(item.faqs);
  const seoContentHtml = sanitizeCountryHtml(item.content?.content);
  const chartSection = normalizeChartSectionApiData(item);

  return {
    ...country,
    hero: {
      ...country.hero,
      ...(hero?.title?.trim() ? { title: hero.title.trim() } : {}),
      ...(stripHtml(hero?.description)
        ? { description: stripHtml(hero?.description)! }
        : {}),
      ...(getAssetUrl(hero?.image) ? { image: getAssetUrl(hero?.image)! } : {}),
      ...(hero?.img_alt?.trim() ? { imageAlt: hero.img_alt.trim() } : {}),
    },
    seo: {
      ...country.seo,
      ...(seo?.meta_title?.trim() ? { title: seo.meta_title.trim() } : {}),
      ...(seo?.meta_description?.trim()
        ? { description: seo.meta_description.trim() }
        : {}),
      ...(seo?.meta_keyword?.trim()
        ? { keywords: seo.meta_keyword.trim() }
        : {}),
    },
    ...(hero?.title?.trim() && country.breadcrumbs.length
      ? {
          breadcrumbs: [
            ...country.breadcrumbs.slice(0, -1),
            {
              ...country.breadcrumbs[country.breadcrumbs.length - 1],
              label: hero.title.trim(),
            },
          ],
        }
      : {}),
    ...(seoContentHtml ? { seoContentHtml } : {}),
    ...(contentBlocks.length ? { contentBlocks } : {}),
    ...(faqs.length ? { faqs } : {}),
    chart_master_data: chartSection.chart_master_data,
    chart_masters: collectCommonListingCharts(item),
    recommended_searches: Boolean(item.recommended_searches),
    apiContentBacked: true,
  };
}

// ─── Public Fetch Functions ──────────────────────────────────────────────────

export async function fetchMergedCountryPage(
  countrySlug: string,
  locale?: ApiLocale,
) {
  const normalizedSlug = normalizeSlug(countrySlug);
  const staticCountry = locale === "ar" ? undefined : getCountryPage(normalizedSlug);

  try {
    const [countryResult, commonListingResult, labelsResult] = await Promise.allSettled([
      fetchCountryApiResponse(locale),
      Fetch<CommonListingApiResponse>(buildCommonListingUrl(normalizedSlug), {
        showProgress: false,
        locale,
      }),
      fetchLocalizedLocationLabels({
        countrySlug: normalizedSlug,
        locale,
      }),
    ]);

    const rawApiCountry =
      countryResult.status === "fulfilled"
        ? findCountryApiData(countryResult.value, normalizedSlug)
        : undefined;
    const apiCountry = withLocalizedCountryName(
      rawApiCountry,
      labelsResult.status === "fulfilled"
        ? labelsResult.value.country
        : undefined,
    );
    const country =
      staticCountry ||
      (apiCountry
        ? buildDynamicCountryPage(normalizedSlug, apiCountry, locale)
        : null);

    if (!country) {
      return null;
    }

    const merged = mergeCountryApiData(country, apiCountry);
    const commonListing =
      commonListingResult.status === "fulfilled"
        ? commonListingResult.value
        : null;

    return applyCommonListingData(merged, commonListing);
  } catch (error) {
    console.error("Error fetching country page API data:", error);
    return staticCountry ? mergeCountryApiData(staticCountry) : null;
  }
}

export async function fetchCountryPageData(
  countrySlug: string,
  locale?: ApiLocale,
): Promise<CountryPageFetchResult> {
  const normalizedSlug = normalizeSlug(countrySlug);
  const staticCountry = locale === "ar" ? undefined : getCountryPage(normalizedSlug);

  let apiResponse: ICountryPageApiResponse | null = null;
  let localizedCountryName: string | undefined;
  let citiesResponse: ICountryCitiesResponse | null = null;
  let servicesResponse: ICountryServiceListingResponse | null = null;
  let projects: any[] = [];

  try {
    const [countryResponse, labels] = await Promise.all([
      fetchCountryApiResponse(locale),
      fetchLocalizedLocationLabels({
        countrySlug: normalizedSlug,
        locale,
      }),
    ]);
    apiResponse = countryResponse;
    localizedCountryName = labels.country;
  } catch (error) {
    console.error("Error fetching country page API data:", error);
  }

  const apiCountry = withLocalizedCountryName(
    findCountryApiData(apiResponse, normalizedSlug),
    localizedCountryName,
  );
  const country =
    staticCountry ||
    (apiCountry
      ? buildDynamicCountryPage(normalizedSlug, apiCountry, locale)
      : null);

  if (!country) {
    return {
      country: null,
      projects: [],
      endpoints: {
        country: COUNTRY_LIST_ENDPOINT,
        cities: CITIES_ENDPOINT,
        services: buildServicesPreviewUrl({ countrySlug: normalizedSlug }),
      },
    };
  }

  const [citiesResult, servicesResult, projectsResponse, commonListingResult] =
    await Promise.allSettled([
      Fetch<ICountryCitiesResponse>(COUNTRY_CITIES_ENDPOINT, {
        showProgress: false,
        locale,
      }),
      Fetch<ICountryServiceListingResponse>(
        buildServicesPreviewUrl({ countrySlug: normalizedSlug }),
        { showProgress: false, locale },
      ),
      Fetch<{ data?: any[] }>(country.featuredProjectsEndpoint, {
        showProgress: false,
        locale,
      }),
      Fetch<CommonListingApiResponse>(buildCommonListingUrl(normalizedSlug), {
        showProgress: false,
        locale,
      }),
    ]);

  if (citiesResult.status === "fulfilled") {
    citiesResponse = citiesResult.value;
  } else {
    console.error("Error fetching country cities:", citiesResult.reason);
  }

  if (servicesResult.status === "fulfilled") {
    servicesResponse = servicesResult.value;
  }

  if (projectsResponse.status === "fulfilled") {
    projects = projectsResponse.value.data || [];
  } else {
    console.error("Error fetching country projects:", projectsResponse.reason);
  }

  const commonListing =
    commonListingResult.status === "fulfilled"
      ? commonListingResult.value
      : null;
  if (commonListingResult.status === "rejected") {
    console.error("Error fetching common listing:", commonListingResult.reason);
  }

  const mergedCountry = applyCommonListingData(
    mergeCountryApiData(country, apiCountry),
    commonListing,
  );
  const cityCards = mapCountryCities(citiesResponse, normalizedSlug);
  const serviceCards = mapCountryServices(
    servicesResponse,
    normalizedSlug,
    country.route,
  );
  const filteredIntents = await filterTransactionIntentsByCommonListing(
    mergedCountry.intents,
    {
      locale,
      countrySlug: normalizedSlug,
    },
  );
  const filteredCityCards = await filterCityCardsByCommonListing(
    cityCards,
    normalizedSlug,
    locale,
  );

  return {
    country: {
      ...mergedCountry,
      intents: filteredIntents,
      cities: filteredCityCards,
      services: serviceCards,
    },
    projects,
    endpoints: {
      country: COUNTRY_LIST_ENDPOINT,
      cities: COUNTRY_CITIES_ENDPOINT,
      services: buildServicesPreviewUrl({ countrySlug: normalizedSlug }),
      projects: country.featuredProjectsEndpoint,
    },
  };
}
