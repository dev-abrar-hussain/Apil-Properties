import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TransactionListingPageTemplate from "@/components/ar_components/apil-ui/transaction/TransactionListingPageTemplate";
import SalePageTemplate from "@/components/ar_components/apil-ui/sale/SalePageTemplate";
import {
  getCommunityTransactionPage,
  type TransactionPageType,
} from "@/data/ar/transactionPages";
import { getCommunitySalePage } from "@/data/ar/salePages";
import { fetchCommunityDetail } from "@/utils/communityDetailFetch";
import {
  fetchCommunityOffPlanPageData,
  fetchCommunityResalePageData,
  fetchSalePageData,
} from "@/utils/cityPageFetch";
import {
  fetchAndApplyCommonListingContent,
  getSeoMetadataFromCommonListing,
} from "@/utils/commonListingContent";
import {
  getListingPageFromSearchParams,
  getPropertySectionPagination,
  type ListingSearchParams,
} from "@/utils/relatedListings";
import type { ApiLocale } from "@/utils/fetch";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";
import { getPropertySortState } from "@/utils/propertySort";
import { resolveCountryPage } from "@/utils/countryPageFetch";
import { resolveCityPage } from "@/utils/cityPageFetch";
import { getPropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";

interface CommunityRouteParams {
  country: string;
  city: string;
  community: string;
}

interface CommunityRouteProps {
  params: Promise<CommunityRouteParams>;
  searchParams?: Promise<ListingSearchParams>;
  locale?: ApiLocale;
  enablePaginationSeo?: boolean;
}

function localizePageRoutes<T>(page: T, locale?: ApiLocale) {
  return locale === "ar" ? prefixArabicPageRoutes(page) : page;
}

function getRouteBaseUrl(locale?: ApiLocale) {
  return locale === "ar"
    ? process.env.NEXT_PUBLIC_AR_BASE_URL
    : process.env.NEXT_PUBLIC_DOMAIN_BASE_URL;
}

async function resolveCommunityRouteData(props: CommunityRouteProps) {
  const { country, city, community } = await props.params;
  const [communityData, countryPage, cityPage] = await Promise.all([
    fetchCommunityDetail(community, props.locale),
    resolveCountryPage(country, props.locale),
    resolveCityPage(country, city, props.locale),
  ]);

  return { country, city, communityData, countryPage, cityPage };
}

export async function generateCommunityTransactionMetadata(
  props: CommunityRouteProps,
  transactionType: TransactionPageType,
): Promise<Metadata> {
  const resolvedSearchParams = await props.searchParams;
  const { country, city, communityData, countryPage, cityPage } =
    await resolveCommunityRouteData(props);

  if (!communityData || !countryPage || !cityPage) {
    notFound();
  }

  const page = localizePageRoutes(
    getCommunityTransactionPage({
      countrySlug: country,
      citySlug: city,
      communityData,
      transactionType,
      countryPage,
      cityPage,
    }),
    props.locale,
  );

  if (!page) {
    notFound();
  }

  const contentPage = localizePageRoutes(
    await fetchAndApplyCommonListingContent(page, {
      countrySlug: page.countrySlug,
      citySlug: page.citySlug,
      communitySlug: page.communitySlug,
      transactionType: page.transactionType,
      locale: props.locale,
    }),
    props.locale,
  );

  if (contentPage.apiContentBacked === false) {
    notFound();
  }

  const paginationSeo = props.enablePaginationSeo
    ? getPropertyPaginationSeoState({
        route: contentPage.route,
        searchParams: resolvedSearchParams,
        locale: props.locale === "ar" ? "ar" : "en",
      })
    : undefined;

  return getSeoMetadataFromCommonListing({
    page: contentPage,
    paginationSeo,
  });
}

export async function renderCommunityTransactionPage(
  props: CommunityRouteProps,
  transactionType: TransactionPageType,
) {
  const { country, city, communityData, countryPage, cityPage } =
    await resolveCommunityRouteData(props);
  const resolvedSearchParams = await props.searchParams;

  if (!communityData || !countryPage || !cityPage) {
    notFound();
  }

  const page = localizePageRoutes(
    getCommunityTransactionPage({
      countrySlug: country,
      citySlug: city,
      communityData,
      transactionType,
      countryPage,
      cityPage,
    }),
    props.locale,
  );

  if (!page) {
    notFound();
  }

  const contentPage = localizePageRoutes(
    await fetchAndApplyCommonListingContent(page, {
      countrySlug: page.countrySlug,
      citySlug: page.citySlug,
      communitySlug: page.communitySlug,
      transactionType: page.transactionType,
      locale: props.locale,
    }),
    props.locale,
  );

  if (contentPage.apiContentBacked === false) {
    notFound();
  }

  const paginationSeo = props.enablePaginationSeo
    ? getPropertyPaginationSeoState({
        route: contentPage.route,
        searchParams: resolvedSearchParams,
        locale: props.locale === "ar" ? "ar" : "en",
      })
    : undefined;
  const requestedPage =
    paginationSeo?.page ?? getListingPageFromSearchParams(resolvedSearchParams);
  const propertySort = getPropertySortState(resolvedSearchParams);

  if (transactionType === "offplan") {
    const {
      projects,
      totalProjects,
      properties,
      totalProperties,
      currentPropertyPage,
      lastPropertyPage,
      propertyPerPage,
    } = await fetchCommunityOffPlanPageData({
      countrySlug: page.countrySlug,
      citySlug: page.citySlug,
      communitySlug: communityData.slug,
      communityId: communityData.id,
      communityName: communityData.name,
      propertyPage: requestedPage,
      locale: props.locale,
      ...propertySort.apiOptions,
    });

    return (
      <TransactionListingPageTemplate
        page={contentPage}
        baseUrl={getRouteBaseUrl(props.locale)}
        projects={projects}
        properties={properties}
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

  const {
    properties,
    totalProperties,
    currentPropertyPage,
    lastPropertyPage,
    propertyPerPage,
  } = await fetchCommunityResalePageData({
    countrySlug: page.countrySlug,
    citySlug: page.citySlug,
    communitySlug: communityData.slug,
    communityId: communityData.id,
    propertyPage: requestedPage,
    locale: props.locale,
    ...propertySort.apiOptions,
  });

  return (
    <TransactionListingPageTemplate
      page={contentPage}
      baseUrl={getRouteBaseUrl(props.locale)}
      properties={properties}
      totalListings={totalProperties}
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

export async function generateCommunitySaleMetadata(
  props: CommunityRouteProps,
): Promise<Metadata> {
  const resolvedSearchParams = await props.searchParams;
  const { country, city, communityData, countryPage, cityPage } =
    await resolveCommunityRouteData(props);

  if (!communityData || !countryPage || !cityPage) {
    notFound();
  }

  const page = localizePageRoutes(
    getCommunitySalePage(country, city, communityData, {
      country: countryPage,
      city: cityPage,
    }),
    props.locale,
  );

  if (!page) {
    notFound();
  }

  const contentPage = localizePageRoutes(
    await fetchAndApplyCommonListingContent(page, {
      countrySlug: page.countrySlug,
      citySlug: page.citySlug,
      communitySlug: page.communitySlug,
      transactionType: "sale",
      locale: props.locale,
    }),
    props.locale,
  );

  if (contentPage.apiContentBacked === false) {
    notFound();
  }

  const paginationSeo = props.enablePaginationSeo
    ? getPropertyPaginationSeoState({
        route: contentPage.route,
        searchParams: resolvedSearchParams,
        locale: props.locale === "ar" ? "ar" : "en",
      })
    : undefined;

  return getSeoMetadataFromCommonListing({
    page: contentPage,
    paginationSeo,
  });
}

export async function renderCommunitySalePage(props: CommunityRouteProps) {
  const { country, city, communityData, countryPage, cityPage } =
    await resolveCommunityRouteData(props);
  const resolvedSearchParams = await props.searchParams;

  if (!communityData || !countryPage || !cityPage) {
    notFound();
  }

  const page = localizePageRoutes(
    getCommunitySalePage(country, city, communityData, {
      country: countryPage,
      city: cityPage,
    }),
    props.locale,
  );

  if (!page) {
    notFound();
  }

  const contentPage = localizePageRoutes(
    await fetchAndApplyCommonListingContent(page, {
      countrySlug: page.countrySlug,
      citySlug: page.citySlug,
      communitySlug: page.communitySlug,
      transactionType: "sale",
      locale: props.locale,
    }),
    props.locale,
  );

  if (contentPage.apiContentBacked === false) {
    notFound();
  }

  const paginationSeo = props.enablePaginationSeo
    ? getPropertyPaginationSeoState({
        route: contentPage.route,
        searchParams: resolvedSearchParams,
        locale: props.locale === "ar" ? "ar" : "en",
      })
    : undefined;
  const requestedPage =
    paginationSeo?.page ?? getListingPageFromSearchParams(resolvedSearchParams);
  const propertySort = getPropertySortState(resolvedSearchParams);

  const {
    offPlanProjects,
    resaleProperties,
    totalProperties,
    currentPropertyPage,
    lastPropertyPage,
    propertyPerPage,
  } = await fetchSalePageData(contentPage, {
    communityId: communityData.id,
    propertyPage: requestedPage,
    locale: props.locale,
    ...propertySort.apiOptions,
  });

  return (
    <SalePageTemplate
      page={contentPage}
      baseUrl={getRouteBaseUrl(props.locale)}
      offPlanProjects={offPlanProjects}
      resaleProperties={resaleProperties}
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
