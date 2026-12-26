import { CachedFetch, type ApiLocale } from "@/utils/fetch";

interface ApiMenuItem {
  name?: string | null;
  slug?: string | null;
  url?: string | null;
  children?: ApiMenuItem[] | null;
}

interface ApiMenuResponse {
  data?: ApiMenuItem[];
}

export interface LocalizedLocationLabels {
  country?: string;
  city?: string;
}

function cleanString(value?: string | null) {
  return value?.trim() || undefined;
}

function normalizePath(value?: string | null) {
  const path = cleanString(value)?.split(/[?#]/, 1)[0];
  if (!path) return undefined;
  return `/${path.replace(/^\/+|\/+$/g, "")}`;
}

function findMenuItemByPath(items: ApiMenuItem[], path: string): ApiMenuItem | undefined {
  for (const item of items) {
    if (normalizePath(item.url) === path) return item;

    const child = findMenuItemByPath(item.children || [], path);
    if (child) return child;
  }

  return undefined;
}

export async function fetchLocalizedLocationLabels({
  countrySlug,
  citySlug,
  locale,
}: {
  countrySlug: string;
  citySlug?: string;
  locale?: ApiLocale;
}): Promise<LocalizedLocationLabels> {
  if (locale !== "ar") return {};

  const countryPath = `/${countrySlug}`;
  const cityPath = citySlug ? `${countryPath}/${citySlug}` : undefined;

  try {
    const params = new URLSearchParams({
      type: "navbar",
      "filter[country_slug]": countrySlug,
    });
    const response = await CachedFetch<ApiMenuResponse>(
      `menus?${params.toString()}`,
      3600,
      locale,
    );
    const items = response.data || [];

    return {
      country: cleanString(findMenuItemByPath(items, countryPath)?.name),
      city: cityPath
        ? cleanString(findMenuItemByPath(items, cityPath)?.name)
        : undefined,
    };
  } catch (error) {
    console.error("Error fetching localized location labels:", error);
    return {};
  }
}
