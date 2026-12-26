import type { Metadata } from "next";
import type { CountryBlogsPageData } from "@/data/blogs";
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

export const ENGLISH_BLOG_PAGINATION_HERO_DESCRIPTION =
  "Browse more real estate guides, market updates and property investment insights from APIL Properties.";

export const ARABIC_BLOG_PAGINATION_HERO_DESCRIPTION =
  "تصفح المزيد من الدلائل العقارية، وتحديثات السوق، ورؤى الاستثمار العقاري من أبيل العقارية.";

export function getEnglishBlogPaginationSeoState({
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
    secondaryHeroDescription: ENGLISH_BLOG_PAGINATION_HERO_DESCRIPTION,
  });
}

export function getArabicBlogPaginationSeoState({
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
    secondaryHeroDescription: ARABIC_BLOG_PAGINATION_HERO_DESCRIPTION,
  });
}

export function getEnglishBlogPaginationMetadata(
  page: CountryBlogsPageData,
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

export function getArabicBlogPaginationMetadata(
  page: CountryBlogsPageData,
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

