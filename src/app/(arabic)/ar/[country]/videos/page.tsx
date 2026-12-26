import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CountryVideosPageTemplate from "@/components/ar_components/apil-ui/videos/CountryVideosPageTemplate";
import { fetchCountryPageSlugs } from "@/utils/countryPageFetch";
import { fetchCountryVideosPageData } from "@/utils/countryVideosPageFetch";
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

interface CountryVideosRouteProps {
  params: Promise<{
    country: string;
  }>;
  searchParams?: Promise<{
    search?: string | string[];
    page?: string | string[];
  }>;
}

export async function generateStaticParams() {
  return (await fetchCountryPageSlugs("ar")).map((country) => ({ country }));
}

function getSearchQuery(search?: string | string[]) {
  const value = Array.isArray(search) ? search[0] : search;
  return value?.trim() || undefined;
}

export async function generateMetadata({
  params,
  searchParams,
}: CountryVideosRouteProps): Promise<Metadata> {
  const { country } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedPage = getListingPaginationPage(resolvedSearchParams);
  const page = prefixArabicPageRoutes(
    await fetchCountryVideosPageData(country, {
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

export default async function CountryVideosPage({
  params,
  searchParams,
}: CountryVideosRouteProps) {
  const { country } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedPage = getListingPaginationPage(resolvedSearchParams);
  const page = prefixArabicPageRoutes(
    await fetchCountryVideosPageData(country, {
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
