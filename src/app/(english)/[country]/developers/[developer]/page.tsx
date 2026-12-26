import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DeveloperDetailPageTemplate from "../../../../../components/apil-ui/developers/DeveloperDetailPageTemplate";
import {
  getDeveloperDetailStaticParams,
  resolveDeveloperDetailPage,
} from "@/data/developers";
import { getSeoMetadataFromCommonListing } from "@/utils/commonListingContent";
import {
  getPropertySectionPagination,
  type ListingSearchParams,
} from "@/utils/relatedListings";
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
  const page = await resolveDeveloperDetailPage(
    country,
    developer,
    requestedPage,
    undefined,
    propertySort.apiOptions,
  );

  if (!page) {
    notFound();
  }

  const paginationSeo = getPropertyPaginationSeoState({
    route: page.route,
    searchParams: resolvedSearchParams,
    locale: "en",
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
  const page = await resolveDeveloperDetailPage(
    country,
    developer,
    requestedPage,
    undefined,
    propertySort.apiOptions,
  );

  if (!page) {
    notFound();
  }

  const paginationSeo = getPropertyPaginationSeoState({
    route: page.route,
    searchParams: resolvedSearchParams,
    locale: "en",
  });

  return (
    <DeveloperDetailPageTemplate
      page={page}
      baseUrl={process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}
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
