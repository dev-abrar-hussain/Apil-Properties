import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CityCommunitiesPageTemplate from "../../../../../../components/apil-ui/community/CityCommunitiesPageTemplate";
import type { CityCommunitiesPageData } from "@/data/cityCommunities";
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

function buildOffplanCommunitiesPage(
  page: CityCommunitiesPageData,
): CityCommunitiesPageData {
  const route = `/${page.countrySlug}/${page.citySlug}/offplan/communities`;
  const offplanRoute = `/${page.countrySlug}/${page.citySlug}/offplan`;
  const title = `Off-Plan Communities in ${page.cityName}`;
  const description = `Explore ${page.cityName} communities with off-plan projects and new-launch property opportunities.`;

  return {
    ...page,
    route,
    hero: {
      ...page.hero,
      title,
      description,
      imageAlt: `${title} with APIL Properties`,
    },
    seo: {
      title: `${title} | APIL Properties`,
      description,
      keywords: `off-plan communities in ${page.cityName}, ${page.cityName} off-plan areas, new launch communities ${page.cityName}`,
    },
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: page.countrySlug.toUpperCase(), href: `/${page.countrySlug}` },
      {
        label: page.cityName,
        href: `/${page.countrySlug}/${page.citySlug}`,
      },
      { label: "Off-Plan", href: offplanRoute },
      { label: "Communities", href: route },
    ],
    heading: title,
    description,
  };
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

  const offplanPage = buildOffplanCommunitiesPage(page);
  const contentPage = await fetchAndApplyCommonListingContent(offplanPage, {
    countrySlug: offplanPage.countrySlug,
    citySlug: offplanPage.citySlug,
    hub: "community-offplan",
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

export default async function CityOffplanCommunitiesPage({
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

  const offplanPage = buildOffplanCommunitiesPage(page);
  const contentPage = await fetchAndApplyCommonListingContent(offplanPage, {
    countrySlug: offplanPage.countrySlug,
    citySlug: offplanPage.citySlug,
    hub: "community-offplan",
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
    { statusId: 3 },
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
      getCommunityHref={(community) =>
        `/${contentPage.countrySlug}/${contentPage.citySlug}/communities/${community.slug}/offplan`
      }
    />
  );
}
