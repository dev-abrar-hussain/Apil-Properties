import type { Metadata } from "next";
import type {
  QuestionsCategoryPageData,
  QuestionsLocationPageData,
} from "@/utils/questionsPageFetch";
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

export const ENGLISH_QUESTION_PAGINATION_HERO_DESCRIPTION =
  "Browse more real estate questions and expert answers from APIL Properties for buyers, sellers and investors.";

export const ARABIC_QUESTION_PAGINATION_HERO_DESCRIPTION =
  "تصفح المزيد من الأسئلة العقارية وإجابات الخبراء من أبيل العقارية للمشترين والبائعين والمستثمرين.";

export function getEnglishQuestionPaginationSeoState({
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
    secondaryHeroDescription: ENGLISH_QUESTION_PAGINATION_HERO_DESCRIPTION,
  });
}

export function getArabicQuestionPaginationSeoState({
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
    secondaryHeroDescription: ARABIC_QUESTION_PAGINATION_HERO_DESCRIPTION,
  });
}

export function getEnglishQuestionPaginationMetadata(
  page: QuestionsLocationPageData | QuestionsCategoryPageData,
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
      images: page.hero.image
        ? [
            {
              url: page.hero.image,
              alt: page.hero.imageAlt,
            },
          ]
        : undefined,
    },
  };
}

export function getArabicQuestionPaginationMetadata(
  page: QuestionsLocationPageData | QuestionsCategoryPageData,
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
      images: page.hero.image
        ? [
            {
              url: page.hero.image,
              alt: page.hero.imageAlt,
            },
          ]
        : undefined,
    },
  };
}

