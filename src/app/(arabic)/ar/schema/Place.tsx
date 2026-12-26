import SchemaScript from "@/components/ar_components/apil-ui/structured-data/SchemaScript";
interface PlaceSchemaProps {
  name: string;
  description: string;
  url: string;
  image: string;
  streetAddress: string;
  latitude: string;
  longitude: string;
  hasMap: string;
}

const PlaceSchema: React.FC<PlaceSchemaProps> = ({
  name,
  description,
  url,
  image,
  streetAddress,
  latitude,
  longitude,
  hasMap,
}) => {
  const sanitize = (htmlOrText: string) => {
    if (!htmlOrText) return "";

    return htmlOrText
      .replace(/<[^>]*>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  };
  const schemaMarkup = {
    "@context": "https://schema.org",
    "@type": "Place",
    name: name,
    description: sanitize(description),
    url: url,
    image: `${process.env.NEXT_PUBLIC_IMG_URL}/${image}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: sanitize(streetAddress),
      addressLocality: "دبي",
      addressCountry: "AE",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: latitude,
      longitude: longitude,
    },
    hasMap: hasMap,
  };

  return <SchemaScript schema={schemaMarkup} />;
};

export default PlaceSchema;
