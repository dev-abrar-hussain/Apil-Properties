import type { Metadata } from "next";
import type { CountryVideosPageData } from "@/utils/countryVideosPageFetch";
import {
  buildCanonicalUrl,
  buildLanguageAlternates,
} from "@/utils/commonListingContent";
import {
  appendListingPaginationReference,
  getListingPaginationSeoState,
  type ListingPaginationSearchParams,
  type ListingPaginationSeoState,
} from "@/utils/listingPaginationSeo";

export const ENGLISH_VIDEO_PAGINATION_HERO_DESCRIPTION =
  "Explore more real estate videos, including property tours, market insights and location guides from APIL Properties.";

export const ARABIC_VIDEO_PAGINATION_HERO_DESCRIPTION =
  "استكشف المزيد من فيديوهات العقارات، بما في ذلك جولات العقارات، ورؤى السوق، ودلائل المواقع من أبيل العقارية.";

export function getEnglishVideoPaginationSeoState({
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
    secondaryHeroDescription: ENGLISH_VIDEO_PAGINATION_HERO_DESCRIPTION,
  });
}

export function getArabicVideoPaginationSeoState({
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
    secondaryHeroDescription: ARABIC_VIDEO_PAGINATION_HERO_DESCRIPTION,
  });
}

export function getEnglishVideoPaginationMetadata(
  page: CountryVideosPageData,
  paginationSeo: ListingPaginationSeoState,
): Metadata {
  const canonicalUrl = buildCanonicalUrl(paginationSeo.canonicalRoute);
  const title = appendListingPaginationReference(
    page.seo.title,
    paginationSeo.page,
    "en",
  );
  const description = appendListingPaginationReference(
    page.seo.description,
    paginationSeo.page,
    "en",
  );

  return {
    title,
    description,
    keywords: page.seo.keywords,
    alternates: {
      canonical: canonicalUrl,
      languages: buildLanguageAlternates(paginationSeo.canonicalRoute),
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      images: [
        {
          url: page.hero.image,
          alt: page.hero.imageAlt,
        },
      ],
    },
  };
}

export function getArabicVideoPaginationMetadata(
  page: CountryVideosPageData,
  paginationSeo: ListingPaginationSeoState,
): Metadata {
  const canonicalUrl = buildCanonicalUrl(paginationSeo.canonicalRoute);
  const title = appendListingPaginationReference(
    page.seo.title,
    paginationSeo.page,
    "ar",
  );
  const description = appendListingPaginationReference(
    page.seo.description,
    paginationSeo.page,
    "ar",
  );

  return {
    title,
    description,
    keywords: page.seo.keywords,
    alternates: {
      canonical: canonicalUrl,
      languages: buildLanguageAlternates(paginationSeo.canonicalRoute),
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      images: [
        {
          url: page.hero.image,
          alt: page.hero.imageAlt,
        },
      ],
    },
  };
}

