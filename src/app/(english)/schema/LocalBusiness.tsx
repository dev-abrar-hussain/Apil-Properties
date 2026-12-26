import SchemaScript from "@/components/apil-ui/structured-data/SchemaScript";
interface LocalBusinessSchemaProps {
  businessImage: string;
  businessUrl: string;
  telephone: string;
  streetAddress: string;
  addressLocality: string;
  postalCode: string;
  addressCountry?: string | { id?: number; name?: string; slug?: string } | null;
  openingHours: string;
}

const LocalBusinessSchema: React.FC<LocalBusinessSchemaProps> = ({
  businessImage,
  businessUrl,
  telephone,
  streetAddress,
  addressLocality,
  postalCode,
  addressCountry,
  openingHours,
}) => {
  const countryStr =
    typeof addressCountry === "object"
      ? addressCountry?.name || "AE"
      : addressCountry || "AE";

  const cleanStreetAddress = (
    streetAddress ||
    "Supreme Court Complex - 5 - 1st Floor, Office No: 112 Riyadh St - Umm Hurair 1"
  )
    .replace(/<[^>]*>/g, "")
    .trim();

  const schemaMarkup = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "APIL Properties",
    image: businessImage,
    url: businessUrl,
    telephone: telephone,
    priceRange: "$$$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: cleanStreetAddress,
      addressLocality: addressLocality || "Dubai",
      addressRegion: "Dubai",
      postalCode: postalCode || "00000",
      addressCountry: countryStr,
    },
    openingHours: openingHours,
    areaServed: "AE",
    sameAs: [
      "https://www.instagram.com/apilproperties",
      "https://www.facebook.com/apilproperties/",
      "https://www.linkedin.com/company/apilproperties/",
    ],
  };

  return (
    <SchemaScript schema={schemaMarkup} />
  );
};

export default LocalBusinessSchema;
