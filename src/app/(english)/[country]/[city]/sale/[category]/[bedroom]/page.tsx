import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SaleCategoryPageTemplate from "@/components/apil-ui/sale/SaleCategoryPageTemplate";
import { resolveSaleCategoryPage } from "@/data/saleCategoryPages";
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

interface CitySaleCategoryBedroomRouteProps {
  params: Promise<{
    country: string;
    city: string;
    category: string;
    bedroom: string;
  }>;
  searchParams?: Promise<ListingSearchParams>;
}

export async function generateMetadata({
  params,
  searchParams,
}: CitySaleCategoryBedroomRouteProps): Promise<Metadata> {
  const { country, city, category, bedroom } = await params;
  const resolvedSearchParams = await searchParams;
  const page = await resolveSaleCategoryPage({
    countrySlug: country,
    citySlug: city,
    categorySlug: category,
  });

  if (!page) {
    notFound();
  }

  const contentPage = await fetchAndApplyCommonListingContent(page, {
    countrySlug: page.countrySlug,
    citySlug: page.citySlug,
    transactionType: "sale",
    categorySlug: page.categorySlug,
    bedroomSlug: bedroom,
  });

  if (contentPage.apiContentBacked === false) {
    notFound();
  }

  const bedroomRoute = `${contentPage.route}/${bedroom}`;
  const bedroomPage = {
    ...contentPage,
    route: bedroomRoute,
    canonicalUrl: bedroomRoute,
  };
  const paginationSeo = getPropertyPaginationSeoState({
    route: bedroomRoute,
    searchParams: resolvedSearchParams,
    locale: "en",
  });

  return getSeoMetadataFromCommonListing({
    page: bedroomPage,
    paginationSeo,
  });
}

export default async function CitySaleCategoryBedroomPage({
  params,
  searchParams,
}: CitySaleCategoryBedroomRouteProps) {
  const { country, city, category, bedroom } = await params;
  const resolvedSearchParams = await searchParams;
  const page = await resolveSaleCategoryPage({
    countrySlug: country,
    citySlug: city,
    categorySlug: category,
  });

  if (!page) {
    notFound();
  }

  const contentPage = await fetchAndApplyCommonListingContent(page, {
    countrySlug: page.countrySlug,
    citySlug: page.citySlug,
    transactionType: "sale",
    categorySlug: page.categorySlug,
    bedroomSlug: bedroom,
  });

  if (contentPage.apiContentBacked === false) {
    notFound();
  }

  const bedroomRoute = `${contentPage.route}/${bedroom}`;
  const bedroomPage = {
    ...contentPage,
    route: bedroomRoute,
    canonicalUrl: bedroomRoute,
    recommended_searches: false,
    propertiesHeading: contentPage.hero.title,
    breadcrumbs: [
      ...page.breadcrumbs,
      { label: contentPage.hero.title, href: bedroomRoute },
    ],
  };
  const paginationSeo = getPropertyPaginationSeoState({
    route: bedroomRoute,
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
    citySlug: contentPage.citySlug,
    bedroomSlug: bedroom,
    propertyPage: requestedPage,
    ...propertySort.apiOptions,
  });

  return (
    <SaleCategoryPageTemplate
      page={bedroomPage}
      baseUrl={process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}
      properties={properties}
      projects={projects}
      showProjects={false}
      templateKeySuffix={bedroom}
      bedroomSlug={bedroom}
      paginationSeo={paginationSeo}
      propertyPagination={getPropertySectionPagination({
        basePath: bedroomRoute,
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
