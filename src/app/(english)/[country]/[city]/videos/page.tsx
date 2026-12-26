import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CountryVideosPageTemplate from "../../../../../components/apil-ui/videos/CountryVideosPageTemplate";
import { getCityPageStaticParams } from "@/data/cities";
import { fetchCityVideosPageData } from "@/utils/countryVideosPageFetch";
import {
  getListingPaginationPage,
  isListingPaginationPageOutOfRange,
} from "@/utils/listingPaginationSeo";
import {
  getEnglishVideoPaginationMetadata,
  getEnglishVideoPaginationSeoState,
} from "@/utils/videoPaginationSeo";

export const dynamic = "force-dynamic";

interface CityVideosRouteProps {
  params: Promise<{
    country: string;
    city: string;
  }>;
  searchParams?: Promise<{
    search?: string | string[];
    page?: string | string[];
  }>;
}

export function generateStaticParams() {
  return getCityPageStaticParams();
}

export async function generateMetadata({
  params,
  searchParams,
}: CityVideosRouteProps): Promise<Metadata> {
  const { country, city } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedPage = getListingPaginationPage(resolvedSearchParams);
  const page = await fetchCityVideosPageData({
    countrySlug: country,
    citySlug: city,
    searchQuery: getSearchQuery(resolvedSearchParams?.search),
    page: requestedPage,
  });

  if (!page || page.apiContentBacked === false) notFound();

  if (
    page.pagination &&
    isListingPaginationPageOutOfRange(
      requestedPage,
      page.pagination.lastPage,
    )
  ) {
    notFound();
  }

  const paginationSeo = getEnglishVideoPaginationSeoState({
    route: page.route,
    searchParams: resolvedSearchParams,
  });

  return getEnglishVideoPaginationMetadata(page, paginationSeo);
}

function getSearchQuery(search?: string | string[]) {
  const value = Array.isArray(search) ? search[0] : search;
  return value?.trim() || undefined;
}

export default async function CityVideosPage({
  params,
  searchParams,
}: CityVideosRouteProps) {
  const { country, city } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedPage = getListingPaginationPage(resolvedSearchParams);
  const page = await fetchCityVideosPageData({
    countrySlug: country,
    citySlug: city,
    searchQuery: getSearchQuery(resolvedSearchParams?.search),
    page: requestedPage,
  });

  if (!page || page.apiContentBacked === false) {
    notFound();
  }

  if (
    page.pagination &&
    isListingPaginationPageOutOfRange(
      requestedPage,
      page.pagination.lastPage,
    )
  ) {
    notFound();
  }

  const paginationSeo = getEnglishVideoPaginationSeoState({
    route: page.route,
    searchParams: resolvedSearchParams,
  });

  return (
    <CountryVideosPageTemplate
      page={page}
      baseUrl={process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}
      paginationSeo={paginationSeo}
    />
  );
}
