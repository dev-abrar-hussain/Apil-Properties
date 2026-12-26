import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SaleCategoryPageTemplate from "@/components/ar_components/apil-ui/sale/SaleCategoryPageTemplate";
import {
  getCitySaleCategoryStaticParams,
  resolveSaleCategoryPage,
} from "@/data/ar/saleCategoryPages";
import { fetchSaleCategoryPageListings } from "@/utils/saleCategoryFetch";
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

interface CitySaleCategoryRouteProps {
  params: Promise<{
    country: string;
    city: string;
    category: string;
  }>;
  searchParams?: Promise<ListingSearchParams>;
}

export function generateStaticParams() {
  return getCitySaleCategoryStaticParams();
}

export async function generateMetadata({
  params,
  searchParams,
}: CitySaleCategoryRouteProps): Promise<Metadata> {
  const { country, city, category } = await params;
  const resolvedSearchParams = await searchParams;
  const page = prefixArabicPageRoutes(
    await resolveSaleCategoryPage({
      countrySlug: country,
      citySlug: city,
      categorySlug: category,
      locale: "ar",
    }),
  );

  if (!page) {
    notFound();
  }

  const contentPage = prefixArabicPageRoutes(
    await fetchAndApplyCommonListingContent(page, {
      countrySlug: page.countrySlug,
      citySlug: page.citySlug,
      transactionType: "sale",
      categorySlug: page.categorySlug,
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

export default async function CitySaleCategoryPage({
  params,
  searchParams,
}: CitySaleCategoryRouteProps) {
  const { country, city, category } = await params;
  const resolvedSearchParams = await searchParams;
  const page = prefixArabicPageRoutes(
    await resolveSaleCategoryPage({
      countrySlug: country,
      citySlug: city,
      categorySlug: category,
      locale: "ar",
    }),
  );

  if (!page) {
    notFound();
  }

  const contentPage = prefixArabicPageRoutes(
    await fetchAndApplyCommonListingContent(page, {
      countrySlug: page.countrySlug,
      citySlug: page.citySlug,
      transactionType: "sale",
      categorySlug: page.categorySlug,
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
    properties,
    projects,
    totalProperties,
    currentPropertyPage,
    lastPropertyPage,
    propertyPerPage,
  } = await fetchSaleCategoryPageListings({
    countrySlug: contentPage.countrySlug,
    category: contentPage.category,
    citySlug: contentPage.citySlug,
    propertyPage: requestedPage,
    locale: "ar",
    ...propertySort.apiOptions,
  });

  return (
    <SaleCategoryPageTemplate
      page={contentPage}
      baseUrl={process.env.NEXT_PUBLIC_AR_BASE_URL}
      properties={properties}
      projects={projects}
      showBedroomLinks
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
