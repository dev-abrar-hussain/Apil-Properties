import SchemaScript from "@/components/ar_components/apil-ui/structured-data/SchemaScript";
import { SCHEMA_LOGO_URL } from "@/utils/structured-data";
import { sanitizeSchemaText } from "@/utils/structured-data/schemaText";
import { CachedFetch } from "@/utils/fetch";
import type { IContactUs, IContactUsResponse } from "@/types/contactUs";

interface RealEstateAgentSchemaProps {
  contactUs?: IContactUs | null;
  includeLocalBusiness?: boolean;
}

const DEFAULT_SAME_AS = [
  "https://www.facebook.com/apilproperties/",
  "https://x.com/ApilProperties",
  "https://www.instagram.com/apilproperties",
  "https://www.youtube.com/@apilproperties",
  "https://www.linkedin.com/company/apilproperties/",
];

export default async function RealEstateAgentSchema({
  contactUs: initialContactUs,
  includeLocalBusiness = false,
}: RealEstateAgentSchemaProps = {}) {
  let contactUs = initialContactUs;

  if (!contactUs) {
    try {
      const res = await CachedFetch<IContactUsResponse>("contact-us");
      contactUs = res?.data?.[0] || null;
    } catch {
      contactUs = null;
    }
  }

  const domainBaseUrl = (
    process.env.NEXT_PUBLIC_DOMAIN_BASE_URL || "https://www.apilproperties.com"
  ).replace(/\/+$/, "");
  const streetAddress =
    sanitizeSchemaText(contactUs?.address) ||
    "Supreme Court Complex - 5 - 1st Floor - Office No: 112, Riyadh St - Umm Hurair 2";
  const socialLinks = (contactUs?.social_media || [])
    .map((item) => item.url)
    .filter((url): url is string => Boolean(url));

  const schema = {
    "@context": "https://schema.org",
    "@type": includeLocalBusiness
      ? ["Organization", "LocalBusiness", "RealEstateAgent"]
      : ["Organization", "RealEstateAgent"],
    "@id": `${domainBaseUrl}/#organization`,
    name: "APIL Properties",
    url: `${domainBaseUrl}/`,
    logo: {
      "@type": "ImageObject",
      url: SCHEMA_LOGO_URL,
    },
    image: SCHEMA_LOGO_URL,
    address: {
      "@type": "PostalAddress",
      streetAddress,
      addressLocality: contactUs?.city || "Dubai",
      addressRegion: contactUs?.city || "Dubai",
      postalCode: contactUs?.postal_code || "50819",
      addressCountry: {
        "@type": "Country",
        name: "United Arab Emirates",
      },
    },
    areaServed: {
      "@type": "Country",
      name: "United Arab Emirates",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      telephone: contactUs?.phone_number || "+971585112282",
      email: contactUs?.email || "inquiry@apilproperties.com",
      availableLanguage: ["English", "Arabic"],
    },
    openingHours: includeLocalBusiness ? "Mo-Sa 10:00-18:30" : undefined,
    priceRange: includeLocalBusiness ? "$$$$" : undefined,
    sameAs: socialLinks.length ? socialLinks : DEFAULT_SAME_AS,
  };

  return (
    <SchemaScript
      id="organization-real-estate-agent-schema-ar"
      schema={schema}
    />
  );
}
