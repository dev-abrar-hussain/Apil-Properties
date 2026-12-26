import SchemaScript from "@/components/apil-ui/structured-data/SchemaScript";
import {
  getSchemaCountryName,
  type SchemaCountryInput,
} from "@/utils/structured-data/schemaCountry";

interface Property {
  url: string;
  name: string;
  numberOfBathroomsTotal: number;
  image: string;
  latitude: string;
  longitude: string;
  floorSize: number;
  numberOfRooms: number;
  addressRegion?: string;
  addressLocality?: string;
  price: number;
  pageurl: string;
  pagetitle: string;
  category: string;
  country?: SchemaCountryInput;
  ratingValue: number;
  reviewCount: number;
  reviewRatingValue: number;
  reviewAuthor: string;
  description: string;
}

interface PropertyListSchemaProps {
  properties: Property[];
}

const PropertyListSchema: React.FC<PropertyListSchemaProps> = ({
  properties,
}) => {

const stripHtml = (html: string) => {
  if (!html) return "";

  return html

    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
};

const limitWords = (text: string, limit: number = 160) => {
  if (!text) return "";
  const words = text.trim().split(/\s+/);
  return words.length > limit ? words.slice(0, limit).join(" ") : text;
};

const sanitizeDescription = (htmlOrText: string, limit = 160) => {
  const plain = stripHtml(htmlOrText);
  return limitWords(plain, limit);
};

  return (
    <>
      {properties.map((property, index) => {
        const countryName = getSchemaCountryName(property.country, "");
        const categoryLower = property.category?.toLowerCase().trim() || "";
        const propertyType =
          categoryLower === "apartment" ||
          categoryLower === "penthouse" ||
          categoryLower === "duplex" ||
          categoryLower.includes("apartment") ||
          categoryLower.includes("penthouse") ||
          categoryLower.includes("duplex")
            ? "Apartment"
            : "House";

        const schemaMarkup = {
          "@context": "https://schema.org",
          "@type": [propertyType, "Product"],
          name: property.name,
          url: property.url,
          numberOfBathroomsTotal: property.numberOfBathroomsTotal,
          image: property.image,
          geo: {
            "@type": "GeoCoordinates",
            latitude: property.latitude,
            longitude: property.longitude,
          },
          floorSize: {
            "@type": "QuantitativeValue",
            value: property.floorSize,
            unitText: "SQFT",
          },
          numberOfRooms: {
            "@type": "QuantitativeValue",
            name: "Bedroom(s)",
            value: property.numberOfRooms,
          },
          address: {
            "@type": "PostalAddress",
            addressRegion: property.addressRegion,
            addressLocality:
              sanitizeDescription(property.addressLocality || "", 100) || undefined,
            addressCountry: countryName
              ? {
                  "@type": "Country",
                  name: countryName,
                }
              : undefined,
          },
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: property.ratingValue.toString(),
            reviewCount: property.reviewCount,
          },
description: sanitizeDescription(property.description, 160),
          review: {
            "@type": "Review",
            reviewRating: {
              "@type": "Rating",
              ratingValue: property.reviewRatingValue.toString(),
              bestRating: "5",
              worstRating: "1",
            },
            author: {
              "@type": "Person",
              name: property.reviewAuthor,
            },
          },
        };

        return (
          <SchemaScript key={index} schema={schemaMarkup} />
        );
      })}
    </>
  );
};

export default PropertyListSchema;
