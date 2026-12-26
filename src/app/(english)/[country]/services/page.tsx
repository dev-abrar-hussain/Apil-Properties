import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CountryServicesPageTemplate from "../../../../components/apil-ui/services/CountryServicesPageTemplate";
import {
  getCountryServicesStaticParams,
} from "@/data/services";
import {
  fetchCountryServicesApiPage,
  getServicesSeoMetadata,
} from "@/utils/servicesPageFetch";

export const revalidate = 0;

interface CountryServicesRouteProps {
  params: Promise<{
    country: string;
  }>;
}

type CountryServicesApiPage = NonNullable<
  Awaited<ReturnType<typeof fetchCountryServicesApiPage>>
>;

function hasServicesPageData(
  page: Awaited<ReturnType<typeof fetchCountryServicesApiPage>> | null,
): page is CountryServicesApiPage {
  return page?.apiContentBacked === true;
}

export function generateStaticParams() {
  return getCountryServicesStaticParams();
}

export async function generateMetadata({
  params,
}: CountryServicesRouteProps): Promise<Metadata> {
  const { country } = await params;
  const page = await fetchCountryServicesApiPage(country);

  if (!hasServicesPageData(page)) {
    notFound();
  }

  return getServicesSeoMetadata({ page });
}

export default async function CountryServicesPage({
  params,
}: CountryServicesRouteProps) {
  const { country } = await params;
  const page = await fetchCountryServicesApiPage(country);

  if (!hasServicesPageData(page)) {
    notFound();
  }

  return (
    <CountryServicesPageTemplate
      page={page}
      baseUrl={process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}
    />
  );
}
