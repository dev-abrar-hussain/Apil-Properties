import { getCountryPage, getCountryPageSlugs } from "@/data/countries";
import type { ICountryPageApiResponse } from "@/types/country";
import { CachedFetch, type ApiLocale } from "@/utils/fetch";

export interface NavigationMarketLink {
  name: string;
  slug: string;
  href: string;
}

export interface DynamicNavigationChild {
  label: string;
  href: string;
  description?: string;
}

export interface DynamicNavigationGroup {
  title: string;
  items: DynamicNavigationChild[];
}

export interface DynamicNavigationMenuItem {
  label: string;
  href?: string;
  children?: DynamicNavigationChild[];
  groups?: DynamicNavigationGroup[];
}

export type NavigationMenuMap = Record<string, DynamicNavigationMenuItem[]>;

export function resolveActiveMenuSlug(
  pathname: string,
  navigationMenus?: NavigationMenuMap,
  locale: "en" | "ar" = "en",
) {
  const segments = pathname.split("/").filter(Boolean);
  const firstSegment =
    locale === "ar" && segments[0]?.toLowerCase() === "ar"
      ? segments[1]?.toLowerCase()
      : segments[0]?.toLowerCase();
  const availableSlugs = new Set(Object.keys(navigationMenus || {}));

  if (firstSegment && availableSlugs.has(firstSegment)) {
    return firstSegment;
  }

  if (firstSegment) {
    return firstSegment;
  }

  if (availableSlugs.has("uae")) {
    return "uae";
  }

  if (availableSlugs.has("default")) {
    return "default";
  }

  return "uae";
}

interface CommonListingAvailabilityResponse {
  data?: unknown[];
}

interface ApiMenuItem {
  id?: number;
  name?: string | null;
  slug?: string | null;
  url?: string | null;
  is_default?: boolean;
  children?: ApiMenuItem[];
}

interface ApiMenuResponse {
  status?: string;
  data?: ApiMenuItem[];
}

