import type { Metadata } from "next";
import { notFound } from "next/navigation";
import QuestionsPageTemplate from "@/components/ar_components/apil-ui/questions/QuestionsPageTemplate";
import {
  fetchCityQuestionCategoryPageData,
} from "@/utils/questionsPageFetch";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";
import {
  getListingPaginationPage,
  isListingPaginationPageOutOfRange,
} from "@/utils/listingPaginationSeo";
import {
  getArabicQuestionPaginationMetadata,
  getArabicQuestionPaginationSeoState,
} from "@/utils/questionPaginationSeo";

export const revalidate = 0;

interface RouteProps {
  params: Promise<{
    country: string;
    city: string;
    category: string;
  }>;
  searchParams?: Promise<{
    page?: string | string[];
  }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: RouteProps): Promise<Metadata> {
  const { country, city, category } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedPage = getListingPaginationPage(resolvedSearchParams);
  const page = prefixArabicPageRoutes(
    await fetchCityQuestionCategoryPageData({
      countrySlug: country,
      citySlug: city,
      categorySlug: category,
      pageNumber: requestedPage,
      locale: "ar",
    }),
  );

  if (!page) notFound();

  if (
    isListingPaginationPageOutOfRange(
      requestedPage,
      page.pagination.lastPage,
    )
  ) {
    notFound();
  }

  const paginationSeo = getArabicQuestionPaginationSeoState({
    route: page.canonicalUrl || page.route,
    searchParams: resolvedSearchParams,
  });

  return getArabicQuestionPaginationMetadata(page, paginationSeo);
}

export default async function CityQuestionCategoryPage({
  params,
  searchParams,
}: RouteProps) {
  const { country, city, category } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedPage = getListingPaginationPage(resolvedSearchParams);
  const page = prefixArabicPageRoutes(
    await fetchCityQuestionCategoryPageData({
      countrySlug: country,
      citySlug: city,
      categorySlug: category,
      pageNumber: requestedPage,
      locale: "ar",
    }),
  );

  if (!page) {
    notFound();
  }

  if (
    isListingPaginationPageOutOfRange(
      requestedPage,
      page.pagination.lastPage,
    )
  ) {
    notFound();
  }

  const paginationSeo = getArabicQuestionPaginationSeoState({
    route: page.canonicalUrl || page.route,
    searchParams: resolvedSearchParams,
  });

  return (
    <QuestionsPageTemplate
      page={page}
      baseUrl={process.env.NEXT_PUBLIC_AR_BASE_URL}
      paginationSeo={paginationSeo}
    />
  );
}
