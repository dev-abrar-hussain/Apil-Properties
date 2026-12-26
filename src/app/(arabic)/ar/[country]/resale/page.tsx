import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ResaleCountryTemplate from "@/components/ar_components/apil-ui/country/resale/ResaleCountryTemplate";
import { fetchCountryPageSlugs } from "@/utils/countryPageFetch";
import { fetchCountryResaleApiPage } from "@/utils/countrySalePageFetch";
import {
  fetchRelatedProperties,
  getPropertySectionPagination,
  PROPERTY_SECTION_PAGE_SIZE,
  type ListingSearchParams,
} from "@/utils/relatedListings";
import type { IPropertyResponse } from "@/types/property";
import { getSeoMetadataFromCommonListing } from "@/utils/commonListingContent";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";
import { getPropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";
import { getPropertySortState } from "@/utils/propertySort";

export const dynamic = "force-dynamic";

interface ResaleCountryRouteProps {
  params: Promise<{
    country: string;
  }>;
  searchParams?: Promise<ListingSearchParams>;
}

export async function generateStaticParams() {
  return (await fetchCountryPageSlugs("ar")).map((country) => ({ country }));
}

export async function generateMetadata({
  params,
  searchParams,
}: ResaleCountryRouteProps): Promise<Metadata> {
  const { country: countrySlug } = await params;
  const resolvedSearchParams = await searchParams;
  const country = prefixArabicPageRoutes(
    await fetchCountryResaleApiPage(countrySlug, "ar"),
  );

  if (!country || country.resale.apiContentBacked === false) {
    notFound();
  }

  const resale = country.resale;
  const paginationSeo = getPropertyPaginationSeoState({
    route: resale.route,
    searchParams: resolvedSearchParams,
    locale: "ar",
  });

  return getSeoMetadataFromCommonListing({ page: resale, paginationSeo });
}

export default async function ResaleCountryPage({
  params,
  searchParams,
}: ResaleCountryRouteProps) {
  const { country: countrySlug } = await params;
  const resolvedSearchParams = await searchParams;
  const country = prefixArabicPageRoutes(
    await fetchCountryResaleApiPage(countrySlug, "ar"),
  );

  if (!country || country.resale.apiContentBacked === false) {
    notFound();
  }

  const paginationSeo = getPropertyPaginationSeoState({
    route: country.resale.route,
    searchParams: resolvedSearchParams,
    locale: "ar",
  });
  const requestedPage = paginationSeo.page;
  const propertySort = getPropertySortState(resolvedSearchParams);

  let properties: IPropertyResponse["data"] = [];
  let totalProperties: number | undefined;
  let currentPropertyPage: number | undefined;
  let lastPropertyPage: number | undefined;
  let propertyPerPage: number | undefined;

  try {
    const propertiesRes = await fetchRelatedProperties({
      countrySlug,
      countryId: country.countryId,
      transactionType: "resale",
      perPage: PROPERTY_SECTION_PAGE_SIZE,
      page: requestedPage,
      locale: "ar",
      ...propertySort.apiOptions,
    });

    properties = propertiesRes.properties;
    totalProperties = propertiesRes.total;
    currentPropertyPage = propertiesRes.currentPage;
    lastPropertyPage = propertiesRes.lastPage;
    propertyPerPage = propertiesRes.perPage;
  } catch (error) {
    console.error("Error fetching Arabic resale country page data:", error);
  }

  return (
    <ResaleCountryTemplate
      country={country}
      baseUrl={process.env.NEXT_PUBLIC_AR_BASE_URL}
      properties={properties}
      totalProperties={totalProperties}
      paginationSeo={paginationSeo}
      propertyPagination={getPropertySectionPagination({
        basePath: country.resale.route,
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
