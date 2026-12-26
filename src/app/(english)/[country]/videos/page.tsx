import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CountryVideosPageTemplate from "../../../../components/apil-ui/videos/CountryVideosPageTemplate";
import { getCountryPageSlugs } from "@/data/countries";
import { fetchCountryVideosPageData } from "@/utils/countryVideosPageFetch";
import {
  getListingPaginationPage,
  isListingPaginationPageOutOfRange,
} from "@/utils/listingPaginationSeo";
import {
  getEnglishVideoPaginationMetadata,
  getEnglishVideoPaginationSeoState,
} from "@/utils/videoPaginationSeo";

export const dynamic = "force-dynamic";

interface CountryVideosRouteProps {
  params: Promise<{
    country: string;
  }>;
  searchParams?: Promise<{
    search?: string | string[];
    page?: string | string[];
  }>;
}

export function generateStaticParams() {
  return getCountryPageSlugs().map((country) => ({ country }));
}

export async function generateMetadata({
  params,
  searchParams,
}: CountryVideosRouteProps): Promise<Metadata> {
  const { country } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedPage = getListingPaginationPage(resolvedSearchParams);
  const page = await fetchCountryVideosPageData(country, {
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

export default async function CountryVideosPage({
  params,
  searchParams,
}: CountryVideosRouteProps) {
  const { country } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedPage = getListingPaginationPage(resolvedSearchParams);
  const page = await fetchCountryVideosPageData(country, {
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
