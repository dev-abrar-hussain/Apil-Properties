import { CachedFetch } from "@/utils/fetch";
import type {
  ListingNavigationApiResponse,
  PropertyCommunitiesContext,
} from "@/types/propertyCommunities";
import type { ApiLocale } from "@/utils/fetch";

const LISTING_NAVIGATION_ENDPOINT = "listing-navigation";
const DEFAULT_REVALIDATE_SECONDS = 0;

export function buildPropertyCommunitiesQuery(
  context: PropertyCommunitiesContext,
): string {
  const params = new URLSearchParams();

  if (context.countrySlug) {
    params.set("country", context.countrySlug);
  }

  if (context.citySlug) {
    params.set("city", context.citySlug);
  }

  if (context.communitySlug) {
    params.set("community", context.communitySlug);
  }

  if (context.transactionType === "offplan") {
    params.set("status", "offplan");
  } else if (context.transactionType) {
    const propertyType =
      context.transactionType === "resale" &&
      !context.citySlug &&
      !context.communitySlug
        ? "ready"
        : context.transactionType;
    params.set("property_type", propertyType);
  }

  if (context.categorySlug) {
    params.set("category", context.categorySlug);
  }

  if (context.bedroomSlug) {
    params.set("bedroom", context.bedroomSlug);
  }

  if (context.developerSlug) {
    params.set("developer", context.developerSlug);
  }

  const query = params.toString();
  return query
    ? `${LISTING_NAVIGATION_ENDPOINT}?${query}`
    : LISTING_NAVIGATION_ENDPOINT;
}

async function fetchLocalizedPropertyCommunitiesData(
  context: PropertyCommunitiesContext,
  revalidateSeconds: number,
  locale: ApiLocale,
): Promise<ListingNavigationApiResponse | null> {
  try {
    const queryUrl = buildPropertyCommunitiesQuery(context);
    const data = await CachedFetch<ListingNavigationApiResponse>(
      queryUrl,
      revalidateSeconds,
      locale,
    );

    return data || null;
  } catch (error) {
    console.error("Error fetching listing-navigation data:", error);
    return null;
  }
}

export async function fetchPropertyCommunitiesData(
  context: PropertyCommunitiesContext,
  revalidateSeconds = DEFAULT_REVALIDATE_SECONDS,
): Promise<ListingNavigationApiResponse | null> {
  return fetchLocalizedPropertyCommunitiesData(
    context,
    revalidateSeconds,
    "en",
  );
}

export async function fetchArabicPropertyCommunitiesData(
  context: PropertyCommunitiesContext,
  revalidateSeconds = DEFAULT_REVALIDATE_SECONDS,
): Promise<ListingNavigationApiResponse | null> {
  return fetchLocalizedPropertyCommunitiesData(
    context,
    revalidateSeconds,
    "ar",
  );
}
