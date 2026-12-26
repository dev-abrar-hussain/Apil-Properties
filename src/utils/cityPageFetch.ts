import type { SalePageData } from "@/data/salePages";
import type { CityPageData } from "@/data/cities";
import { getCityPage } from "@/data/cities";
import type { CountryFAQItem, CountryPageData } from "@/data/countries";
import { CachedFetch, type ApiLocale } from "@/utils/fetch";
import type { IPaginationMeta } from "@/types/common";
import type { ICountryCityItem } from "@/types/city";
import type { IPropertyResponse } from "@/types/property";
import { resolveCountryPage } from "@/utils/countryPageFetch";
import {
  fetchRelatedProjects,
  fetchRelatedProperties,
  PROPERTY_SECTION_PAGE_SIZE,
  type RelatedPageContext,
} from "@/utils/relatedListings";
import { fetchLocalizedLocationLabels } from "@/utils/localizedLocationLabels";
import type { PropertySortApiOptions } from "@/utils/propertySort";

interface ApiCityResponse {
  data?: {
    id?: number;
    name?: string;
    slug?: string;
    country?: {
      id?: number;
      country_name?: string | null;
      name?: string | null;
      slug?: string | null;
    } | null;
    details?: string | null;
    image?: string | null;
    img_alt?: string | null;
    faq?:
      | {
          id?: number | string;
          question?: string | null;
          answer?: string | null;
        }[]
      | null;
    seo_data?: {
      meta_title?: string | null;
      meta_keyword?: string | null;
      meta_description?: string | null;
      canonical_url?: string | null;
    } | null;
  };
}

type ApiCityData = NonNullable<ApiCityResponse["data"]>;

function withLocalizedCityName(
  city: ApiCityData | undefined,
  localizedName?: string,
) {
  return city && localizedName ? { ...city, name: localizedName } : city;
}
interface ApiCitiesResponse {
  data?: ICountryCityItem[];
}
export type ResolvedCityPageData = CityPageData & {
  apiGenerated?: boolean;
};

export async function fetchCityPageStaticParams(locale?: ApiLocale) {
  try {
    const response = await CachedFetch<ApiCitiesResponse>(
      "cities?per_page=500",
      3600,
      locale,
    );

    return (response.data || []).reduce<
      Array<{ country: string; city: string }>
    >((params, city) => {
      const country = getCleanString(city.country?.slug);
      const citySlug = getCleanString(city.slug);

      if (country && citySlug) {
        params.push({ country, city: citySlug });
      }

      return params;
    }, []);
  } catch (error) {
    console.error("Error fetching city page static params:", error);
    return [];
  }
}

interface ProjectsResponse {
  data: any[];
  meta?: IPaginationMeta;
}

