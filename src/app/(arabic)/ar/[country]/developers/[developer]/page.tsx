import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DeveloperDetailPageTemplate from "@/components/ar_components/apil-ui/developers/DeveloperDetailPageTemplate";
import {
  getDeveloperDetailStaticParams,
  resolveDeveloperDetailPage,
} from "@/data/ar/developers";
import { getSeoMetadataFromCommonListing } from "@/utils/commonListingContent";
import {
  getPropertySectionPagination,
  type ListingSearchParams,
} from "@/utils/relatedListings";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";
import {
  getPropertyPaginationPage,
  getPropertyPaginationSeoState,
} from "@/utils/propertyPaginationSeo";
import { getPropertySortState } from "@/utils/propertySort";

export const revalidate = 0;

interface DeveloperDetailRouteProps {
  params: Promise<{
    country: string;
    developer: string;
  }>;
  searchParams?: Promise<ListingSearchParams>;
}

export async function generateStaticParams() {
  return getDeveloperDetailStaticParams();
}

export async function generateMetadata({
  params,
  searchParams,
}: DeveloperDetailRouteProps): Promise<Metadata> {
  const { country, developer } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedPage = getPropertyPaginationPage(resolvedSearchParams);
  const propertySort = getPropertySortState(resolvedSearchParams);
  const page = prefixArabicPageRoutes(
    await resolveDeveloperDetailPage(
      country,
      developer,
      requestedPage,
      "ar",
      propertySort.apiOptions,
    ),
  );

  if (!page) {
    notFound();
  }

  const paginationSeo = getPropertyPaginationSeoState({
    route: page.route,
    searchParams: resolvedSearchParams,
    locale: "ar",
  });

  return getSeoMetadataFromCommonListing({ page, paginationSeo });
}

export default async function DeveloperDetailPage({
  params,
  searchParams,
}: DeveloperDetailRouteProps) {
  const { country, developer } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedPage = getPropertyPaginationPage(resolvedSearchParams);
  const propertySort = getPropertySortState(resolvedSearchParams);
  const page = prefixArabicPageRoutes(
    await resolveDeveloperDetailPage(
      country,
      developer,
      requestedPage,
      "ar",
      propertySort.apiOptions,
    ),
  );

  if (!page) {
    notFound();
  }

  const paginationSeo = getPropertyPaginationSeoState({
    route: page.route,
    searchParams: resolvedSearchParams,
    locale: "ar",
  });

  return (
    <DeveloperDetailPageTemplate
      page={page}
      baseUrl={process.env.NEXT_PUBLIC_AR_BASE_URL}
      paginationSeo={paginationSeo}
      propertyPagination={getPropertySectionPagination({
        basePath: page.route,
        requestedPage,
        currentPage: page.propertyCurrentPage,
        lastPage: page.propertyLastPage,
        total: page.propertyTotal,
        perPage: page.propertyPerPage,
        queryParams: propertySort.queryParams,
      })}
    />
  );
}
