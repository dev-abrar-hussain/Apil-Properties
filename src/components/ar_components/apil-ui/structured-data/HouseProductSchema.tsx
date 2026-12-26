import SchemaScript from "./SchemaScript";
import { toAbsoluteImageUrl } from "@/utils/structured-data/schemaUrls";
import { safeSchemaFirstSentence } from "@/utils/structured-data/schemaText";
import {
  getSchemaCountryName,
  type SchemaCountryInput,
} from "@/utils/structured-data/schemaCountry";

export interface HouseProductAddress {
  address?: string;
  community?: string;
  city?: string;
  country?: SchemaCountryInput;
}

export interface HouseProductArea {
  value?: number | string;
  unitText?: string;
}

export interface HouseProductItem {
  name: string;
  url: string;
  schemaType?: string | string[];
  description?: string;
  image?: string | string[];
  price?: number | string;
  currency?: string;
  bedrooms?: number | string;
  bathrooms?: number | string;
  area?: number | string | HouseProductArea;
  address?: string | HouseProductAddress;
  community?: string;
  city?: string;
  country?: SchemaCountryInput;
}

export interface HouseProductSchemaProps {
  properties: HouseProductItem[];
  id?: string;
}

function buildAddress(property: HouseProductItem) {
  const rawAddress =
    typeof property.address === "object" && property.address
      ? property.address
      : undefined;

  const address =
    typeof property.address === "string"
      ? property.address
      : rawAddress?.address;
  const community = property.community ?? rawAddress?.community;
  const city = property.city ?? rawAddress?.city;
  const country = property.country ?? rawAddress?.country;
  const countryName = getSchemaCountryName(country, "");

  if (!address && !community && !city && !country) return undefined;

  return {
    "@type": "PostalAddress",
    streetAddress: address,
    addressLocality: community,
    addressRegion: city,
    addressCountry: countryName
      ? {
          "@type": "Country",
          name: countryName,
        }
      : undefined,
  };
}

function buildArea(area?: number | string | HouseProductArea) {
  if (area === undefined || area === null) return undefined;

  if (typeof area === "object") {
    if (area.value === undefined || area.value === null) return undefined;

    return {
      "@type": "QuantitativeValue",
      value: area.value,
      unitText: area.unitText,
    };
  }

  return {
    "@type": "QuantitativeValue",
    value: area,
  };
}

function buildNumberValue(name: string, value?: number | string) {
  if (value === undefined || value === null || value === "") return undefined;

  return {
    "@type": "QuantitativeValue",
    name,
    value,
  };
}

function buildImages(image?: string | string[]) {
  if (Array.isArray(image)) {
    return image.map(toAbsoluteImageUrl).filter(Boolean);
  }

  return image ? toAbsoluteImageUrl(image) : undefined;
}

function getPropertyType(schemaType?: string | string[]) {
  const types = Array.isArray(schemaType) ? schemaType : [schemaType];

  if (
    types.some((type) =>
      /apartment|penthouse|شقة|شقق|بنتهاوس/i.test(type || ""),
    )
  ) {
    return "Apartment";
  }

  if (
    types.some((type) => {
      const normalizedType = type?.trim() || "";

      return (
        /office|land|مكتب|مكاتب|أرض|ارض|أراضي|اراضي/i.test(normalizedType) ||
        /^place$/i.test(normalizedType)
      );
    })
  ) {
    return "Place";
  }

  return "House";
}

export default function HouseProductSchema({
  properties,
  id,
}: HouseProductSchemaProps) {
  const schemas = properties
    .filter((property) => property.name && property.url)
    .map((property) => ({
      "@context": "https://schema.org",
      "@type": ["Product", getPropertyType(property.schemaType)],
      name: property.name,
      url: property.url,
      description: safeSchemaFirstSentence(property.description) || undefined,
      image: buildImages(property.image),
      address: buildAddress(property),
      floorSize: buildArea(property.area),
      numberOfRooms: buildNumberValue("Bedroom(s)", property.bedrooms),
      numberOfBathroomsTotal: property.bathrooms,
      offers:
        property.price === undefined || property.price === null
          ? undefined
          : {
              "@type": "Offer",
              price: property.price,
              priceCurrency: property.currency || "AED",
              url: property.url,
            },
    }));

  return <SchemaScript id={id} schema={schemas} />;
}
