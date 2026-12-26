import OfficeCarousel from "@/components/apil-ui/contact/OfficeCarousel";
import GoogleMap from "@/components/apil-ui/contact/GoogleMap";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CachedFetch } from "@/utils/fetch";
import type { IContactUs, IContactUsResponse } from "@/types/contactUs";
import ContactUsPageFormCard from "@/en_components/inquiry/ui/ContactUsPageFormCard";
import Breadcrumbs, {
  type BreadcrumbItem,
} from "@/components/apil-ui/seo/Breadcrumbs";
import { WebPageSchema } from "@/components/apil-ui/structured-data";
import { resolveCountryPage } from "@/utils/countryPageFetch";

interface CountryContactPageProps {
  params: Promise<{
    country: string;
  }>;
}

async function getCountryContactInfo(
  countrySlug: string,
): Promise<IContactUs | null> {
  try {
    const response = await CachedFetch<IContactUsResponse>(
      `contact-us?filter[country_slug]=${countrySlug}`,
      3600,
    );
    if (response?.data?.[0]) {
      return response.data[0];
    }
    const fallbackResponse = await CachedFetch<IContactUsResponse>(
      "contact-us",
      3600,
    );
    return fallbackResponse?.data?.[0] ?? null;
  } catch (error) {
    console.error("Error fetching country contact data:", error);
    return null;
  }
}

export async function generateMetadata({
  params,
}: CountryContactPageProps): Promise<Metadata> {
  const { country: countrySlug } = await params;
  const country = await resolveCountryPage(countrySlug);
  if (!country) return {};

  const contactinfo = await getCountryContactInfo(countrySlug);
  const countryName = country.shortName || country.countryName;

  return {
    title:
      contactinfo?.seo_data?.meta_title ||
      `Contact APIL Properties ${countryName} | Real Estate Assistance`,
    description:
      contactinfo?.seo_data?.meta_description ||
      `Contact APIL Properties in ${countryName} for expert real estate advice and consultations.`,
    keywords:
      contactinfo?.seo_data?.meta_keyword ||
      `contact APIL Properties ${countryName}, real estate ${countryName}`,
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/${countrySlug}/contact`,
      languages: {
        en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/${countrySlug}/contact`,
        ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/${countrySlug}/contact`,
        "x-default": `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/${countrySlug}/contact`,
      },
    },
  };
}

export default async function CountryContactPage({
  params,
}: CountryContactPageProps) {
  const { country: countrySlug } = await params;
  const country = await resolveCountryPage(countrySlug);

  if (!country) {
    notFound();
  }

  const contactinfo = await getCountryContactInfo(countrySlug);

  if (!contactinfo) {
    return (
      <p className="text-center text-red-500 py-10">
        Error: No Contact data available.
      </p>
    );
  }

  const countryName = country.shortName || country.countryName;
  const breadcrumbItems: BreadcrumbItem[] = [
    {
      label: "Home",
      href: "/",
    },
    {
      label: countryName,
      href: `/${countrySlug}`,
    },
    {
      label: "Contact",
      href: `/${countrySlug}/contact`,
    },
  ];

  return (
    <>
      <WebPageSchema
        id="contact-page-schema"
        schemaType="ContactPage"
        schemaId="https://www.apilproperties.com/contact#webpage"
        url="https://www.apilproperties.com/contact"
        name="Contact APIL Properties"
        description="Contact APIL Properties for Dubai real estate services, including property sales, off-plan properties, resale properties and property advisory."
        inLanguage="en-AE"
        mainEntity={{
          "@id": "https://www.apilproperties.com/#organization",
        }}
        isPartOf={{ "@id": "https://www.apilproperties.com/#website" }}
        breadcrumb={{
          "@id": "https://www.apilproperties.com/contact#breadcrumb",
        }}
        publisher={{ "@id": "https://www.apilproperties.com/#organization" }}
      />
      <Breadcrumbs
        items={breadcrumbItems}
        schemaId={`contact-${countrySlug}-breadcrumb-schema`}
        schemaUrl="https://www.apilproperties.com/contact"
      />
      <div className="px-6 custom-container">
        <div className="relative">
          <GoogleMap lat={contactinfo.latitude} lng={contactinfo.longitude} />
        </div>
        <ContactUsPageFormCard
          contactUs={contactinfo}
          source={`contact page ${countrySlug}`}
        />

        <div className="mt-32 h-96 mb-24 hidden md:block"></div>
        <OfficeCarousel images={contactinfo.images} />
      </div>
    </>
  );
}
