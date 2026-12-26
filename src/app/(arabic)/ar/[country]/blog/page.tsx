import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CountryBlogsPageTemplate from "@/components/ar_components/apil-ui/blogs/CountryBlogsPageTemplate";
import {
  getCountryBlogStaticParams,
  resolveCountryBlogsPage,
} from "@/data/ar/blogs";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";
import {
  getListingPaginationPage,
  isListingPaginationPageOutOfRange,
} from "@/utils/listingPaginationSeo";
import {
  getArabicBlogPaginationMetadata,
  getArabicBlogPaginationSeoState,
} from "@/utils/blogPaginationSeo";

export const revalidate = 0;

interface CountryBlogRouteProps {
  params: Promise<{
    country: string;
  }>;
  searchParams?: Promise<{
    page?: string | string[];
  }>;
}

export function generateStaticParams() {
  return getCountryBlogStaticParams();
}

export async function generateMetadata({
  params,
  searchParams,
}: CountryBlogRouteProps): Promise<Metadata> {
  const { country } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedPage = getListingPaginationPage(resolvedSearchParams);
  const page = prefixArabicPageRoutes(
    await resolveCountryBlogsPage(country, requestedPage, "ar"),
  );

  if (!page) {
    notFound();
  }

  if (
    page.pagination &&
    isListingPaginationPageOutOfRange(
      requestedPage,
      page.pagination.last_page,
    )
  ) {
    notFound();
  }

  const paginationSeo = getArabicBlogPaginationSeoState({
    route: page.route,
    searchParams: resolvedSearchParams,
  });

  return getArabicBlogPaginationMetadata(page, paginationSeo);
}

export default async function CountryBlogPage({
  params,
  searchParams,
}: CountryBlogRouteProps) {
  const { country } = await params;
  const resolvedSearchParams = await searchParams;
  const requestedPage = getListingPaginationPage(resolvedSearchParams);
  const page = prefixArabicPageRoutes(
    await resolveCountryBlogsPage(
      country,
      requestedPage,
      "ar",
    ),
  );

  if (!page) {
    notFound();
  }

  if (
    page.pagination &&
    isListingPaginationPageOutOfRange(
      requestedPage,
      page.pagination.last_page,
    )
  ) {
    notFound();
  }

  const paginationSeo = getArabicBlogPaginationSeoState({
    route: page.route,
    searchParams: resolvedSearchParams,
  });

  return (
    <CountryBlogsPageTemplate
      page={page}
      baseUrl={process.env.NEXT_PUBLIC_AR_BASE_URL}
      paginationSeo={paginationSeo}
    />
  );
}
