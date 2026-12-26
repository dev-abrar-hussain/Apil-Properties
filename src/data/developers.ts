import type {
  CountryBreadcrumbItem,
  CountryFAQItem,
  CountryPageData,
  CountrySeoBlock,
} from "./countries";
import { getCountryPageSlugs } from "./countries";
import type { IDeveloper } from "@/types/developer";
import type { ChartSectionApiData } from "@/components/charts";
import type { IProperty, IPropertyResponse } from "@/types/property";
import { CachedFetch, type ApiLocale } from "@/utils/fetch";
import { resolveCountryPage } from "@/utils/countryPageFetch";
import {
  applyCommonListingContent,
  fetchCommonListingContent,
} from "@/utils/commonListingContent";
import {
  PROPERTY_SECTION_PAGE_SIZE,
  RENT_PROPERTY_TYPE_ID,
  RESALE_PROPERTY_TYPE_ID,
  SALE_PROPERTY_TYPE_ID,
} from "@/utils/relatedListings";
import type { CommonListingContentBlock } from "@/utils/commonListingContent";
import type { PropertySortApiOptions } from "@/utils/propertySort";

interface DeveloperApiResponse {
  data?: IDeveloper[];
  meta?: {
    total?: number;
  };
}

interface DeveloperDetailApiResponse {
  data?: IDeveloper;
}

interface ProjectsApiResponse {
  data?: any[];
  meta?: {
    total?: number;
  };
}

export interface DeveloperLogoCard {
  name: string;
  href: string;
  logo: string;
  logoAlt: string;
  description?: string;
}

export type DeveloperContentBlock = CommonListingContentBlock;

export interface CountryDeveloperItem extends IDeveloper {
  logo: string;
  logoAlt: string;
  description?: string;
  href?: string;
}

export interface CountryDevelopersPageData extends ChartSectionApiData {
  countrySlug: string;
  countryName: string;
  shortCountryName: string;
  route: string;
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
  developers: CountryDeveloperItem[];
  seoBlocks: CountrySeoBlock[];
  contentBlocks?: CommonListingContentBlock[];
  seoContentHtml?: string;
  canonicalUrl?: string | null;
  apiContentBacked?: boolean;
  faqs: CountryFAQItem[];
}

export interface DeveloperDetailPageData extends ChartSectionApiData {
  countrySlug: string;
  countryName: string;
  shortCountryName: string;
  route: string;
  developer: CountryDeveloperItem;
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
  seoBlocks: CountrySeoBlock[];
  contentBlocks: DeveloperContentBlock[];
  seoContentHtml?: string;
  canonicalUrl?: string | null;
  apiContentBacked?: boolean;
  faqs: CountryFAQItem[];
  projects: any[];
  properties: IProperty[];
  rentProperties: IProperty[];
  projectTotal?: number;
  propertyTotal?: number;
  propertyCurrentPage?: number;
  propertyLastPage?: number;
  propertyPerPage?: number;
}

const DEFAULT_DEVELOPER_IMAGE = "/assets/images/Downtown.png";
const DEFAULT_DEVELOPER_LOGO = "/assets/images/apil-logo.png";
const DEVELOPERS_HUB = "developers";

function getLocalizedText(value: unknown, locale: ApiLocale = "en"): string {
  if (value === null || value === undefined) return "";

  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => getLocalizedText(item, locale))
      .filter(Boolean)
      .join(" ");
  }

  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    const localizedValue =
      locale === "ar" ? (record.ar ?? record.en) : (record.en ?? record.ar);
    const preferredValue =
      localizedValue ??
      record.name ??
      record.title ??
      record.label ??
      record.value ??
      record.description ??
      record.slug;

    return getLocalizedText(preferredValue, locale);
  }

  return "";
}

function normalizeSlug(value: string) {
  return value.trim().toLowerCase();
}

