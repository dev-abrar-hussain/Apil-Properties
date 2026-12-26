import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ServiceDetailPageTemplate from "@/components/ar_components/apil-ui/services/ServiceDetailPageTemplate";
import { getCountryServiceDetailStaticParams } from "@/data/ar/services";
import {
  fetchCountryServiceDetailApiPage,
  getServicesSeoMetadata,
} from "@/utils/servicesPageFetch";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";

export const revalidate = 0;

interface CountryServiceDetailRouteProps {
  params: Promise<{
    country: string;
    service: string;
  }>;
}

export function generateStaticParams() {
  return getCountryServiceDetailStaticParams();
}

export async function generateMetadata({
  params,
}: CountryServiceDetailRouteProps): Promise<Metadata> {
  const { country, service } = await params;
  const page = prefixArabicPageRoutes(
    await fetchCountryServiceDetailApiPage({
      countrySlug: country,
      serviceSlug: service,
      locale: "ar",
    }),
  );

  if (!page) {
    notFound();
  }

  return getServicesSeoMetadata({ page });
}

export default async function CountryServiceDetailPage({
  params,
}: CountryServiceDetailRouteProps) {
  const { country, service } = await params;
  const page = prefixArabicPageRoutes(
    await fetchCountryServiceDetailApiPage({
      countrySlug: country,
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