function getCleanString(value?: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function stripHtmlToText(value?: string | null) {
  if (!value) return undefined;

  return (
    value
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim() || undefined
  );
}

function truncate(value: string, maxLength = 220) {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength).trim()}...`;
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

const cityIntentImages = {
  sale: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80",
  offPlan:
    "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80",
  resale:
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=80",
};

function buildDynamicCityPage(
  apiCity: ApiCityData,
  country: CountryPageData,
  locale?: ApiLocale,
): ResolvedCityPageData | null {
  const slug = getCleanString(apiCity.slug);

  if (!slug) return null;

  const cityName = getCleanString(apiCity.name) || toTitleCaseFromSlug(slug);
  const isArabic = locale === "ar";
  const route = `${country.route}/${slug}`;
  const detailsText = stripHtmlToText(apiCity.details);
  const heroImage =
    getAssetUrl(apiCity.image) ||
    country.hero.image ||
    "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1800&q=80";
  const heroImageAlt =
    getCleanString(apiCity.img_alt) ||
    (isArabic ? `عقارات ${cityName}` : `${cityName} real estate`);
  const description =
    detailsText ||
    (isArabic
      ? `استكشف الفرص العقارية في ${cityName}.`
      : `Explore real estate opportunities, property types, communities and projects in ${cityName}, ${country.shortName}.`);

  return {
    apiGenerated: true,
    slug,
    countrySlug: country.slug,
    countryName: country.countryName,
    countryShortName: country.shortName,
    name: cityName,
    route,
    hero: {
      title: isArabic
        ? `العقارات في ${cityName}`
        : `Real Estate in ${cityName}`,
      tagline: description,
      image: heroImage,
      imageAlt: heroImageAlt,
    },
    seo: {
      title: isArabic
        ? `العقارات في ${cityName} | APIL Properties`
        : `Real Estate in ${cityName} | Properties, Communities & Projects`,
      description,
      keywords: isArabic
        ? `عقارات ${cityName}`
        : `real estate in ${cityName}, properties in ${cityName}, ${cityName} property investment`,
    },
    breadcrumbs: [
      { label: isArabic ? "الرئيسية" : "Home", href: "/" },
      { label: country.shortName, href: country.route },
      { label: cityName, href: route },
    ],
    intents: [
      {
        title: isArabic
          ? `عقارات للبيع في ${cityName}`
          : `Properties for Sale in ${cityName}`,
        href: `${route}/sale`,
        image: cityIntentImages.sale,
        imageAlt: isArabic
          ? `عقارات للبيع في ${cityName}`
          : `Properties for sale in ${cityName}`,
        ctaLabel: isArabic ? "استكشف الآن" : "Explore Now",
      },
      {
        title: isArabic
          ? `عقارات على الخارطة في ${cityName}`
          : `Off-Plan in ${cityName}`,
        href: `${route}/offplan`,
        image: cityIntentImages.offPlan,
        imageAlt: isArabic
          ? `عقارات على الخارطة في ${cityName}`
          : `Off-plan properties in ${cityName}`,
        ctaLabel: isArabic ? "استكشف الآن" : "Explore Now",
      },
      {
        title: isArabic
          ? `عقارات إعادة البيع في ${cityName}`
          : `Resale in ${cityName}`,
        href: `${route}/resale`,
        image: cityIntentImages.resale,
        imageAlt: isArabic
          ? `عقارات جاهزة في ${cityName}`
          : `Ready homes in ${cityName}`,
        ctaLabel: isArabic ? "استكشف الآن" : "Explore Now",
      },
    ],
    communities: [],
    projectsHeading: isArabic
      ? `مشاريع مميزة في ${cityName}`
      : `Featured Projects in ${cityName}`,
    projectsEndpoint: `projects?filter[country_slug]=${country.slug}&filter[city_slug]=${slug}&per_page=4`,
    seoBlocks: [
      {
        title: isArabic
          ? `استكشف العقارات في ${cityName}`
          : `Explore Real Estate in ${cityName}`,
        body: description,
      },
    ],
    internalLinks: [
      {
        label: isArabic
          ? `عقارات للبيع في ${cityName}`
          : `Properties for Sale in ${cityName}`,
        href: `${route}/sale`,
      },
      {
        label: isArabic
          ? `عقارات على الخارطة في ${cityName}`
          : `Off-Plan Properties in ${cityName}`,
        href: `${route}/offplan`,
      },
      {
        label: isArabic ? `مجتمعات ${cityName}` : `${cityName} Communities`,
        href: `${route}/communities`,
      },
    ],
    faqs: mapCityFaqs(apiCity.faq),
    cta: {
      title: isArabic
        ? `هل تحتاج إلى مساعدة في اختيار عقار في ${cityName}؟`
        : `Need help choosing property in ${cityName}?`,
      description: isArabic
        ? `تحدث مع APIL Properties للحصول على إرشادات عقارية في ${cityName}.`
        : `Speak with APIL Properties for buying, selling and investment guidance in ${cityName}.`,
      primaryLabel: isArabic ? "تحدث إلى مستشار" : "Talk to an Advisor",
      primaryHref: `${country.route}/contact`,
      secondaryLabel: isArabic ? "عرض العقارات" : "View Properties",
      secondaryHref: "/properties",
    },
  };
}

export function isApiGeneratedCityPage(
  city: CityPageData,
): city is ResolvedCityPageData {
  return (city as ResolvedCityPageData).apiGenerated === true;
}

function isExpectedNotFoundError(error: unknown) {
  return (
    error instanceof Error &&
    /Request failed with status 404|status 404/.test(error.message)
  );
}

export async function resolveCityPage(
  countrySlug: string,
  citySlug: string,
  locale?: ApiLocale,
): Promise<ResolvedCityPageData | null> {
  const normalizedCountrySlug = normalizeSlug(countrySlug);
  const normalizedCitySlug = normalizeSlug(citySlug);
  const staticCity =
    locale === "ar"
      ? undefined
      : getCityPage(normalizedCountrySlug, normalizedCitySlug);

  if (staticCity) {
    return staticCity;
  }

  try {
    const [country, cityResponse, labels] = await Promise.all([
      resolveCountryPage(normalizedCountrySlug, locale),
      CachedFetch<ApiCityResponse>(
        `cities/${normalizedCitySlug}`,
        3600,
        locale,
      ),
      fetchLocalizedLocationLabels({
        countrySlug: normalizedCountrySlug,
        citySlug: normalizedCitySlug,
        locale,
      }),
    ]);

    if (!country || !cityResponse.data) {
      return null;
    }

    const cityCountrySlug = cityResponse.data.country?.slug?.toLowerCase();

    if (cityCountrySlug && cityCountrySlug !== normalizedCountrySlug) {
      return null;
    }

    return buildDynamicCityPage(
      withLocalizedCityName(cityResponse.data, labels.city)!,
      country,
      locale,
    );
  } catch (error) {
    if (!isExpectedNotFoundError(error)) {
      console.error("Error resolving city page:", error);
    }
    return null;
  }
}

function mapCityFaqs(faqs?: ApiCityData["faq"]) {
  if (!faqs?.length) return [];

  return faqs.reduce<CountryFAQItem[]>((items, faq, index) => {
    const question = getCleanString(faq.question);
    const answer = getCleanString(faq.answer);

    if (!question || !answer) return items;

    items.push({
      id: faq.id ?? `city-api-faq-${index}`,
      question,
      answer,
    });

    return items;
  }, []);
}

function mergeCityApiData(
  city: CityPageData,
  apiCity?: ApiCityData,
  locale?: ApiLocale,
): CityPageData {
  if (!apiCity) return city;

  const apiTitle = getCleanString(apiCity.name);
  const detailsText = stripHtmlToText(apiCity.details);
  const image = getAssetUrl(apiCity.image);
  const imageAlt = getCleanString(apiCity.img_alt);
  const seo = apiCity.seo_data;
  const faqs = mapCityFaqs(apiCity.faq);
  const displayName = apiTitle || city.name;
  const heroTitle = city.hero.title.includes(city.name)
    ? city.hero.title.replace(city.name, displayName)
    : city.hero.title;

  return {
    ...city,
    name: displayName,
    hero: {
      ...city.hero,
      title: heroTitle,
      tagline: detailsText ? truncate(detailsText) : city.hero.tagline,
      ...(image ? { image } : {}),
      ...(imageAlt ? { imageAlt } : {}),
    },
    seo: {
      ...city.seo,
      title: getCleanString(seo?.meta_title) || city.seo.title,
      description:
        getCleanString(seo?.meta_description) || city.seo.description,
      keywords: getCleanString(seo?.meta_keyword) || city.seo.keywords,
    },
    breadcrumbs: apiTitle
      ? [
          ...city.breadcrumbs.slice(0, -1),
          { label: displayName, href: city.route },
        ]
      : city.breadcrumbs,
    intents: city.intents.map((intent) =>
      locale !== "ar" && intent.href === `${city.route}/sale`
        ? {
            ...intent,
            title: `Properties for Sale in ${displayName}`,
            imageAlt: `Properties for sale in ${displayName}`,
          }
        : intent,
    ),
    faqs,
  };
}

export async function fetchCityApiPageData(
  city: CityPageData,
  locale?: ApiLocale,
) {
  try {
    const [response, labels] = await Promise.all([
      CachedFetch<ApiCityResponse>(`cities/${city.slug}`, 3600, locale),
      fetchLocalizedLocationLabels({
        countrySlug: city.countrySlug,
        citySlug: city.slug,
        locale,
      }),
    ]);

    return mergeCityApiData(
      city,
      withLocalizedCityName(response.data, labels.city),
      locale,
    );
  } catch (error) {
    if (!isExpectedNotFoundError(error)) {
      console.error("Error fetching city page API data:", error);
    }
    return city;
  }
}

export async function getCityId(citySlug?: string, locale?: ApiLocale) {
  if (!citySlug) return undefined;

  try {
    const cityResponse = await CachedFetch<ApiCityResponse>(
      `cities/${citySlug}`,
      3600,
      locale,
    );
    return cityResponse.data?.id;
  } catch (error) {
    if (!isExpectedNotFoundError(error)) {
      console.error("Error fetching city filter:", error);
    }
    return undefined;
  }
}

export async function fetchCityOffPlanPageData({
  countrySlug,
  citySlug,
  propertyPage = 1,
  locale,
  priceOrder,
  orderBy,
}: {
  countrySlug?: string;
  citySlug: string;
  propertyPage?: number;
  locale?: ApiLocale;
} & PropertySortApiOptions) {
  let projects: any[] = [];
  let totalProjects: number | undefined;
  let properties: IPropertyResponse["data"] = [];
  let totalProperties: number | undefined;
  let currentPropertyPage: number | undefined;
  let lastPropertyPage: number | undefined;
  let propertyPerPage: number | undefined;

  try {
    const cityId = await getCityId(citySlug, locale);
    const [projectsRes, propertiesRes] = await Promise.all([
      fetchRelatedProjects({
        countrySlug,
        locale,
        citySlug,
        cityId,
        transactionType: "offplan",
        perPage: 4,
      }),
      fetchRelatedProperties({
        countrySlug,
        locale,
        citySlug,
        cityId,
        transactionType: "offplan",
        perPage: PROPERTY_SECTION_PAGE_SIZE,
        page: propertyPage,
        priceOrder,
        orderBy,
      }),
    ]);

    projects = projectsRes.projects;
    totalProjects = projectsRes.total;
    properties = propertiesRes.properties;
    totalProperties = propertiesRes.total;
    currentPropertyPage = propertiesRes.currentPage;
    lastPropertyPage = propertiesRes.lastPage;
    propertyPerPage = propertiesRes.perPage;
  } catch (error) {
    console.error(
      "Error fetching city off-plan projects and properties:",
      error,
    );
  }

  return {
    projects,
    totalProjects,
    properties,
    totalProperties,
    currentPropertyPage,
    lastPropertyPage,
    propertyPerPage,
  };
}

export async function fetchCityResalePageData(
  citySlug: string,
  countrySlug?: string,
  propertyPage = 1,
  locale?: ApiLocale,
  sort?: PropertySortApiOptions,
) {
  let properties: IPropertyResponse["data"] = [];
  let totalProperties: number | undefined;
  let currentPropertyPage: number | undefined;
  let lastPropertyPage: number | undefined;
  let propertyPerPage: number | undefined;

  try {
    const cityId = await getCityId(citySlug, locale);

    const propertiesRes = await fetchRelatedProperties({
      countrySlug,
      locale,
      citySlug,
      cityId,
      transactionType: "resale",
      perPage: PROPERTY_SECTION_PAGE_SIZE,
      page: propertyPage,
      ...sort,
    });

    properties = propertiesRes.properties;
    totalProperties = propertiesRes.total;
    currentPropertyPage = propertiesRes.currentPage;
    lastPropertyPage = propertiesRes.lastPage;
    propertyPerPage = propertiesRes.perPage;
  } catch (error) {
    console.error("Error fetching city resale page data:", error);
  }

  return {
    properties,
    totalProperties,
    currentPropertyPage,
    lastPropertyPage,
    propertyPerPage,
  };
}

export async function fetchCommunityOffPlanPageData({
  countrySlug,
  citySlug,
  communitySlug,
  communityId,
  communityName,
  propertyPage = 1,
  locale,
  priceOrder,
  orderBy,
}: {
  countrySlug?: string;
  citySlug?: string;
  communitySlug?: string;
  communityId: number;
  communityName: string;
  propertyPage?: number;
  locale?: ApiLocale;
} & PropertySortApiOptions) {
  let projects: any[] = [];
  let totalProjects: number | undefined;
  let properties: IPropertyResponse["data"] = [];
  let totalProperties: number | undefined;
  let currentPropertyPage: number | undefined;
  let lastPropertyPage: number | undefined;
  let propertyPerPage: number | undefined;

  const communityNameParam = encodeURIComponent(communityName);

  try {
    const exactByContext = await fetchRelatedProjects({
      countrySlug,
      locale,
      citySlug,
      communitySlug,
      communityId,
      transactionType: "offplan",
      perPage: 4,
    });
    projects = exactByContext.projects;
    totalProjects = exactByContext.total;

    if (!projects.length) {
      const exactByName = await CachedFetch<ProjectsResponse>(
        `projects?per_page=4&filter[community_area_name]=${communityNameParam}`,
        3600,
        locale,
      );
      projects = exactByName.data || [];
      totalProjects = exactByName.meta?.total;
    }

    const propertiesRes = await fetchRelatedProperties({
      countrySlug,
      locale,
      citySlug,
      communitySlug,
      communityId,
      transactionType: "offplan",
      perPage: PROPERTY_SECTION_PAGE_SIZE,
      page: propertyPage,
      priceOrder,
      orderBy,
    });
    properties = propertiesRes.properties;
    totalProperties = propertiesRes.total;
    currentPropertyPage = propertiesRes.currentPage;
    lastPropertyPage = propertiesRes.lastPage;
    propertyPerPage = propertiesRes.perPage;
  } catch (error) {
    console.error(
      `Error fetching community off-plan projects and properties for ${communityName}:`,
      error,
    );
  }

  return {
    projects,
    totalProjects,
    properties,
    totalProperties,
    currentPropertyPage,
    lastPropertyPage,
    propertyPerPage,
  };
}

export async function fetchCommunityResalePageData({
  countrySlug,
  citySlug,
  communitySlug,
  communityId,
  propertyPage = 1,
  locale,
  priceOrder,
  orderBy,
}: {
  countrySlug?: string;
  citySlug?: string;
  communitySlug?: string;
  communityId: number;
  propertyPage?: number;
  locale?: ApiLocale;
} & PropertySortApiOptions) {
  let properties: IPropertyResponse["data"] = [];
  let totalProperties: number | undefined;
  let currentPropertyPage: number | undefined;
  let lastPropertyPage: number | undefined;
  let propertyPerPage: number | undefined;

  try {
    const propertiesRes = await fetchRelatedProperties({
      countrySlug,
      locale,
      citySlug,
      communitySlug,
      communityId,
      transactionType: "resale",
      perPage: PROPERTY_SECTION_PAGE_SIZE,
      page: propertyPage,
      priceOrder,
      orderBy,
    });

    properties = propertiesRes.properties;
    totalProperties = propertiesRes.total;
    currentPropertyPage = propertiesRes.currentPage;
    lastPropertyPage = propertiesRes.lastPage;
    propertyPerPage = propertiesRes.perPage;
  } catch (error) {
    console.error("Error fetching community resale page data:", error);
  }

  return {
    properties,
    totalProperties,
    currentPropertyPage,
    lastPropertyPage,
    propertyPerPage,
  };
}

export async function fetchSalePageData(
  page: SalePageData,
  context?: {
    communityId?: number;
    propertyPage?: number;
    locale?: ApiLocale;
  } & PropertySortApiOptions,
) {
  const [cityId] = await Promise.all([
    page.scope === "city" ? getCityId(page.slug, context?.locale) : undefined,
  ]);

  const listingContext: RelatedPageContext = {
    locale: context?.locale,
    countrySlug: page.countrySlug,
    countryId: page.countryId,
    citySlug: page.scope === "city" ? page.slug : page.citySlug,
    cityId,
    communitySlug: page.scope === "community" ? page.slug : page.communitySlug,
    communityId: context?.communityId,
    transactionType: "sale",
    priceOrder: context?.priceOrder,
    orderBy: context?.orderBy,
  };
  const [projectsRes, propertiesRes] = await Promise.allSettled([
    fetchRelatedProjects({ ...listingContext, perPage: 4 }),
    fetchRelatedProperties({
      ...listingContext,
      perPage: PROPERTY_SECTION_PAGE_SIZE,
      page: context?.propertyPage || 1,
    }),
  ]);
  const resolvedPropertiesRes =
    propertiesRes.status === "fulfilled" ? propertiesRes.value : undefined;

  return {
    offPlanProjects:
      projectsRes.status === "fulfilled" ? projectsRes.value.projects : [],
    resaleProperties: resolvedPropertiesRes?.properties || [],
    totalProperties: resolvedPropertiesRes?.total,
    currentPropertyPage: resolvedPropertiesRes?.currentPage,
    lastPropertyPage: resolvedPropertiesRes?.lastPage,
    propertyPerPage: resolvedPropertiesRes?.perPage,
  };
}
