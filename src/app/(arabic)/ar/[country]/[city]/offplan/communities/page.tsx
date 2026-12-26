import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CityCommunitiesPageTemplate from "@/components/ar_components/apil-ui/community/CityCommunitiesPageTemplate";
import type { CityCommunitiesPageData } from "@/data/ar/cityCommunities";
import {
  getCityCommunitiesStaticParams,
  resolveCityCommunitiesPage,
} from "@/data/ar/cityCommunities";
import { fetchCityCommunities } from "@/utils/cityCommunitiesFetch";
import {
  fetchAndApplyCommonListingContent,
  getSeoMetadataFromCommonListing,
} from "@/utils/commonListingContent";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";
import { getArabicCommunityPaginationSeoState } from "@/utils/communityPaginationSeo";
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
  const cityName = page.cityName;
  const countryName = page.countrySlug.toUpperCase();
  const title = `مجتمعات على الخارطة في ${cityName}`;
  const description = `استكشف مجتمعات ${cityName} التي تضم مشاريع على الخارطة وفرص استثمار جديدة.`;

  return {
    ...page,
    route,
    hero: {
      ...page.hero,
      title,
      description,
      imageAlt: `${title} مع APIL Properties`,
    },
    seo: {
      title: `${title} | APIL Properties`,
      description,
      keywords: `مجتمعات على الخارطة في ${cityName}, مشاريع على الخارطة في ${cityName}, مجتمعات جديدة للبيع في ${cityName}`,
    },
    breadcrumbs: [
      { label: "الرئيسية", href: "/" },
      { label: countryName, href: `/${page.countrySlug}` },
      {
        label: cityName,
        href: `/${page.countrySlug}/${page.citySlug}`,
      },
      { label: "على الخارطة", href: offplanRoute },
      { label: "المجتمعات", href: route },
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
  const page = prefixArabicPageRoutes(
    await resolveCityCommunitiesPage(country, city, "ar"),
  );

  if (!page) {
    notFound();
  }

  const offplanPage = prefixArabicPageRoutes(buildOffplanCommunitiesPage(page));
  const contentPage = prefixArabicPageRoutes(
    await fetchAndApplyCommonListingContent(offplanPage, {
      countrySlug: offplanPage.countrySlug,
      citySlug: offplanPage.citySlug,
      hub: "community-offplan",
      locale: "ar",
    }),
  );

  if (contentPage.apiContentBacked === false) {
    notFound();
  }

  const paginationSeo = getArabicCommunityPaginationSeoState({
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
  const page = prefixArabicPageRoutes(
    await resolveCityCommunitiesPage(country, city, "ar"),
  );

  if (!page) {
    notFound();
  }

  const offplanPage = prefixArabicPageRoutes(buildOffplanCommunitiesPage(page));
  const contentPage = prefixArabicPageRoutes(
    await fetchAndApplyCommonListingContent(offplanPage, {
      countrySlug: offplanPage.countrySlug,
      citySlug: offplanPage.citySlug,
      hub: "community-offplan",
      locale: "ar",
    }),
  );

  if (contentPage.apiContentBacked === false) {
    notFound();
  }

  const paginationSeo = getArabicCommunityPaginationSeoState({
    route: contentPage.route,
    searchParams: resolvedSearchParams,
  });

  const communitiesResult = await fetchCityCommunities(
    city,
    paginationSeo.page,
    20,
    searchQuery,
    country,
    { statusId: 3, locale: "ar" },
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
      baseUrl={process.env.NEXT_PUBLIC_AR_BASE_URL}
      communities={communitiesResult.communities}
      paginationMeta={communitiesResult.meta}
      searchQuery={searchQuery}
      paginationSeo={paginationSeo}
      getCommunityHref={(community) =>
        `/ar/${contentPage.countrySlug}/${contentPage.citySlug}/communities/${community.slug}/offplan`
      }
    />
  );
}
