import type { Metadata } from "next";
import { notFound } from "next/navigation";
import OffPlanCountryTemplate from "@/components/ar_components/apil-ui/country/offplan/OffPlanCountryTemplate";
import { fetchCountryPageSlugs } from "@/utils/countryPageFetch";
import { fetchCountryOffPlanApiPage } from "@/utils/countryOffPlanPageFetch";
import {
  fetchRelatedProjects,
  fetchRelatedProperties,
  getPropertySectionPagination,
  PROPERTY_SECTION_PAGE_SIZE,
  type ListingSearchParams,
} from "@/utils/relatedListings";
import { getSeoMetadataFromCommonListing } from "@/utils/commonListingContent";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";
import { getPropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";
import { getPropertySortState } from "@/utils/propertySort";

export const dynamic = "force-dynamic";

interface OffPlanCountryRouteProps {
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
}: OffPlanCountryRouteProps): Promise<Metadata> {
  const { country: countrySlug } = await params;
  const resolvedSearchParams = await searchParams;
  const country = prefixArabicPageRoutes(
    await fetchCountryOffPlanApiPage(countrySlug, "ar"),
  );

  if (!country || country.offPlan.apiContentBacked === false) {
    notFound();
  }

  const offPlan = country.offPlan;
  const paginationSeo = getPropertyPaginationSeoState({
    route: offPlan.route,
    searchParams: resolvedSearchParams,
    locale: "ar",
  });

  return getSeoMetadataFromCommonListing({ page: offPlan, paginationSeo });
}

export default async function OffPlanCountryPage({
  params,
  searchParams,
}: OffPlanCountryRouteProps) {
  const { country: countrySlug } = await params;
  const resolvedSearchParams = await searchParams;
  const country = prefixArabicPageRoutes(
    await fetchCountryOffPlanApiPage(countrySlug, "ar"),
  );

  if (!country || country.offPlan.apiContentBacked === false) {
    notFound();
  }

  const paginationSeo = getPropertyPaginationSeoState({
    route: country.offPlan.route,
    searchParams: resolvedSearchParams,
    locale: "ar",
  });
  const requestedPage = paginationSeo.page;
  const propertySort = getPropertySortState(resolvedSearchParams);

  let projects: any[] = [];
  let totalProjects: number | undefined;
  let properties: any[] = [];
  let totalProperties: number | undefined;
  let currentPropertyPage: number | undefined;
  let lastPropertyPage: number | undefined;
  let propertyPerPage: number | undefined;

  try {
    const [projectsRes, propertiesRes] = await Promise.all([
      fetchRelatedProjects({
        countrySlug,
        transactionType: "offplan",
        perPage: 4,
        locale: "ar",
        ...propertySort.apiOptions,
      }),
      fetchRelatedProperties({
        countrySlug,
        transactionType: "offplan",
        perPage: PROPERTY_SECTION_PAGE_SIZE,
        page: requestedPage,
        locale: "ar",
      }),
    ]);

    projects = projectsRes.projects;
    totalProjects = projectsRes.total;
    properties = propertiesRes.properties;
    totalProperties = propertiesRes.total;
    currentPropertyPage = propertiesRes.currentPage;
    lastPropertyPage = propertiesRes.lastPage;
    propertyPerPage = propertiesRes.perPage;
  } catch (error) {
    console.error("Error fetching Arabic off-plan country page data:", error);
  }

  return (
    <OffPlanCountryTemplate
      country={country}
      baseUrl={process.env.NEXT_PUBLIC_AR_BASE_URL}
      projects={projects}
      totalProjects={totalProjects}
      properties={properties}
      totalProperties={totalProperties}
      paginationSeo={paginationSeo}
      propertyPagination={getPropertySectionPagination({
        basePath: country.offPlan.route,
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