function getAssetUrl(
  path?: unknown,
  fallback = DEFAULT_DEVELOPER_IMAGE,
  locale: ApiLocale = "en",
) {
  const assetPath = getLocalizedText(path, locale);

  if (!assetPath) return fallback;
  if (
    assetPath.startsWith("http://") ||
    assetPath.startsWith("https://") ||
    assetPath.startsWith("/")
  ) {
    return assetPath;
  }

  return `${process.env.NEXT_PUBLIC_IMG_URL}/${assetPath}`;
}

function stripHtml(value?: unknown, locale: ApiLocale = "en") {
  const text = getLocalizedText(value, locale);

  if (!text) return "";

  return text
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function truncateText(value: string, limit = 180) {
  if (value.length <= limit) return value;

  return `${value.slice(0, limit).trim()}...`;
}

function getDeveloperDescription(
  developer: IDeveloper,
  locale: ApiLocale = "en",
) {
  const name = getLocalizedText(developer.name, locale) || "Developer";

  return truncateText(
    stripHtml(
      developer.everything_about_emaar?.about_primary_description ||
        developer.emaar_communities?.community_description,
      locale,
    ) || `Explore projects and properties by ${name}.`,
  );
}

function normalizeDeveloper(
  developer: IDeveloper,
  locale: ApiLocale = "en",
): CountryDeveloperItem {
  const name = getLocalizedText(developer.name, locale) || "Developer";
  const slug =
    getLocalizedText(developer.slug, "en") ||
    getLocalizedText(developer.slug, locale);
  const logoAlt =
    getLocalizedText(developer.developer_logo_alt, locale) || `${name} logo`;
  const primary = developer.everything_about_emaar;
  const communities = developer.emaar_communities;
  const more = developer.more_about_emaar;
  const commercial = developer.emaar_commercial;
  const seoData = developer.seo_data;

  return {
    ...developer,
    slug,
    name,
    developer_logo_alt: logoAlt,
    everything_about_emaar: primary
      ? {
          ...primary,
          about_primary_title: getLocalizedText(
            primary.about_primary_title,
            locale,
          ),
          about_primary_description: getLocalizedText(
            primary.about_primary_description,
            locale,
          ),
          about_secondary_title: getLocalizedText(
            primary.about_secondary_title,
            locale,
          ),
          about_secondary_description: getLocalizedText(
            primary.about_secondary_description,
            locale,
          ),
          about_image: getLocalizedText(primary.about_image, locale),
          about_img_alt:
            getLocalizedText(primary.about_img_alt, locale) || null,
        }
      : null,
    emaar_communities: communities
      ? {
          ...communities,
          community_title: getLocalizedText(
            communities.community_title,
            locale,
          ),
          community_description: getLocalizedText(
            communities.community_description,
            locale,
          ),
          community_image: getLocalizedText(
            communities.community_image,
            locale,
          ),
          community_img_alt:
            getLocalizedText(communities.community_img_alt, locale) || null,
        }
      : null,
    more_about_emaar: more
      ? {
          ...more,
          more_about_title: getLocalizedText(more.more_about_title, locale),
          more_about_detail_lists: (more.more_about_detail_lists || []).map(
            (item) => ({
              ...item,
              title: getLocalizedText(item.title, locale),
              description: getLocalizedText(item.description, locale),
            }),
          ),
        }
      : null,
    emaar_commercial: commercial
      ? {
          ...commercial,
          commercial_title: getLocalizedText(
            commercial.commercial_title,
            locale,
          ),
          commercial_description: getLocalizedText(
            commercial.commercial_description,
            locale,
          ),
          commercial_lists: (commercial.commercial_lists || []).map((item) => ({
            ...item,
            title: getLocalizedText(item.title, locale),
            description: getLocalizedText(item.description, locale),
            list_name: (item.list_name || []).map((nameItem) =>
              getLocalizedText(nameItem, locale),
            ),
          })),
        }
      : null,
    seo_data: seoData
      ? {
          ...seoData,
          meta_title: getLocalizedText(seoData.meta_title, locale),
          meta_description: getLocalizedText(seoData.meta_description, locale),
          meta_keyword: getLocalizedText(seoData.meta_keyword, locale),
          canonical_url: getLocalizedText(seoData.canonical_url, locale),
          permalink: getLocalizedText(seoData.permalink, locale),
        }
      : null,
    logo: getAssetUrl(developer.developer_logo, DEFAULT_DEVELOPER_LOGO, locale),
    logoAlt,
    description: getDeveloperDescription(developer, locale),
  };
}

function getDeveloperHero(
  developer: CountryDeveloperItem,
  country: CountryPageData,
) {
  const primary = developer.everything_about_emaar;

  return {
    title: `${developer.name} in ${country.shortName}`,
    description:
      stripHtml(primary?.about_primary_description) ||
      `Explore ${developer.name} projects, properties and real estate updates in ${country.shortName}.`,
    image: getAssetUrl(
      primary?.about_image || country.hero.image,
      country.hero.image,
    ),
    imageAlt:
      primary?.about_img_alt ||
      developer.developer_logo_alt ||
      `${developer.name} developments in ${country.shortName}`,
  };
}

function getDeveloperSeoBlocks(
  developer: CountryDeveloperItem,
): CountrySeoBlock[] {
  const blocks: CountrySeoBlock[] = [];
  const primary = developer.everything_about_emaar;
  const communities = developer.emaar_communities;
  const more = developer.more_about_emaar;
  const commercial = developer.emaar_commercial;

  if (primary?.about_primary_title && primary.about_primary_description) {
    blocks.push({
      title: primary.about_primary_title,
      body: stripHtml(primary.about_primary_description),
    });
  }

  if (primary?.about_secondary_title && primary.about_secondary_description) {
    blocks.push({
      title: primary.about_secondary_title,
      body: stripHtml(primary.about_secondary_description),
    });
  }

  if (communities?.community_title && communities.community_description) {
    blocks.push({
      title: communities.community_title,
      body: stripHtml(communities.community_description),
    });
  }

  if (more?.more_about_title && more.more_about_detail_lists?.length) {
    blocks.push({
      title: more.more_about_title,
      body: more.more_about_detail_lists
        .map((item) => `${item.title}: ${stripHtml(item.description)}`)
        .join(" "),
    });
  }

  if (commercial?.commercial_title && commercial.commercial_description) {
    blocks.push({
      title: commercial.commercial_title,
      body: stripHtml(commercial.commercial_description),
    });
  }

  return blocks;
}

function getDeveloperContentBlocks(
  developer: CountryDeveloperItem,
): DeveloperContentBlock[] {
  const blocks: DeveloperContentBlock[] = [];
  const primary = developer.everything_about_emaar;
  const communities = developer.emaar_communities;
  const more = developer.more_about_emaar;
  const commercial = developer.emaar_commercial;

  if (primary?.about_primary_title || primary?.about_primary_description) {
    blocks.push({
      content: [
        primary.about_primary_title
          ? `<h2>${primary.about_primary_title}</h2>`
          : "",
        primary.about_primary_description || "",
        primary.about_secondary_title
          ? `<h2>${primary.about_secondary_title}</h2>`
          : "",
        primary.about_secondary_description || "",
      ].join(""),
      image: getAssetUrl(primary.about_image, ""),
      imageAlt: primary.about_img_alt || undefined,
    });
  }

  if (communities?.community_title || communities?.community_description) {
    blocks.push({
      content: [
        communities.community_title
          ? `<h2>${communities.community_title}</h2>`
          : "",
        communities.community_description || "",
      ].join(""),
      image: getAssetUrl(communities.community_image, ""),
      imageAlt: communities.community_img_alt || undefined,
    });
  }

  if (more?.more_about_title || more?.more_about_detail_lists?.length) {
    blocks.push({
      content: [
        more.more_about_title ? `<h2>${more.more_about_title}</h2>` : "",
        ...(more.more_about_detail_lists || []).map(
          (item) => `<h3>${item.title}</h3>${item.description || ""}`,
        ),
      ].join(""),
    });
  }

  if (commercial?.commercial_title || commercial?.commercial_description) {
    blocks.push({
      content: [
        commercial.commercial_title
          ? `<h2>${commercial.commercial_title}</h2>`
          : "",
        commercial.commercial_description || "",
        ...(commercial.commercial_lists || []).map(
          (item) =>
            `<h3>${item.title}</h3>${item.description || ""}${
              item.list_name?.length
                ? `<ul>${item.list_name.map((name) => `<li>${name}</li>`).join("")}</ul>`
                : ""
            }`,
        ),
      ].join(""),
    });
  }

  return blocks.filter((block) => stripHtml(block.content) || block.image);
}

async function fetchAllDevelopers(perPage = 100, locale?: ApiLocale) {
  try {
    const response = await CachedFetch<DeveloperApiResponse>(
      `developers?per_page=${perPage}`,
      0,
      locale,
    );

    return (response.data || []).map((developer) =>
      normalizeDeveloper(developer, locale),
    );
  } catch (error) {
    console.error("Error fetching developers:", error);
    return [];
  }
}

function hasDeveloperSlug(
  developer: CountryDeveloperItem,
): developer is CountryDeveloperItem & { slug: string } {
  return Boolean(developer.slug?.trim());
}

async function hasPublishedDeveloperCommonListing(
  countrySlug: string,
  developerSlug: string,
  locale?: ApiLocale,
) {
  return fetchCommonListingContent({
    countrySlug,
    developerSlug,
    locale,
  })
    .then((content) => content.apiContentBacked === true)
    .catch((error) => {
      console.error("Error checking developer common listing:", error);
      return false;
    });
}

async function fetchCountryDevelopersHubContent(
  countrySlug: string,
  locale?: ApiLocale,
) {
  const normalizedCountrySlug = normalizeSlug(countrySlug);

  return fetchCommonListingContent({
    countrySlug: normalizedCountrySlug,
    hub: DEVELOPERS_HUB,
    locale,
  });
}

export async function hasCountryDevelopersHubContent(
  countrySlug: string,
  locale?: ApiLocale,
) {
  const content = await fetchCountryDevelopersHubContent(countrySlug, locale);

  return content.apiContentBacked === true;
}

async function filterDevelopersWithPublishedContent(
  countrySlug: string,
  developers: CountryDeveloperItem[],
  locale?: ApiLocale,
) {
  const filteredDevelopers = await Promise.all(
    developers.filter(hasDeveloperSlug).map(async (developer) => {
      const isPublished = await hasPublishedDeveloperCommonListing(
        countrySlug,
        developer.slug,
        locale,
      );

      return isPublished ? developer : null;
    }),
  );

  return filteredDevelopers.filter(
    (developer): developer is CountryDeveloperItem => Boolean(developer),
  );
}

async function fetchCountryDevelopers(countrySlug: string, locale?: ApiLocale) {
  const developers = await fetchAllDevelopers(100, locale);
  return filterDevelopersWithPublishedContent(countrySlug, developers, locale);
}

async function fetchDeveloperBySlug(
  developerSlug: string,
  countrySlug?: string,
  locale?: ApiLocale,
) {
  try {
    const developers = await fetchAllDevelopers(100, locale);
    const developerFromList = developers.find(
      (developer) => normalizeSlug(developer.slug) === developerSlug,
    );

    if (developerFromList) return developerFromList;

    const response = await CachedFetch<DeveloperDetailApiResponse>(
      `developers/${developerSlug}`,
      0,
      locale,
    );
    const developer = response.data;

    if (!developer) return null;
    if (
      countrySlug &&
      developer.country?.slug &&
      developer.country.slug !== countrySlug
    ) {
      return null;
    }

    return normalizeDeveloper(developer, locale);
  } catch (error) {
    console.error("Error fetching developer detail:", error);
    return null;
  }
}

async function fetchDeveloperProjects(
  developer: CountryDeveloperItem,
  countrySlug: string,
  locale?: ApiLocale,
) {
  try {
    const params = new URLSearchParams();
    params.set("filter[developer_id]", String(developer.id));
    params.set("filter[country_slug]", countrySlug);
    params.set("per_page", "4");

    const response = await CachedFetch<ProjectsApiResponse>(
      `projects?${params.toString()}`,
      0,
      locale,
    );

    return {
      projects: response.data || [],
      total: response.meta?.total,
    };
  } catch (error) {
    console.error("Error fetching developer projects:", error);
    return { projects: [], total: undefined };
  }
}

async function fetchDeveloperProperties(
  developer: CountryDeveloperItem,
  countryId?: number,
  propertyTypeIds = `${SALE_PROPERTY_TYPE_ID},${RESALE_PROPERTY_TYPE_ID}`,
  page = 1,
  locale?: ApiLocale,
  sort?: PropertySortApiOptions,
) {
  try {
    const params = new URLSearchParams();
    params.set("filter[developer_id]", String(developer.id));
    if (countryId) {
      params.set("filter[country_id]", String(countryId));
    }
    params.set("filter[property_type_ids]", propertyTypeIds);
    params.set("per_page", String(PROPERTY_SECTION_PAGE_SIZE));
    params.set("page", String(page));
    if (sort?.orderBy) {
      params.set("order_by", sort.orderBy);
    } else if (sort?.priceOrder) {
      params.set("price_by_order", sort.priceOrder);
    }

    const response = await CachedFetch<IPropertyResponse>(
      `properties?${params.toString()}`,
      0,
      locale,
    );

    return {
      properties: response.data || [],
      total: response.meta?.total,
      currentPage: response.meta?.current_page,
      lastPage: response.meta?.last_page,
      perPage: response.meta?.per_page,
    };
  } catch (error) {
    console.error("Error fetching developer properties:", error);
    return {
      properties: [],
      total: undefined,
      currentPage: undefined,
      lastPage: undefined,
      perPage: undefined,
    };
  }
}

function buildCountryDevelopersPage(
  country: CountryPageData,
  developers: CountryDeveloperItem[],
): CountryDevelopersPageData {
  const route = `${country.route}/developers`;

  return {
    countrySlug: country.slug,
    countryName: country.countryName,
    shortCountryName: country.shortName,
    route,
    hero: {
      title: `Real Estate Developers in ${country.shortName}`,
      description: `Explore leading developers in ${country.shortName}, compare their projects and browse selected properties.`,
      image: country.hero.image,
      imageAlt: `${country.shortName} real estate developers`,
    },
    seo: {
      title: `Real Estate Developers in ${country.shortName} | APIL Properties`,
      description: `Browse real estate developers in ${country.shortName}, including their projects, properties and investment-focused communities.`,
      keywords: `${country.shortName} developers, real estate developers ${country.shortName}, property developers ${country.shortName}`,
    },
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: country.shortName, href: country.route },
      { label: "Developers", href: route },
    ],
    developers,
    seoBlocks: [],
    faqs: [],
  };
}

