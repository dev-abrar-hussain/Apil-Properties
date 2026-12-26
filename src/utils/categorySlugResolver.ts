import { CachedFetch, type ApiLocale } from "@/utils/fetch";

export interface ApiCategoryItem {
  id?: number;
  name?: string | null;
  slug?: string | null;
  image?: string | null;
  image_alt?: string | null;
}

interface ApiCategoryResponse {
  data?: ApiCategoryItem[];
}

const CATEGORY_ENDPOINT = "categories?per_page=500";

export async function fetchApiCategories(locale?: ApiLocale) {
  try {
    const response = await CachedFetch<ApiCategoryResponse>(
      CATEGORY_ENDPOINT,
      3600,
      locale,
    );

    return response.data || [];
  } catch (error) {
    console.error("Error fetching category slugs:", error);
    return [];
  }
}

export async function resolveApiCategory(
  categorySlug?: string | null,
  locale?: ApiLocale,
) {
  const requestedSlug = categorySlug?.trim();
  if (!requestedSlug) return undefined;

  const categories = await fetchApiCategories(locale);
  return categories.find((category) => category.slug?.trim() === requestedSlug);
}

export async function resolveApiCategorySlug(
  categorySlug?: string | null,
  locale?: ApiLocale,
) {
  const category = await resolveApiCategory(categorySlug, locale);
  return category?.slug?.trim();
}

export async function resolveApiCategoryId(
  categorySlug?: string | null,
  locale?: ApiLocale,
) {
  const category = await resolveApiCategory(categorySlug, locale);
  return category?.id;
}

export async function fetchApiCategorySlugs(locale?: ApiLocale) {
  const categories = await fetchApiCategories(locale);
  return Array.from(
    new Set(
      categories
        .map((category) => category.slug?.trim())
        .filter((slug): slug is string => Boolean(slug)),
    ),
  );
}
