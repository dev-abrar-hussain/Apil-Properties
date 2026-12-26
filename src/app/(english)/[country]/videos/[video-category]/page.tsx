import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CountryVideoCategoryPageTemplate from "../../../../../components/apil-ui/videos/CountryVideoCategoryPageTemplate";
import { fetchCountryVideoCategoryPageData } from "@/utils/countryVideosPageFetch";
import {
  getListingPaginationPage,
  isListingPaginationPageOutOfRange,
} from "@/utils/listingPaginationSeo";
import {
  getEnglishVideoPaginationMetadata,
  getEnglishVideoPaginationSeoState,
} from "@/utils/videoPaginationSeo";

export const dynamic = "force-dynamic";

interface CountryVideoCategoryRouteProps {
  params: Promise<{
    country: string;
    "video-category": string;
  }>;
  searchParams?: Promise<{
    page?: string | string[];
  }>;
}

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
  searchParams,
}: CountryVideoCategoryRouteProps): Promise<Metadata> {
  const { country, "video-category": categorySlug } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedPage = getListingPaginationPage(resolvedSearchParams);
  const page = await fetchCountryVideoCategoryPageData({
    countrySlug: country,
    categorySlug,
    page: requestedPage,
  });

  if (!page) notFound();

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

export default async function CountryVideoCategoryPage({
  params,
  searchParams,
}: CountryVideoCategoryRouteProps) {
  const { country, "video-category": categorySlug } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedPage = getListingPaginationPage(resolvedSearchParams);
  const page = await fetchCountryVideoCategoryPageData({
    countrySlug: country,
    categorySlug,
    page: requestedPage,
  });

  if (!page) {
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
    <CountryVideoCategoryPageTemplate
      page={page}
      baseUrl={process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}
      paginationSeo={paginationSeo}
    />
  );
}