function buildDeveloperDetailPage(
  country: CountryPageData,
  developer: CountryDeveloperItem,
  projects: any[],
  properties: IProperty[],
  rentProperties: IProperty[],
  projectTotal?: number,
  propertyTotal?: number,
  propertyCurrentPage?: number,
  propertyLastPage?: number,
  propertyPerPage?: number,
): DeveloperDetailPageData {
  const developersRoute = `${country.route}/developers`;
  const route = `${developersRoute}/${developer.slug}`;
  const hero = getDeveloperHero(developer, country);
  const seoTitle =
    developer.seo_data?.meta_title ||
    `${developer.name} Projects in ${country.shortName} | APIL Properties`;
  const seoDescription =
    developer.seo_data?.meta_description || truncateText(hero.description, 160);

  return {
    countrySlug: country.slug,
    countryName: country.countryName,
    shortCountryName: country.shortName,
    route,
    developer,
    hero,
    seo: {
      title: seoTitle,
      description: seoDescription,
      keywords:
        developer.seo_data?.meta_keyword ||
        `${developer.name}, ${developer.name} projects, ${developer.name} properties, developers in ${country.shortName}`,
    },
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: country.shortName, href: country.route },
      { label: "Developers", href: developersRoute },
      { label: developer.name, href: route },
    ],
    seoBlocks: [],
    contentBlocks: [],
    faqs: [],
    projects,
    properties,
    rentProperties,
    projectTotal,
    propertyTotal,
    propertyCurrentPage,
    propertyLastPage,
    propertyPerPage,
  };
}

