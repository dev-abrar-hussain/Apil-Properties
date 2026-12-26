import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TransactionListingPageTemplate from "@/components/ar_components/apil-ui/transaction/TransactionListingPageTemplate";
import {
  getCityTransactionPage,
  type TransactionPageType,
} from "@/data/ar/transactionPages";
import {
  fetchCityOffPlanPageData,
  fetchCityResalePageData,
  resolveCityPage,
} from "@/utils/cityPageFetch";
import {
  fetchAndApplyCommonListingContent,
  fetchCommonListingAvailability,
  getSeoMetadataFromCommonListing,
} from "@/utils/commonListingContent";
import {
  getListingPageFromSearchParams,
  getPropertySectionPagination,
  type ListingSearchParams,
} from "@/utils/relatedListings";
import { getPropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";
import type { ApiLocale } from "@/utils/fetch";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";
import { getPropertySortState } from "@/utils/propertySort";
import { resolveCountryPage } from "@/utils/countryPageFetch";
import {
  fetchCityCommunities,
  mapCityCommunitiesToCards,
} from "@/utils/cityCommunitiesFetch";

interface TransactionRouteProps {
  params: Promise<{
    country: string;
    city: string;
  }>;
  searchParams?: Promise<ListingSearchParams>;
  transactionType: TransactionPageType;
  locale?: ApiLocale;
  enablePaginationSeo?: boolean;
}

function getRouteBaseUrl(locale?: ApiLocale) {
  return locale === "ar"
    ? process.env.NEXT_PUBLIC_AR_BASE_URL
    : process.env.NEXT_PUBLIC_DOMAIN_BASE_URL;
}

async function resolveCityTransactionPage({
  params,
  transactionType,
  locale,
}: TransactionRouteProps) {
  const { country, city } = await params;
  const [countryPage, cityPage] = await Promise.all([
    resolveCountryPage(country, locale),
    resolveCityPage(country, city, locale),
  ]);

  if (!countryPage || !cityPage) {
    return null;
  }

  const page = getCityTransactionPage({
    countrySlug: country,
    citySlug: city,
    transactionType,
    countryPage,
    cityPage,
  });

  return locale === "ar" ? prefixArabicPageRoutes(page) : page;
}

export async function generateCityTransactionMetadata(
  context: TransactionRouteProps,
): Promise<Metadata> {
  const resolvedSearchParams = await context.searchParams;
  const page = await resolveCityTransactionPage(context);

  if (!page) {
    notFound();
  }

  const contentPageResult = await fetchAndApplyCommonListingContent(page, {
    countrySlug: page.countrySlug,
    citySlug: page.citySlug,
    transactionType: page.transactionType,
    locale: context.locale,
  });
  const contentPage =
    context.locale === "ar"
      ? prefixArabicPageRoutes(contentPageResult)
      : contentPageResult;

  if (contentPage.apiContentBacked === false) {
    notFound();
  }

  const paginationSeo = context.enablePaginationSeo
    ? getPropertyPaginationSeoState({
        route: contentPage.route,
        searchParams: resolvedSearchParams,
        locale: context.locale === "ar" ? "ar" : "en",
      })
    : undefined;

  return getSeoMetadataFromCommonListing({
    page: contentPage,
    paginationSeo,
  });
}

export async function renderCityTransactionPage(
  context: TransactionRouteProps,
) {
  const page = await resolveCityTransactionPage(context);
  const resolvedSearchParams = await context.searchParams;

  if (!page) {
    notFound();
  }

  const contentPageResult = await fetchAndApplyCommonListingContent(page, {
    countrySlug: page.countrySlug,
    citySlug: page.citySlug,
    transactionType: page.transactionType,
    locale: context.locale,
  });
  const contentPage =
    context.locale === "ar"
      ? prefixArabicPageRoutes(contentPageResult)
      : contentPageResult;

  if (contentPage.apiContentBacked === false) {
    notFound();
  }

  const paginationSeo = context.enablePaginationSeo
    ? getPropertyPaginationSeoState({
        route: contentPage.route,
        searchParams: resolvedSearchParams,
        locale: context.locale === "ar" ? "ar" : "en",
      })
    : undefined;
  const requestedPage =
    paginationSeo?.page ?? getListingPageFromSearchParams(resolvedSearchParams);
  const propertySort = getPropertySortState(resolvedSearchParams);

  if (contentPage.transactionType === "offplan") {
    const [
      {
        projects,
        totalProjects,
        properties,
        totalProperties,
        currentPropertyPage,
        lastPropertyPage,
        propertyPerPage,
      },
      offplanCommunities,
      offplanCommunitiesHubAvailable,
    ] = await Promise.all([
      fetchCityOffPlanPageData({
        countrySlug: page.countrySlug,
        citySlug: page.citySlug,
        propertyPage: requestedPage,
        locale: context.locale,
        ...propertySort.apiOptions,
      }),
      fetchCityCommunities(page.citySlug, 1, 4, "", page.countrySlug, {
        statusId: 3,
        locale: context.locale,
      }),
      fetchCommonListingAvailability({
        countrySlug: page.countrySlug,
        citySlug: page.citySlug,
        hub: "community-offplan",
        locale: context.locale,
      }),
    ]);
    const offplanCommunityCards = mapCityCommunitiesToCards(
      offplanCommunities.communities,
      page.cityName,
      `/ar/${page.countrySlug}/${page.citySlug}/communities`,
      (community) =>
        `/ar/${page.countrySlug}/${page.citySlug}/communities/${community.slug}/offplan`,
      { locale: "ar" },
    );

    return (
      <TransactionListingPageTemplate
        page={contentPage}
        baseUrl={getRouteBaseUrl(context.locale)}
        projects={projects}
        properties={properties}
        offplanCommunities={offplanCommunityCards}
        communitiesHubAvailable={offplanCommunitiesHubAvailable}
        totalListings={(totalProjects || 0) + (totalProperties || 0)}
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

  const [
    {
      properties,
      totalProperties,
      currentPropertyPage,
      lastPropertyPage,
      propertyPerPage,
    },
    communitiesHubAvailable,
  ] = await Promise.all([
    fetchCityResalePageData(
      page.citySlug,
      page.countrySlug,
      requestedPage,
      context.locale,
      propertySort.apiOptions,
    ),
    fetchCommonListingAvailability({
      countrySlug: page.countrySlug,
      citySlug: page.citySlug,
      hub: "communities",
      locale: context.locale,
    }),
  ]);

  return (
    <TransactionListingPageTemplate
      page={contentPage}
      baseUrl={getRouteBaseUrl(context.locale)}
      properties={properties}
      totalListings={totalProperties}
      communitiesHubAvailable={communitiesHubAvailable}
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
