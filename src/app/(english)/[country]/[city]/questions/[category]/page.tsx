import type { Metadata } from "next";
import { notFound } from "next/navigation";
import QuestionsPageTemplate from "@/components/apil-ui/questions/QuestionsPageTemplate";
import { fetchCityQuestionCategoryPageData } from "@/utils/questionsPageFetch";
import {
  getListingPaginationPage,
  isListingPaginationPageOutOfRange,
} from "@/utils/listingPaginationSeo";
import {
  getEnglishQuestionPaginationMetadata,
  getEnglishQuestionPaginationSeoState,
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
  const page = await fetchCityQuestionCategoryPageData({
    countrySlug: country,
    citySlug: city,
    categorySlug: category,
    pageNumber: requestedPage,
  });

  if (!page) notFound();

  if (
    isListingPaginationPageOutOfRange(
      requestedPage,
      page.pagination.lastPage,
    )
  ) {
    notFound();
  }

  const paginationSeo = getEnglishQuestionPaginationSeoState({
    route: page.canonicalUrl || page.route,
    searchParams: resolvedSearchParams,
  });

  return getEnglishQuestionPaginationMetadata(page, paginationSeo);
}

export default async function CityQuestionCategoryPage({
  params,
  searchParams,
}: RouteProps) {
  const { country, city, category } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedPage = getListingPaginationPage(resolvedSearchParams);
  const page = await fetchCityQuestionCategoryPageData({
    countrySlug: country,
    citySlug: city,
    categorySlug: category,
    pageNumber: requestedPage,
  });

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

  const paginationSeo = getEnglishQuestionPaginationSeoState({
    route: page.canonicalUrl || page.route,
    searchParams: resolvedSearchParams,
  });

  return (
    <QuestionsPageTemplate
      page={page}
      baseUrl={process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}
      paginationSeo={paginationSeo}
    />
  );
}
