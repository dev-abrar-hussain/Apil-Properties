import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SaleCategoryPageTemplate from "../../../../../components/apil-ui/sale/SaleCategoryPageTemplate";
import {
  getCountrySaleCategoryStaticParams,
  resolveSaleCategoryPage,
} from "@/data/saleCategoryPages";
import { fetchSaleCategoryPageListings } from "@/utils/saleCategoryFetch";
import {
  fetchAndApplyCommonListingContent,
  getSeoMetadataFromCommonListing,
} from "@/utils/commonListingContent";
import {
  getPropertySectionPagination,
  type ListingSearchParams,
} from "@/utils/relatedListings";
import { getPropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";
import { getPropertySortState } from "@/utils/propertySort";

export const revalidate = 0;

interface CountrySaleCategoryRouteProps {
  params: Promise<{
    country: string;
    category: string;
  }>;
  searchParams?: Promise<ListingSearchParams>;
}

export function generateStaticParams() {
  return getCountrySaleCategoryStaticParams();
}

export async function generateMetadata({
  params,
  searchParams,
}: CountrySaleCategoryRouteProps): Promise<Metadata> {
  const { country, category } = await params;
  const resolvedSearchParams = await searchParams;
  const page = await resolveSaleCategoryPage({
    countrySlug: country,
    categorySlug: category,
  });

  if (!page) {
    notFound();
  }

  const contentPage = await fetchAndApplyCommonListingContent(page, {
    countrySlug: page.countrySlug,
    transactionType: "sale",
    categorySlug: page.categorySlug,
  });

  if (contentPage.apiContentBacked === false) {
    notFound();
  }

  const paginationSeo = getPropertyPaginationSeoState({
    route: contentPage.route,
    searchParams: resolvedSearchParams,
    locale: "en",
  });

  return getSeoMetadataFromCommonListing({
    page: contentPage,
    paginationSeo,
  });
}

export default async function CountrySaleCategoryPage({
  params,
  searchParams,
}: CountrySaleCategoryRouteProps) {
  const { country, category } = await params;
  const resolvedSearchParams = await searchParams;
  const page = await resolveSaleCategoryPage({
    countrySlug: country,
    categorySlug: category,
  });

  if (!page) {
    notFound();
  }

  const contentPage = await fetchAndApplyCommonListingContent(page, {
    countrySlug: page.countrySlug,
    transactionType: "sale",
    categorySlug: page.categorySlug,
  });

  if (contentPage.apiContentBacked === false) {
    notFound();
  }

  const paginationSeo = getPropertyPaginationSeoState({
    route: contentPage.route,
    searchParams: resolvedSearchParams,
    locale: "en",
  });
  const requestedPage = paginationSeo.page;
  const propertySort = getPropertySortState(resolvedSearchParams);

  const {
    properties,
    projects,
    totalProperties,
    currentPropertyPage,
    lastPropertyPage,
    propertyPerPage,
  } = await fetchSaleCategoryPageListings({
    countrySlug: contentPage.countrySlug,
    category: contentPage.category,
    propertyPage: requestedPage,
    ...propertySort.apiOptions,
  });

  return (
    <SaleCategoryPageTemplate
      page={contentPage}
      baseUrl={process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}
      properties={properties}
      projects={projects}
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
