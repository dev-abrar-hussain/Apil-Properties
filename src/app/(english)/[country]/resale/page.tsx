import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ResaleCountryTemplate from "../../../../components/apil-ui/country/resale/ResaleCountryTemplate";
import { getCountryPageSlugs } from "@/data/countries";
import { fetchCountryResaleApiPage } from "@/utils/countrySalePageFetch";
import {
  fetchRelatedProperties,
  getPropertySectionPagination,
  PROPERTY_SECTION_PAGE_SIZE,
  type ListingSearchParams,
} from "@/utils/relatedListings";
import type { IPropertyResponse } from "@/types/property";
import { getSeoMetadataFromCommonListing } from "@/utils/commonListingContent";
import { getPropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";
import { getPropertySortState } from "@/utils/propertySort";

export const dynamic = "force-dynamic";

interface ResaleCountryRouteProps {
  params: Promise<{
    country: string;
  }>;
  searchParams?: Promise<ListingSearchParams>;
}

export function generateStaticParams() {
  return getCountryPageSlugs().map((country) => ({ country }));
}

export async function generateMetadata({
  params,
  searchParams,
}: ResaleCountryRouteProps): Promise<Metadata> {
  const { country: countrySlug } = await params;
  const resolvedSearchParams = await searchParams;
  const country = await fetchCountryResaleApiPage(countrySlug);

  if (!country || country.resale.apiContentBacked === false) {
    notFound();
  }

  const resale = country.resale;
  const paginationSeo = getPropertyPaginationSeoState({
    route: resale.route,
    searchParams: resolvedSearchParams,
    locale: "en",
  });

  return getSeoMetadataFromCommonListing({ page: resale, paginationSeo });
}

export default async function ResaleCountryPage({
  params,
  searchParams,
}: ResaleCountryRouteProps) {
  const { country: countrySlug } = await params;
  const resolvedSearchParams = await searchParams;
  const country = await fetchCountryResaleApiPage(countrySlug);

  if (!country || country.resale.apiContentBacked === false) {
    notFound();
  }

  const paginationSeo = getPropertyPaginationSeoState({
    route: country.resale.route,
    searchParams: resolvedSearchParams,
    locale: "en",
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
      ...propertySort.apiOptions,
    });

    properties = propertiesRes.properties;
    totalProperties = propertiesRes.total;
    currentPropertyPage = propertiesRes.currentPage;
    lastPropertyPage = propertiesRes.lastPage;
    propertyPerPage = propertiesRes.perPage;
  } catch (error) {
    console.error("Error fetching resale country page data:", error);
  }

  return (
    <ResaleCountryTemplate
      country={country}
      baseUrl={process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}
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
