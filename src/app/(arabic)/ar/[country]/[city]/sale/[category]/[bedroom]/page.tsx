import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SaleCategoryPageTemplate from "@/components/ar_components/apil-ui/sale/SaleCategoryPageTemplate";
import { resolveSaleCategoryPage } from "@/data/ar/saleCategoryPages";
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
      bedroomSlug: bedroom,
      locale: "ar",
    }),
  );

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
    locale: "ar",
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
      bedroomSlug: bedroom,
      locale: "ar",
    }),
  );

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
    bedroomSlug: bedroom,
    propertyPage: requestedPage,
    locale: "ar",
    ...propertySort.apiOptions,
  });

  return (
    <SaleCategoryPageTemplate
      page={bedroomPage}
      baseUrl={process.env.NEXT_PUBLIC_AR_BASE_URL}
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
