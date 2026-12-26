import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ServiceDetailPageTemplate from "../../../../../components/apil-ui/services/ServiceDetailPageTemplate";
import {
  getCountryServiceDetailStaticParams,
} from "@/data/services";
import {
  fetchCountryServiceDetailApiPage,
  getServicesSeoMetadata,
} from "@/utils/servicesPageFetch";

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
  const page = await fetchCountryServiceDetailApiPage({
    countrySlug: country,
    serviceSlug: service,
  });

  if (!page) {
    notFound();
  }

  return getServicesSeoMetadata({ page });
}

export default async function CountryServiceDetailPage({
  params,
}: CountryServiceDetailRouteProps) {
  const { country, service } = await params;
  const page = await fetchCountryServiceDetailApiPage({
    countrySlug: country,
    serviceSlug: service,
  });

  if (!page) {
    notFound();
  }

  return (
    <ServiceDetailPageTemplate
      page={page}
      baseUrl={process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}
    />
  );
}
