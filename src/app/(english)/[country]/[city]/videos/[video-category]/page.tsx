import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CountryVideoCategoryPageTemplate from "../../../../../../components/apil-ui/videos/CountryVideoCategoryPageTemplate";
import { fetchCityVideoCategoryPageData } from "@/utils/countryVideosPageFetch";
import {
  getListingPaginationPage,
  isListingPaginationPageOutOfRange,
} from "@/utils/listingPaginationSeo";
import {
  getEnglishVideoPaginationMetadata,
  getEnglishVideoPaginationSeoState,
} from "@/utils/videoPaginationSeo";

export const dynamic = "force-dynamic";

interface CityVideoCategoryRouteProps {
  params: Promise<{
    country: string;
    city: string;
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
}: CityVideoCategoryRouteProps): Promise<Metadata> {
  const { country, city, "video-category": categorySlug } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedPage = getListingPaginationPage(resolvedSearchParams);
  const page = await fetchCityVideoCategoryPageData({
    countrySlug: country,
    citySlug: city,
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

export default async function CityVideoCategoryPage({
  params,
  searchParams,
}: CityVideoCategoryRouteProps) {
  const { country, city, "video-category": categorySlug } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedPage = getListingPaginationPage(resolvedSearchParams);
  const page = await fetchCityVideoCategoryPageData({
    countrySlug: country,
    citySlug: city,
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
