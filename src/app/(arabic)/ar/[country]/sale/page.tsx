import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SalePageTemplate from "@/components/ar_components/apil-ui/sale/SalePageTemplate";
import { getCountrySalePageSlugs } from "@/data/ar/salePages";
import { fetchCountrySaleApiPage } from "@/utils/countrySalePageFetch";
import { fetchSalePageData } from "@/utils/cityPageFetch";
import { getSeoMetadataFromCommonListing } from "@/utils/commonListingContent";
import {
  getPropertySectionPagination,
  type ListingSearchParams,
} from "@/utils/relatedListings";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";
import { getPropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";
import { getPropertySortState } from "@/utils/propertySort";

export const dynamic = "force-dynamic";

interface SaleCountryRouteProps {
  params: Promise<{
    country: string;
  }>;
  searchParams?: Promise<ListingSearchParams>;
}

export async function generateStaticParams() {
  return (await getCountrySalePageSlugs()).map((country) => ({ country }));
}

export async function generateMetadata({
  params,
  searchParams,
}: SaleCountryRouteProps): Promise<Metadata> {
  const { country: countrySlug } = await params;
  const resolvedSearchParams = await searchParams;
  const page = prefixArabicPageRoutes(
    await fetchCountrySaleApiPage(countrySlug, "ar"),
  );

  if (!page || page.apiContentBacked === false) {
    notFound();
  }

  const paginationSeo = getPropertyPaginationSeoState({
    route: page.route,
    searchParams: resolvedSearchParams,
    locale: "ar",
  });

  return getSeoMetadataFromCommonListing({ page, paginationSeo });
}

export default async function SaleCountryPage({
  params,
  searchParams,
}: SaleCountryRouteProps) {
  const { country: countrySlug } = await params;
  const resolvedSearchParams = await searchParams;
  const page = prefixArabicPageRoutes(
    await fetchCountrySaleApiPage(countrySlug, "ar"),
  );

  if (!page || page.apiContentBacked === false) {
    notFound();
  }

  const paginationSeo = getPropertyPaginationSeoState({
    route: page.route,
    searchParams: resolvedSearchParams,
    locale: "ar",
  });
  const requestedPage = paginationSeo.page;
  const propertySort = getPropertySortState(resolvedSearchParams);

  const {
    offPlanProjects,
    resaleProperties,
    totalProperties,
    currentPropertyPage,
    lastPropertyPage,
    propertyPerPage,
  } = await fetchSalePageData(page, {
    propertyPage: requestedPage,
    locale: "ar",
    ...propertySort.apiOptions,
  });

  return (
    <SalePageTemplate
      page={page}
      baseUrl={process.env.NEXT_PUBLIC_AR_BASE_URL}
      offPlanProjects={offPlanProjects}
      resaleProperties={resaleProperties}
      paginationSeo={paginationSeo}
      propertyPagination={getPropertySectionPagination({
        basePath: page.route,
        requestedPage,
        currentPage: currentPropertyPage,
        lastPage: lastPropertyPage,
        total: totalProperties,
        perPage: propertyPerPage,
        queryParams: propertySort.queryParams,
      })}
    />
  );
}
