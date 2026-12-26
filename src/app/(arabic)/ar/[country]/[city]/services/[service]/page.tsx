import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ServiceDetailPageTemplate from "@/components/ar_components/apil-ui/services/ServiceDetailPageTemplate";
import { getCityServiceDetailStaticParams } from "@/data/ar/services";
import {
  fetchCityServiceDetailApiPage,
  getServicesSeoMetadata,
} from "@/utils/servicesPageFetch";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";

export const revalidate = 0;

interface CityServiceDetailRouteProps {
  params: Promise<{
    country: string;
    city: string;
    service: string;
  }>;
}

export function generateStaticParams() {
  return getCityServiceDetailStaticParams();
}

export async function generateMetadata({
  params,
}: CityServiceDetailRouteProps): Promise<Metadata> {
  const { country, city, service } = await params;
  const page = prefixArabicPageRoutes(
    await fetchCityServiceDetailApiPage({
      countrySlug: country,
      citySlug: city,
      serviceSlug: service,
      locale: "ar",
    }),
  );

  if (!page) {
    notFound();
  }

  return getServicesSeoMetadata({ page });
}

export default async function CityServiceDetailPage({
  params,
}: CityServiceDetailRouteProps) {
  const { country, city, service } = await params;
  const page = prefixArabicPageRoutes(
    await fetchCityServiceDetailApiPage({
      countrySlug: country,
      citySlug: city,
      serviceSlug: service,
      locale: "ar",
    }),
  );

  if (!page) {
    notFound();
  }

  return (
    <ServiceDetailPageTemplate
      page={page}
      baseUrl={process.env.NEXT_PUBLIC_AR_BASE_URL}
    />
  );
}
