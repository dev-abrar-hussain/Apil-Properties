import OfficeCarousel from "@/components/ar_components/apil-ui/contact/OfficeCarousel";
import GoogleMap from "@/components/ar_components/apil-ui/contact/GoogleMap";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CachedFetchAr } from "@/utils/fetchAr";
import type { IContactUs, IContactUsResponse } from "@/types/contactUs";
import ContactUsPageFormCard from "@/ar_components/inquiry/ui/ContactUsPageFormCard";
import Breadcrumbs, {
  type BreadcrumbItem,
} from "@/ar_components/apil-ui/seo/Breadcrumbs";
import t from "@/utils/translate";
import { WebPageSchema } from "@/components/ar_components/apil-ui/structured-data";
import { resolveCountryPage } from "@/utils/countryPageFetch";

export const revalidate = 0;

interface CountryContactPageProps {
  params: Promise<{
    country: string;
  }>;
}

async function getCountryContactInfo(
  countrySlug: string,
): Promise<IContactUs | null> {
  try {
    const response = await CachedFetchAr<IContactUsResponse>(
      `contact-us?filter[country_slug]=${countrySlug}`,
      3600,
    );
    if (response?.data?.[0]) {
      return response.data[0];
    }
    const fallbackResponse = await CachedFetchAr<IContactUsResponse>(
      "contact-us?",
      3600,
    );
    return fallbackResponse?.data?.[0] ?? null;
  } catch (error) {
    console.error("Error fetching Arabic country contact data:", error);
    return null;
  }
}

export async function generateMetadata({
  params,
}: CountryContactPageProps): Promise<Metadata> {
  const { country: countrySlug } = await params;
  const country = await resolveCountryPage(countrySlug, "ar");
  if (!country) return {};

  const contactinfo = await getCountryContactInfo(countrySlug);
  const countryName = country.shortName || country.countryName;

  return {
    title:
      contactinfo?.seo_data?.meta_title ||
      `اتصل بنا - ${countryName} | APIL Properties`,
    description:
      contactinfo?.seo_data?.meta_description ||
      `تواصل مع APIL Properties في ${countryName} للحصول على استشارات عقارية ودعم متخصص.`,
    keywords:
      contactinfo?.seo_data?.meta_keyword ||
      `اتصل, تواصل, دعم, عقارات ${countryName}`,
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/${countrySlug}/contact`,
      languages: {
        ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/${countrySlug}/contact`,
        en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/${countrySlug}/contact`,
        "x-default": `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/${countrySlug}/contact`,
      },
    },
  };
}

export default async function CountryContactPage({
  params,
}: CountryContactPageProps) {
  const { country: countrySlug } = await params;
  const country = await resolveCountryPage(countrySlug, "ar");

  if (!country) {
    notFound();
  }

  const contactinfo = await getCountryContactInfo(countrySlug);

  if (!contactinfo) {
    return (
      <p className="text-center text-red-500 py-10">
        {t("contact.no_contact_data")}
      </p>
    );
  }

  const countryName = country.shortName || country.countryName;
  const breadcrumbItems: BreadcrumbItem[] = [
    { label: t("contact.breadcrumb_home"), href: "/ar" },
    { label: countryName, href: `/ar/${countrySlug}` },
    {
      label: t("contact.breadcrumb_contact"),
      href: `/ar/${countrySlug}/contact`,
    },
  ];

  return (
    <>
      <WebPageSchema
        id="ar-contact-page-schema"
        schemaType="ContactPage"
        schemaId={`${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/contact#webpage`}
        url={`${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/contact`}
        name={t("contact.breadcrumb_contact") || "Contact APIL Properties"}
        description="تواصل مع APIL Properties للحصول على خدمات عقارية في دبي، بما في ذلك بيع العقارات والعقارات على الخارطة وإعادة البيع والاستشارات العقارية."
        inLanguage="ar-AE"
        mainEntity={{
          "@id": "https://www.apilproperties.com/#organization",
        }}
        isPartOf={{
          "@id": `${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/#website`,
        }}
        breadcrumb={{
          "@id": `${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/contact#breadcrumb`,
        }}
        publisher={{ "@id": "https://www.apilproperties.com/#organization" }}
      />
      <Breadcrumbs
        items={breadcrumbItems}
        schemaId={`ar-contact-${countrySlug}-breadcrumb-schema`}
        schemaUrl={`${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/contact`}
      />
      <div className="px-6 custom-container">
        <div className="relative">
          <GoogleMap lat={contactinfo.latitude} lng={contactinfo.longitude} />
        </div>
        <ContactUsPageFormCard
          contactUs={contactinfo}
          source={t("contact.contact_us_form_source")}
        />

        <div className="mt-32 h-96 mb-24 hidden md:block"></div>
        <OfficeCarousel images={contactinfo.images} />
      </div>
    </>
  );
}
