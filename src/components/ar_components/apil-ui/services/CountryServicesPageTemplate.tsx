import type { ServicesPageData } from "@/data/ar/services";
import ServicesPageTemplate from "./ServicesPageTemplate";

interface CountryServicesPageTemplateProps {
  page: ServicesPageData;
  baseUrl?: string;
}

export default function CountryServicesPageTemplate({
  page,
  baseUrl,
}: CountryServicesPageTemplateProps) {
  return <ServicesPageTemplate page={page} baseUrl={baseUrl} />;
}
