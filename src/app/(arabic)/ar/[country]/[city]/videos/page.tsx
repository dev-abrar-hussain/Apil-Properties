import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CountryVideosPageTemplate from "@/components/ar_components/apil-ui/videos/CountryVideosPageTemplate";
import { fetchCityPageStaticParams } from "@/utils/cityPageFetch";
import { fetchCityVideosPageData } from "@/utils/countryVideosPageFetch";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";
import {
  getListingPaginationPage,
  isListingPaginationPageOutOfRange,
} from "@/utils/listingPaginationSeo";
import {
  getArabicVideoPaginationMetadata,
  getArabicVideoPaginationSeoState,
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

export async function generateStaticParams() {
  return fetchCityPageStaticParams("ar");
}

function getSearchQuery(search?: string | string[]) {
  const value = Array.isArray(search) ? search[0] : search;
  return value?.trim() || undefined;
}

export async function generateMetadata({
  params,
  searchParams,
}: CityVideosRouteProps): Promise<Metadata> {
  const { country, city } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedPage = getListingPaginationPage(resolvedSearchParams);
  const page = prefixArabicPageRoutes(
    await fetchCityVideosPageData({
      countrySlug: country,
      citySlug: city,
      searchQuery: getSearchQuery(resolvedSearchParams?.search),
      page: requestedPage,
      locale: "ar",
    }),
  );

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

  const paginationSeo = getArabicVideoPaginationSeoState({
    route: page.route,
    searchParams: resolvedSearchParams,
  });

  return getArabicVideoPaginationMetadata(page, paginationSeo);
}

export default async function CityVideosPage({
  params,
  searchParams,
}: CityVideosRouteProps) {
  const { country, city } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedPage = getListingPaginationPage(resolvedSearchParams);
  const page = prefixArabicPageRoutes(
    await fetchCityVideosPageData({
      countrySlug: country,
      citySlug: city,
      searchQuery: getSearchQuery(resolvedSearchParams?.search),
      page: requestedPage,
      locale: "ar",
    }),
  );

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

  const paginationSeo = getArabicVideoPaginationSeoState({
    route: page.route,
    searchParams: resolvedSearchParams,
  });

  return (
    <CountryVideosPageTemplate
      page={page}
      baseUrl={process.env.NEXT_PUBLIC_AR_BASE_URL}
      paginationSeo={paginationSeo}
    />
  );
}
