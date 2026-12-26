import type { Metadata } from "next";
import { buildCanonicalUrl } from "@/utils/commonListingContent";
import {
  appendListingPaginationReference,
  getListingPaginationSeoState,
  type ListingPaginationSearchParams,
  type ListingPaginationSeoState,
} from "@/utils/listingPaginationSeo";

export const PROJECTS_PAGE_HEADING =
  "Prime Off-Plan Projects & New Launches";
export const PROJECTS_PAGE_DESCRIPTION =
  "Explore DLD-verified off-plan villas, apartments, and townhouses with attractive developer offers.";
export const PROJECTS_PAGE_META_TITLE =
  `${PROJECTS_PAGE_HEADING} | APIL Properties`;
export const PROJECTS_PAGE_KEYWORDS =
  "Off-plan projects Dubai, New projects Dubai, Property investment Dubai, Luxury projects";
export const ENGLISH_PROJECT_PAGINATION_HERO_DESCRIPTION =
  "Explore more off-plan projects and new property launches available through APIL Properties.";

export const ARABIC_PROJECTS_PAGE_HEADING =
  "مشاريع على الخارطة في دبي";
export const ARABIC_PROJECTS_PAGE_DESCRIPTION =
  "استكشف أفضل المشاريع على الخارطة في دبي. اكتشف الشقق الفاخرة والفلل والبنتهاوس من أفضل المطورين مع خطط دفع مرنة.";
export const ARABIC_PROJECTS_PAGE_META_TITLE =
  "مشاريع على الخارطة في دبي | أبيل العقارية";
export const ARABIC_PROJECTS_PAGE_KEYWORDS =
  "مشاريع على الخارطة دبي, مشاريع جديدة دبي, استثمار عقاري دبي, مشاريع فاخرة";
export const ARABIC_PROJECT_PAGINATION_HERO_DESCRIPTION =
  "استكشف المزيد من المشاريع على الخارطة وإطلاقات العقارات الجديدة المتاحة من خلال أبيل العقارية.";

export function getEnglishProjectPaginationSeoState(
  searchParams?: ListingPaginationSearchParams | null,
) {
  return getListingPaginationSeoState({
    route: "/projects",
    searchParams,
    locale: "en",
    secondaryHeroDescription: ENGLISH_PROJECT_PAGINATION_HERO_DESCRIPTION,
  });
}

export function getArabicProjectPaginationSeoState(
  searchParams?: ListingPaginationSearchParams | null,
) {
  return getListingPaginationSeoState({
    route: "/ar/projects",
    searchParams,
    locale: "ar",
    secondaryHeroDescription: ARABIC_PROJECT_PAGINATION_HERO_DESCRIPTION,
  });
}

export function getEnglishProjectPaginationMetadata(
  paginationSeo: ListingPaginationSeoState,
  isIndexable = true,
): Metadata {
  const metadataPage = isIndexable ? paginationSeo.page : 1;
  const canonicalUrl = buildCanonicalUrl(
    isIndexable ? paginationSeo.canonicalRoute : "/projects",
  );
  const arabicUrl = buildCanonicalUrl("/ar/projects");
  const title = appendListingPaginationReference(
    PROJECTS_PAGE_META_TITLE,
    metadataPage,
    "en",
  );
  const description = appendListingPaginationReference(
    PROJECTS_PAGE_DESCRIPTION,
    metadataPage,
    "en",
  );

  return {
    title,
    description,
    keywords: PROJECTS_PAGE_KEYWORDS,
    robots: {
      index: isIndexable,
      follow: true,
    },
    alternates: {
      canonical: canonicalUrl,
      languages: {
        en: canonicalUrl,
        ar: arabicUrl,
        "x-default": canonicalUrl,
      },
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
    },
  };
}

export function getArabicProjectPaginationMetadata(
  paginationSeo: ListingPaginationSeoState,
  isIndexable = true,
): Metadata {
  const metadataPage = isIndexable ? paginationSeo.page : 1;
  const canonicalUrl = buildCanonicalUrl(
    isIndexable ? paginationSeo.canonicalRoute : "/ar/projects",
  );
  const englishUrl = buildCanonicalUrl(
    isIndexable && paginationSeo.page > 1
      ? `/projects?page=${paginationSeo.page}`
      : "/projects",
  );
  const title = appendListingPaginationReference(
    ARABIC_PROJECTS_PAGE_META_TITLE,
    metadataPage,
    "ar",
  );
  const description = appendListingPaginationReference(
    ARABIC_PROJECTS_PAGE_DESCRIPTION,
    metadataPage,
    "ar",
  );

  return {
    title,
    description,
    keywords: ARABIC_PROJECTS_PAGE_KEYWORDS,
    robots: {
      index: isIndexable,
      follow: true,
    },
    alternates: {
      canonical: canonicalUrl,
      languages: {
        ar: canonicalUrl,
        en: englishUrl,
        "x-default": englishUrl,
      },
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
    },
  };
}
