import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SalePageTemplate from "@/components/ar_components/apil-ui/sale/SalePageTemplate";
import {
  getCitySalePageStaticParams,
  resolveCitySalePage,
} from "@/data/ar/salePages";
import { fetchSalePageData } from "@/utils/cityPageFetch";
import {
  fetchAndApplyCommonListingContent,
  getSeoMetadataFromCommonListing,
} from "@/utils/commonListingContent";
import {
  getPropertySectionPagination,
  type ListingSearchParams,
} from "@/utils/relatedListings";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";
import { getPropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";
import { getPropertySortState } from "@/utils/propertySort";

export const revalidate = 0;

interface RouteProps {
  params: Promise<{
    country: string;
    city: string;
  }>;
  searchParams?: Promise<ListingSearchParams>;
}

export function generateStaticParams() {
  return getCitySalePageStaticParams();
}

export async function generateMetadata({
  params,
  searchParams,
}: RouteProps): Promise<Metadata> {
  const { country, city } = await params;
  const resolvedSearchParams = await searchParams;
  const page = prefixArabicPageRoutes(
    await resolveCitySalePage(country, city, "ar"),
  );

  if (!page) {
    notFound();
  }

  const contentPage = prefixArabicPageRoutes(
    await fetchAndApplyCommonListingContent(page, {
      countrySlug: page.countrySlug,
      citySlug: page.citySlug,
      transactionType: "sale",
      locale: "ar",
    }),
  );

  if (contentPage.apiContentBacked === false) {
    notFound();
  }

  const paginationSeo = getPropertyPaginationSeoState({
    route: contentPage.route,
    searchParams: resolvedSearchParams,
    locale: "ar",
  });

  return getSeoMetadataFromCommonListing({
    page: contentPage,
    paginationSeo,
  });
}

export default async function CitySalePage({
  params,
  searchParams,
}: RouteProps) {
  const { country, city } = await params;
  const resolvedSearchParams = await searchParams;
  const page = prefixArabicPageRoutes(
    await resolveCitySalePage(country, city, "ar"),
  );

  if (!page) {
    notFound();
  }

  const contentPage = prefixArabicPageRoutes(
    await fetchAndApplyCommonListingContent(page, {
      countrySlug: page.countrySlug,
      citySlug: page.citySlug,
      transactionType: "sale",
      locale: "ar",
    }),
  );

  if (contentPage.apiContentBacked === false) {
    notFound();
  }

  const paginationSeo = getPropertyPaginationSeoState({
    route: contentPage.route,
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
  } = await fetchSalePageData(contentPage, {
    propertyPage: requestedPage,
    locale: "ar",
    ...propertySort.apiOptions,
  });

  return (
    <SalePageTemplate
      page={contentPage}
      baseUrl={process.env.NEXT_PUBLIC_AR_BASE_URL}
      offPlanProjects={offPlanProjects}
      resaleProperties={resaleProperties}
      paginationSeo={paginationSeo}
      propertyPagination={getPropertySectionPagination({
        basePath: contentPage.route,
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
