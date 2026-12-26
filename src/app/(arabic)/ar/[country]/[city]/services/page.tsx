import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ServicesPageTemplate from "@/components/ar_components/apil-ui/services/ServicesPageTemplate";
import { getCityServicesStaticParams } from "@/data/ar/services";
import {
  fetchCityServicesApiPage,
  getServicesSeoMetadata,
} from "@/utils/servicesPageFetch";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";

export const revalidate = 0;

interface CityServicesRouteProps {
  params: Promise<{
    country: string;
    city: string;
  }>;
}

type CityServicesApiPage = NonNullable<
  Awaited<ReturnType<typeof fetchCityServicesApiPage>>
>;

function hasServicesPageData(
  page: Awaited<ReturnType<typeof fetchCityServicesApiPage>> | null,
): page is CityServicesApiPage {
  return page?.apiContentBacked === true;
}

export function generateStaticParams() {
  return getCityServicesStaticParams();
}

export async function generateMetadata({
  params,
}: CityServicesRouteProps): Promise<Metadata> {
  const { country, city } = await params;
  const page = prefixArabicPageRoutes(
    await fetchCityServicesApiPage({
      countrySlug: country,
      citySlug: city,
      locale: "ar",
    }),
  );

  if (!hasServicesPageData(page)) {
    notFound();
  }

  return getServicesSeoMetadata({ page });
}

export default async function CityServicesPage({
  params,
}: CityServicesRouteProps) {
  const { country, city } = await params;
  const page = prefixArabicPageRoutes(
    await fetchCityServicesApiPage({
      countrySlug: country,
      citySlug: city,
      locale: "ar",
    }),
  );

  if (!hasServicesPageData(page)) {
    notFound();
  }

  return (
    <ServicesPageTemplate
      page={page}
      baseUrl={process.env.NEXT_PUBLIC_AR_BASE_URL}
    />
  );
}
