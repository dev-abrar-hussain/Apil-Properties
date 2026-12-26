import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SaleCategoryPageTemplate from "@/components/ar_components/apil-ui/sale/SaleCategoryPageTemplate";
import { resolveSaleCategoryPage } from "@/data/ar/saleCategoryPages";
import { fetchCommunityDetail } from "@/utils/communityDetailFetch";
import { fetchSaleCategoryPageListings } from "@/utils/saleCategoryFetch";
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

interface CommunitySaleCategoryRouteParams {
  country: string;
  city: string;
  community: string;
  category: string;
}

interface CommunitySaleCategoryRouteProps {
  params: Promise<CommunitySaleCategoryRouteParams>;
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

async function resolveCommunitySaleCategoryPage({
  params,
  locale,
}: CommunitySaleCategoryRouteProps) {
  const { country, city, community, category } = await params;
  const communityData = await fetchCommunityDetail(community, locale);

  if (!communityData) {
    return { page: null, communityData: null };
  }

  const page = await resolveSaleCategoryPage({
    countrySlug: country,
    citySlug: city,
    communityData,
    categorySlug: category,
    locale,
  });

  return { page: localizePageRoutes(page, locale), communityData };
}

export async function generateCommunitySaleCategoryMetadata(
  props: CommunitySaleCategoryRouteProps,
): Promise<Metadata> {
  const resolvedSearchParams = await props.searchParams;
  const { page } = await resolveCommunitySaleCategoryPage(props);

  if (!page) {
    notFound();
  }

  const contentPage = localizePageRoutes(
    await fetchAndApplyCommonListingContent(page, {
      countrySlug: page.countrySlug,
      citySlug: page.citySlug,
      communitySlug: page.communitySlug,
      transactionType: "sale",
      categorySlug: page.categorySlug,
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

export async function renderCommunitySaleCategoryPage(
  props: CommunitySaleCategoryRouteProps,
) {
  const { page, communityData } = await resolveCommunitySaleCategoryPage(props);
  const resolvedSearchParams = await props.searchParams;

  if (!page || !communityData) {
    notFound();
  }

  const contentPage = localizePageRoutes(
    await fetchAndApplyCommonListingContent(page, {
      countrySlug: page.countrySlug,
      citySlug: page.citySlug,
      communitySlug: page.communitySlug,
      transactionType: "sale",
      categorySlug: page.categorySlug,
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
    propertyPage: requestedPage,
    locale: props.locale,
    ...propertySort.apiOptions,
  });

  return (
    <SaleCategoryPageTemplate
      page={contentPage}
      baseUrl={getRouteBaseUrl(props.locale)}
      properties={properties}
      projects={projects}
      showBedroomLinks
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
