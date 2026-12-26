import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TransactionCategoryPageTemplate from "../components/apil-ui/transaction/TransactionCategoryPageTemplate";
import ArabicTransactionCategoryPageTemplate from "../components/ar_components/apil-ui/transaction/TransactionCategoryPageTemplate";
import {
  resolveTransactionCategoryPage as resolveTransactionCategoryPageData,
  type TransactionCategoryType,
} from "@/data/transactionCategoryPages";
import { fetchCommunityDetail } from "@/utils/communityDetailFetch";
import { fetchTransactionCategoryPageListings } from "@/utils/saleCategoryFetch";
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
import { getPropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";

interface TransactionCategoryRouteParams {
  country: string;
  city?: string;
  community?: string;
  category: string;
}

interface TransactionCategoryRouteContext {
  params: Promise<TransactionCategoryRouteParams>;
  searchParams?: Promise<ListingSearchParams>;
  transactionType: TransactionCategoryType;
  locale?: ApiLocale;
  useArabicTemplate?: boolean;
  enablePaginationSeo?: boolean;
}

function getRouteBaseUrl(locale?: ApiLocale) {
  return locale === "ar"
    ? process.env.NEXT_PUBLIC_AR_BASE_URL
    : process.env.NEXT_PUBLIC_DOMAIN_BASE_URL;
}

async function resolveTransactionCategoryPage({
  params,
  transactionType,
  locale,
}: TransactionCategoryRouteContext) {
  const { country, city, community, category } = await params;
  const communityData = community
    ? await fetchCommunityDetail(community, locale)
    : undefined;

  if (community && !communityData) {
    return null;
  }

  return resolveTransactionCategoryPageData({
    countrySlug: country,
    citySlug: city,
    communitySlug: community,
    communityData: communityData || undefined,
    transactionType,
    categorySlug: category,
    locale,
  });
}

async function resolveTransactionCategoryContext({
  params,
  transactionType,
  locale,
}: TransactionCategoryRouteContext) {
  const resolvedParams = await params;
  const communityData = resolvedParams.community
    ? await fetchCommunityDetail(resolvedParams.community, locale)
    : undefined;

  if (resolvedParams.community && !communityData) {
    return { page: null, communityData: null };
  }

  const page = await resolveTransactionCategoryPageData({
    countrySlug: resolvedParams.country,
    citySlug: resolvedParams.city,
    communitySlug: resolvedParams.community,
    communityData: communityData || undefined,
    transactionType,
    categorySlug: resolvedParams.category,
    locale,
  });

  return {
    page: locale === "ar" ? prefixArabicPageRoutes(page) : page,
    communityData,
  };
}

export async function generateTransactionCategoryMetadata(
  context: TransactionCategoryRouteContext,
): Promise<Metadata> {
  const resolvedSearchParams = await context.searchParams;
  const page =
    context.locale === "ar"
      ? prefixArabicPageRoutes(await resolveTransactionCategoryPage(context))
      : await resolveTransactionCategoryPage(context);

  if (!page) {
    notFound();
  }

  const contentPageResult = await fetchAndApplyCommonListingContent(page, {
    countrySlug: page.countrySlug,
    citySlug: page.citySlug,
    communitySlug: page.communitySlug,
    transactionType: page.transactionType,
    categorySlug: page.categorySlug,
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

export async function renderTransactionCategoryPage(
  context: TransactionCategoryRouteContext,
) {
  const { page, communityData } =
    await resolveTransactionCategoryContext(context);
  const resolvedSearchParams = await context.searchParams;

  if (!page) {
    notFound();
  }

  const contentPageResult = await fetchAndApplyCommonListingContent(page, {
    countrySlug: page.countrySlug,
    citySlug: page.citySlug,
    communitySlug: page.communitySlug,
    transactionType: page.transactionType,
    categorySlug: page.categorySlug,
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

  const {
    properties,
    projects,
    totalProperties,
    currentPropertyPage,
    lastPropertyPage,
    propertyPerPage,
  } = await fetchTransactionCategoryPageListings({
    countrySlug: contentPage.countrySlug,
    category: contentPage.category,
    citySlug: contentPage.citySlug,
    communitySlug: contentPage.communitySlug,
    communityId: communityData?.id,
    transactionType: contentPage.transactionType,
    propertyPage: requestedPage,
    locale: context.locale,
    ...propertySort.apiOptions,
  });

  const propertyPagination = getPropertySectionPagination({
    basePath: contentPage.route,
    requestedPage,
    currentPage: currentPropertyPage,
    lastPage: lastPropertyPage,
    total: totalProperties,
    perPage: propertyPerPage,
    queryParams: propertySort.queryParams,
  });

  if (context.locale === "ar" && context.useArabicTemplate) {
    return (
      <ArabicTransactionCategoryPageTemplate
        page={contentPage}
        baseUrl={getRouteBaseUrl(context.locale)}
        properties={properties}
        projects={projects}
        propertyPagination={propertyPagination}
      />
    );
  }

  return (
    <TransactionCategoryPageTemplate
      page={contentPage}
      baseUrl={getRouteBaseUrl(context.locale)}
      properties={properties}
      projects={projects}
      propertyPagination={propertyPagination}
      paginationSeo={paginationSeo}
    />
  );
}
