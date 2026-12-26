import SchemaScript from "@/components/apil-ui/structured-data/SchemaScript";
import {
  getSchemaCountryName,
  type SchemaCountryInput,
} from "@/utils/structured-data/schemaCountry";

type ServerSchemaProps = {
  name: string;
  url: string;
  numberOfBathroomsTotal: number;
  image: string;
  propertyType: string;
  address: {
    addressRegion: string;
    addressLocality: string;
    addressCountry?: SchemaCountryInput;
  };
  geo: {
    latitude: number;
    longitude: number;
  };
  floorSize: {
    value: number;
    unitText: string;
  };
  numberOfRooms: {
    name: string;
    value: number | string;
  };
};

export default function ServerSchema({
  name,
  url,
  numberOfBathroomsTotal,
  image,
  propertyType,
  address,
  geo,
  floorSize,
  numberOfRooms,
}: ServerSchemaProps) {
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
  // Conditional property type mapping
  const propertyTypeSchema =
    propertyType.toLowerCase() === "apartment" ||
    propertyType.toLowerCase() === "penthouse"
      ? "Apartment"
      : "House";
  const addressCountryName = getSchemaCountryName(
    address.addressCountry,
    "",
  );

  const schema = {
    "@context": "https://schema.org",
    "@type": [propertyTypeSchema, "Product"],
    name,
    url,
    numberOfBathroomsTotal,
    image,
    geo: {
      "@type": "GeoCoordinates",
      latitude: geo.latitude,
      longitude: geo.longitude,
    },
    floorSize: {
      "@type": "QuantitativeValue",
      value: floorSize.value,
      unitText: floorSize.unitText,
    },
    numberOfRooms: {
      "@type": "QuantitativeValue",
      name: numberOfRooms.name,
      value: numberOfRooms.value,
    },
    address: {
      "@type": "PostalAddress",
      addressRegion: sanitize(address.addressRegion),
      addressLocality: sanitize(address.addressLocality),
      ...(addressCountryName
        ? {
            addressCountry: {
              "@type": "Country",
              name: addressCountryName,
            },
          }
        : {}),
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      reviewCount: "681",
    },
    description:
      "Excellent real estate company with a professional, customer-focused team. They made the buying process smooth and hassle-free.",
    review: {
      "@type": "Review",
      reviewRating: {
        "@type": "Rating",
        ratingValue: "4.9",
        bestRating: "4.9",
        worstRating: "1",
      },
      author: {
        "@type": "Person",
        name: "Rome",
      },
    },
  };

  return (
    <SchemaScript schema={schema} />
  );
}
