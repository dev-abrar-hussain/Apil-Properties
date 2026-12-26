import {
  getListingPaginationSeoState,
  type ListingPaginationSearchParams,
} from "@/utils/listingPaginationSeo";

export const ENGLISH_COMMUNITY_PAGINATION_HERO_DESCRIPTION =
  "Explore more communities and property areas with APIL Properties, including established neighbourhoods and new off-plan destinations.";

export const ARABIC_COMMUNITY_PAGINATION_HERO_DESCRIPTION =
  "استكشف المزيد من المجتمعات والمناطق العقارية مع أبيل العقارية، بما في ذلك الأحياء الراسخة ووجهات المشاريع الجديدة.";

export function getEnglishCommunityPaginationSeoState({
  route,
  searchParams,
}: {
  route: string;
  searchParams?: ListingPaginationSearchParams | null;
}) {
  return getListingPaginationSeoState({
    route,
    searchParams,
    locale: "en",
    secondaryHeroDescription:
      ENGLISH_COMMUNITY_PAGINATION_HERO_DESCRIPTION,
  });
}

export function getArabicCommunityPaginationSeoState({
  route,
  searchParams,
}: {
  route: string;
  searchParams?: ListingPaginationSearchParams | null;
}) {
  return getListingPaginationSeoState({
    route,
    searchParams,
    locale: "ar",
    secondaryHeroDescription:
      ARABIC_COMMUNITY_PAGINATION_HERO_DESCRIPTION,
  });
}