function getCleanString(value?: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function normalizeSlug(value?: string | null) {
  return getCleanString(value)?.toLowerCase();
}

function normalizeLegacyBlogMenuUrl(url: string, countrySlug?: string) {
  const normalizedCountrySlug = normalizeSlug(countrySlug) || "uae";

  return url.replace(
    /^\/(ar\/)?blog(?=\/|[?#]|$)/i,
    (_match, arabicPrefix: string | undefined) =>
      arabicPrefix
        ? `/ar/${normalizedCountrySlug}/blog`
        : `/${normalizedCountrySlug}/blog`,
  );
}

function normalizeMenuUrl(value?: string | null, countrySlug?: string) {
  const url = getCleanString(value);
  if (!url || url === "#") return undefined;

  if (/^https?:\/\//i.test(url)) {
    try {
      const parsedUrl = new URL(url);
      const currentDomain =
        process.env.NEXT_PUBLIC_DOMAIN_BASE_URL ||
        process.env.NEXT_PUBLIC_SITE_URL ||
        "";
      const parsedCurrentDomain = currentDomain
        ? new URL(currentDomain)
        : undefined;

      if (
        parsedCurrentDomain &&
        parsedUrl.hostname === parsedCurrentDomain.hostname
      ) {
        return normalizeLegacyBlogMenuUrl(
          `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`,
          countrySlug,
        );
      }

      return url;
    } catch {
      return undefined;
    }
  }

  return normalizeLegacyBlogMenuUrl(
    url.startsWith("/") ? url : `/${url}`,
    countrySlug,
  );
}

function titleFromSlug(slug: string) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function sortByPriorityAndName<T extends { slug: string; name: string }>(
  items: T[],
) {
  return [...items].sort((left, right) => {
    if (left.slug === "uae") return -1;
    if (right.slug === "uae") return 1;
    return left.name.localeCompare(right.name);
  });
}

async function hasPublishedCommonListing(
  countrySlug: string,
  locale?: ApiLocale,
) {
  const params = new URLSearchParams({
    "filter[country_slug]": countrySlug,
  });

  const response = await CachedFetch<CommonListingAvailabilityResponse>(
    `common-listing?${params.toString()}`,
    3600,
    locale,
  ).catch(() => null);

  return Boolean(response?.data?.length);
}

async function fetchNavigationCountries(locale?: ApiLocale) {
  const countryMap = new Map<string, { name: string; slug: string }>();

  getCountryPageSlugs().forEach((slug) => {
    const country = getCountryPage(slug);
    const normalizedSlug = normalizeSlug(slug);

    if (!normalizedSlug) return;

    countryMap.set(normalizedSlug, {
      slug: normalizedSlug,
      name:
        country?.shortName || country?.countryName || titleFromSlug(normalizedSlug),
    });
  });

  const response = await CachedFetch<ICountryPageApiResponse>(
    "country?per_page=500",
    3600,
    locale,
  ).catch(() => null);

  response?.data?.forEach((country) => {
    const slug = normalizeSlug(country.slug);
    if (!slug) return;

    countryMap.set(slug, {
      slug,
      name:
        getCleanString(country.country_name) ||
        countryMap.get(slug)?.name ||
        titleFromSlug(slug),
    });
  });

  const countries = sortByPriorityAndName(Array.from(countryMap.values()));
  const availability = await Promise.all(
    countries.map(async (country) => ({
      ...country,
      isPublished: await hasPublishedCommonListing(country.slug, locale),
    })),
  );

  return availability.reduce<Array<{ name: string; slug: string }>>(
    (items, country) => {
      if (!country.isPublished) return items;

      items.push({
        name: country.name,
        slug: country.slug,
      });
      return items;
    },
    [],
  );
}

export async function fetchNavigationMarkets(
  locale?: ApiLocale,
): Promise<NavigationMarketLink[]> {
  const countries = await fetchNavigationCountries(locale);

  return countries.map((country) => ({
    name: country.name,
    slug: country.slug,
    href: `/${country.slug}`,
  }));
}

function toNavigationChild(
  item: ApiMenuItem,
  countrySlug?: string,
): DynamicNavigationChild | null {
  const label = getCleanString(item.name);
  const href = normalizeMenuUrl(item.url, countrySlug);

  if (!label || !href) return null;

  return {
    label,
    href,
  };
}

function toNavigationItem(
  item: ApiMenuItem,
  countrySlug?: string,
): DynamicNavigationMenuItem | null {
  const label = getCleanString(item.name);
  const href = normalizeMenuUrl(item.url, countrySlug);
  const children = Array.isArray(item.children) ? item.children : [];
  const directChildren = children
    .map((child) => toNavigationChild(child, countrySlug))
    .filter((child): child is DynamicNavigationChild => Boolean(child));
  const groups = children.reduce<DynamicNavigationGroup[]>((items, child) => {
    const childTitle = getCleanString(child.name);
    const nestedChildren = Array.isArray(child.children) ? child.children : [];
    const nestedItems = nestedChildren
      .map((nestedChild) => toNavigationChild(nestedChild, countrySlug))
      .filter((nestedChild): nestedChild is DynamicNavigationChild =>
        Boolean(nestedChild),
      );

    if (childTitle && nestedItems.length) {
      items.push({
        title: childTitle,
        items: nestedItems,
      });
    }

    return items;
  }, []);

  if (!label) return null;

  if (groups.length) {
    const allGroups = directChildren.length
      ? [{ title: "", items: directChildren }, ...groups]
      : groups;

    return {
      label,
      href,
      groups: allGroups,
    };
  }

  if (directChildren.length) {
    return {
      label,
      href,
      children: directChildren,
    };
  }

  if (href) {
    return {
      label,
      href,
    };
  }

  return null;
}

function isProjectsItem(item: DynamicNavigationMenuItem) {
  return item.label.trim().toLowerCase() === "projects";
}

function isPropertiesItem(item: DynamicNavigationMenuItem) {
  return item.label.trim().toLowerCase() === "properties";
}

function mergeProjectsIntoProperties(
  items: DynamicNavigationMenuItem[],
): DynamicNavigationMenuItem[] {
  const projectsItems = items.filter(isProjectsItem);
  if (!projectsItems.length) return items;

  const withoutProjects = items.filter((item) => !isProjectsItem(item));
  const propertiesIndex = withoutProjects.findIndex(isPropertiesItem);
  const projectChildren = projectsItems.flatMap((project) => {
    const children: DynamicNavigationChild[] = [];

    if (project.href) {
      children.push({
        label: "Projects",
        href: project.href,
      });
    }

    if (project.children?.length) {
      children.push(...project.children);
    }

    project.groups?.forEach((group) => {
      children.push(...group.items);
    });

    return children;
  });

  if (!projectChildren.length) return withoutProjects;

  if (propertiesIndex === -1) {
    return [
      {
        label: "Properties",
        children: projectChildren,
      },
      ...withoutProjects,
    ];
  }

  const propertiesItem = withoutProjects[propertiesIndex];
  const updatedPropertiesItem: DynamicNavigationMenuItem = propertiesItem
    .groups?.length
    ? {
        ...propertiesItem,
        groups: [
          ...propertiesItem.groups,
          {
            title: "Projects",
            items: projectChildren,
          },
        ],
      }
    : {
        ...propertiesItem,
        children: [...(propertiesItem.children || []), ...projectChildren],
      };

  return withoutProjects.map((item, index) =>
    index === propertiesIndex ? updatedPropertiesItem : item,
  );
}

function normalizeApiMenuItems(data?: ApiMenuItem[], countrySlug?: string) {
  const items = (data || [])
    .map((item) => toNavigationItem(item, countrySlug))
    .filter((item): item is DynamicNavigationMenuItem => Boolean(item));

  return mergeProjectsIntoProperties(items);
}

async function fetchMenuForCountry(countrySlug?: string, locale?: ApiLocale) {
  const params = new URLSearchParams({ type: "navbar" });
  if (countrySlug) {
    params.set("filter[country_slug]", countrySlug);
  }

  const endpoint = `menus?${params.toString()}`;
  const response = await CachedFetch<ApiMenuResponse>(
    endpoint,
    3600,
    locale,
  ).catch(() => null);

  return normalizeApiMenuItems(response?.data, countrySlug);
}

export async function fetchNavigationMenus(
  markets: NavigationMarketLink[],
  locale?: ApiLocale,
): Promise<NavigationMenuMap> {
  const menuMap: NavigationMenuMap = {};
  const countrySlugs = Array.from(
    new Set(["uae", ...markets.map((market) => market.slug).filter(Boolean)]),
  );

  const countryMenus = await Promise.all(
    countrySlugs.map(async (countrySlug) => ({
      countrySlug,
      items: await fetchMenuForCountry(countrySlug, locale),
    })),
  );

  countryMenus.forEach(({ countrySlug, items }) => {
    if (items.length) {
      menuMap[countrySlug] = items;
    }
  });

  const defaultMenu =
    menuMap.uae || (await fetchMenuForCountry(undefined, locale));
  if (defaultMenu.length) {
    menuMap.default = defaultMenu;
  }

  return menuMap;
}

export async function fetchFooterMenus(
  countrySlug?: string,
  locale?: ApiLocale,
) {
  try {
    const params = new URLSearchParams({ type: "footer" });
    if (countrySlug) {
      params.set("filter[country_slug]", countrySlug);
    }

    const response = await CachedFetch<ApiMenuResponse>(
      `menus?${params.toString()}`,
      3600,
      locale,
    ).catch(() => null);

    return normalizeApiMenuItems(response?.data, countrySlug);
  } catch (error) {
    console.error("Error fetching footer menus:", error);
    return [];
  }
}

export async function fetchFooterNavigationMenus(
  markets: NavigationMarketLink[],
  locale?: ApiLocale,
): Promise<NavigationMenuMap> {
  const menuMap: NavigationMenuMap = {};
  const countrySlugs = Array.from(
    new Set(["uae", ...markets.map((market) => market.slug).filter(Boolean)]),
  );

  const countryMenus = await Promise.all(
    countrySlugs.map(async (countrySlug) => ({
      countrySlug,
      items: await fetchFooterMenus(countrySlug, locale),
    })),
  );

  countryMenus.forEach(({ countrySlug, items }) => {
    if (items.length) {
      menuMap[countrySlug] = items;
    }
  });

  const defaultMenu =
    menuMap.uae || (await fetchFooterMenus(undefined, locale));
  if (defaultMenu.length) {
    menuMap.default = defaultMenu;
  }

  return menuMap;
}
