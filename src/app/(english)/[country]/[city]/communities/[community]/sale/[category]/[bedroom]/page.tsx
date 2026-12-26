import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SaleCategoryPageTemplate from "@/components/apil-ui/sale/SaleCategoryPageTemplate";
import { resolveSaleCategoryPage } from "@/data/saleCategoryPages";
import {
  fetchAndApplyCommonListingContent,
  getSeoMetadataFromCommonListing,
} from "@/utils/commonListingContent";
import { fetchCommunityDetail } from "@/utils/communityDetailFetch";
import {
  getPropertySectionPagination,
  type ListingSearchParams,
} from "@/utils/relatedListings";
import { fetchSaleCategoryPageListings } from "@/utils/saleCategoryFetch";
import { getPropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";
import { getPropertySortState } from "@/utils/propertySort";

export const revalidate = 0;

interface RouteProps {
  params: Promise<{
    country: string;
    city: string;
    community: string;
    category: string;
    bedroom: string;
  }>;
  searchParams?: Promise<ListingSearchParams>;
}

async function resolveCommunitySaleCategoryPage({
  country,
  city,
  community,
  category,
}: Awaited<RouteProps["params"]>) {
  const communityData = await fetchCommunityDetail(community);

  if (!communityData) {
    return { page: null, communityData: null };
  }

  const page = await resolveSaleCategoryPage({
    countrySlug: country,
    citySlug: city,
    communityData,
    categorySlug: category,
  });

  return { page, communityData };
}

export async function generateMetadata({
  params,
  searchParams,
}: RouteProps): Promise<Metadata> {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const { page } = await resolveCommunitySaleCategoryPage(resolvedParams);

  if (!page) {
    notFound();
  }

  const contentPage = await fetchAndApplyCommonListingContent(page, {
    countrySlug: page.countrySlug,
    citySlug: page.citySlug,
    communitySlug: page.communitySlug,
    transactionType: "sale",
    categorySlug: page.categorySlug,
    bedroomSlug: resolvedParams.bedroom,
  });

  if (contentPage.apiContentBacked === false) {
    notFound();
  }

  const bedroomRoute = `${contentPage.route}/${resolvedParams.bedroom}`;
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

export default async function CommunitySaleCategoryBedroomPage({
  params,
  searchParams,
}: RouteProps) {
  const resolvedParams = await params;
  const { page, communityData } =
    await resolveCommunitySaleCategoryPage(resolvedParams);
  const resolvedSearchParams = await searchParams;

  if (!page || !communityData) {
    notFound();
  }

  const contentPage = await fetchAndApplyCommonListingContent(page, {
    countrySlug: page.countrySlug,
    citySlug: page.citySlug,
    communitySlug: page.communitySlug,
    transactionType: "sale",
    categorySlug: page.categorySlug,
    bedroomSlug: resolvedParams.bedroom,
  });

  if (contentPage.apiContentBacked === false) {
    notFound();
  }

  const bedroomRoute = `${contentPage.route}/${resolvedParams.bedroom}`;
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
    communitySlug: communityData.slug,
    communityId: communityData.id,
    bedroomSlug: resolvedParams.bedroom,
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
      templateKeySuffix={resolvedParams.bedroom}
      bedroomSlug={resolvedParams.bedroom}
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