export async function getCountryDeveloperPreviewCards(
  country: CountryPageData,
  locale?: ApiLocale,
) {
  const hasHubContent = await hasCountryDevelopersHubContent(
    country.slug,
    locale,
  );

  if (!hasHubContent) return [];

  const developers = (await fetchCountryDevelopers(country.slug, locale)).slice(
    0,
    4,
  );

  return developers.map((developer) => ({
    name: developer.name,
    href: `${country.route}/developers/${developer.slug}`,
    logo: developer.logo,
    logoAlt: developer.logoAlt,
    description: developer.description,
  }));
}

export async function resolveCountryDevelopersPage(
  countrySlug: string,
  locale?: ApiLocale,
) {
  const country = await resolveCountryPage(countrySlug, locale);
  if (!country) return null;

  const [hubContent, developers] = await Promise.all([
    fetchCountryDevelopersHubContent(country.slug, locale),
    fetchCountryDevelopers(country.slug, locale),
  ]);
  if (hubContent.apiContentBacked !== true || !developers.length) return null;

  const page = buildCountryDevelopersPage(country, developers);

  return applyCommonListingContent(page, hubContent);
}

export async function resolveDeveloperDetailPage(
  countrySlug: string,
  developerSlug: string,
  propertyPage = 1,
  locale?: ApiLocale,
  sort?: PropertySortApiOptions,
) {
  const country = await resolveCountryPage(countrySlug, locale);

  if (!country) return null;

  const developer = await fetchDeveloperBySlug(
    normalizeSlug(developerSlug),
    country.slug,
    locale,
  );

  if (!developer) return null;

  const [
    commonListingContent,
    { projects, total: projectTotal },
    {
      properties,
      total: propertyTotal,
      currentPage: propertyCurrentPage,
      lastPage: propertyLastPage,
      perPage: propertyPerPage,
    },
    { properties: rentProperties },
  ] = await Promise.all([
    fetchCommonListingContent({
      countrySlug: country.slug,
      developerSlug: developer.slug,
      locale,
    }),
    fetchDeveloperProjects(developer, country.slug, locale),
    fetchDeveloperProperties(
      developer,
      country.countryId,
      `${SALE_PROPERTY_TYPE_ID},${RESALE_PROPERTY_TYPE_ID}`,
      propertyPage,
      locale,
      sort,
    ),
    fetchDeveloperProperties(
      developer,
      country.countryId,
      String(RENT_PROPERTY_TYPE_ID),
      1,
      locale,
      sort,
    ),
  ]);

  if (commonListingContent.apiContentBacked === false) {
    return null;
  }

  const page = buildDeveloperDetailPage(
    country,
    developer,
    projects,
    properties,
    rentProperties,
    projectTotal,
    propertyTotal,
    propertyCurrentPage,
    propertyLastPage,
    propertyPerPage,
  );

  return applyCommonListingContent(page, commonListingContent);
}

export async function getCountryDevelopersStaticParams() {
  const params = await Promise.all(
    getCountryPageSlugs().map(async (country) => {
      const page = await resolveCountryDevelopersPage(country);

      return page ? { country } : null;
    }),
  );

  return params.filter((param): param is { country: string } => Boolean(param));
}

export async function getDeveloperDetailStaticParams() {
  const params = await Promise.all(
    getCountryPageSlugs().map(async (country) => {
      const page = await resolveCountryPage(country);
      const developers = page ? await fetchCountryDevelopers(page.slug) : [];

      return developers.map((developer) => ({
        country,
        developer: developer.slug,
      }));
    }),
  );

  return params.flat();
}
