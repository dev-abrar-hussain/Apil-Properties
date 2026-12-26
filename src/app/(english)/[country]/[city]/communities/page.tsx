import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CityCommunitiesPageTemplate from "../../../../../components/apil-ui/community/CityCommunitiesPageTemplate";
import {
  getCityCommunitiesStaticParams,
  resolveCityCommunitiesPage,
} from "@/data/cityCommunities";
import { fetchCityCommunities } from "@/utils/cityCommunitiesFetch";
import {
  fetchAndApplyCommonListingContent,
  getSeoMetadataFromCommonListing,
} from "@/utils/commonListingContent";
import { getEnglishCommunityPaginationSeoState } from "@/utils/communityPaginationSeo";
import { isListingPaginationPageOutOfRange } from "@/utils/listingPaginationSeo";

export const revalidate = 0;

interface RouteProps {
  params: Promise<{
    country: string;
    city: string;
  }>;
  searchParams?: Promise<{
    page?: string | string[];
    name?: string | string[];
  }>;
}

function getSearchQuery(name?: string | string[]) {
  const value = Array.isArray(name) ? name[0] : name;
  return value?.trim() ?? "";
}

export function generateStaticParams() {
  return getCityCommunitiesStaticParams();
}

export async function generateMetadata({
  params,
  searchParams,
}: RouteProps): Promise<Metadata> {
  const { country, city } = await params;
  const resolvedSearchParams = await searchParams;
  const page = await resolveCityCommunitiesPage(country, city);

  if (!page) {
    notFound();
  }

  const contentPage = await fetchAndApplyCommonListingContent(page, {
    countrySlug: page.countrySlug,
    citySlug: page.citySlug,
    hub: "communities",
  });

  if (contentPage.apiContentBacked === false) {
    notFound();
  }

  const paginationSeo = getEnglishCommunityPaginationSeoState({
    route: contentPage.route,
    searchParams: resolvedSearchParams,
  });

  return getSeoMetadataFromCommonListing({
    page: contentPage,
    paginationSeo,
  });
}

export default async function CityCommunitiesPage({
  params,
  searchParams,
}: RouteProps) {
  const { country, city } = await params;
  const resolvedSearchParams = await searchParams;
  const searchQuery = getSearchQuery(resolvedSearchParams?.name);
  const page = await resolveCityCommunitiesPage(country, city);

  if (!page) {
    notFound();
  }

  const contentPage = await fetchAndApplyCommonListingContent(page, {
    countrySlug: page.countrySlug,
    citySlug: page.citySlug,
    hub: "communities",
  });

  if (contentPage.apiContentBacked === false) {
    notFound();
  }

  const paginationSeo = getEnglishCommunityPaginationSeoState({
    route: contentPage.route,
    searchParams: resolvedSearchParams,
  });

  const communitiesResult = await fetchCityCommunities(
    city,
    paginationSeo.page,
    20,
    searchQuery,
    country,
  );

  if (
    communitiesResult.meta &&
    isListingPaginationPageOutOfRange(
      paginationSeo.page,
      communitiesResult.meta.last_page,
    )
  ) {
    notFound();
  }

  return (
    <CityCommunitiesPageTemplate
      page={contentPage}
      baseUrl={process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}
      communities={communitiesResult.communities}
      paginationMeta={communitiesResult.meta}
      searchQuery={searchQuery}
      paginationSeo={paginationSeo}
    />
  );
}
