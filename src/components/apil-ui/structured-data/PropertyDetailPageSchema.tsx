import {
  safeSchemaFirstSentence,
  safeSchemaName,
} from "@/utils/structured-data/schemaText";
import { toAbsoluteImageUrl } from "@/utils/structured-data/schemaUrls";
import SchemaScript from "./SchemaScript";

export interface PropertyDetailPageSchemaProps {
  url: string;
  websiteUrl: string;
  pageName: string;
  pageDescription: string;
  propertyName: string;
  propertyDescription: string;
  propertyType?: string;
  propertyCategory?: string;
  images?: string[];
  numberOfRooms?: number | string | null;
  numberOfBathroomsTotal?: number | string | null;
  floorSize?: number | string | null;
  addressLocality?: string;
  addressRegion?: string;
  addressCountry?: string;
  price?: number | string | null;
  priceCurrency?: string;
  availability?: string;
  id?: string;
}

type PropertySchemaKind = "apartment" | "office" | "land" | "house";

function getPropertySchemaKind(
  propertyType?: string,
  propertyCategory?: string,
): PropertySchemaKind {
  const normalizedType = `${safeSchemaName(propertyType)} ${safeSchemaName(propertyCategory)}`
    .trim()
    .toLowerCase();

  if (/\boffices?\b|مكتب|مكاتب/i.test(normalizedType)) return "office";
  if (
    /\bland\b|\bplots?\b|أرض|ارض|أراضي|اراضي|قطعة\s*(?:أرض|ارض)/i.test(
      normalizedType,
    )
  ) {
    return "land";
  }
  if (
    /apartment|penthouse|duplex|flat|studio|شقة|بنتهاوس|دوبلكس|استوديو/i.test(
      normalizedType,
    )
  ) {
    return "apartment";
  }

  return "house";
}

function normalizeNumber(value?: number | string | null) {
  if (value === undefined || value === null || value === "") return undefined;

  if (typeof value === "number") {
    return Number.isFinite(value) ? value : undefined;
  }

  const normalizedValue = Number(value.replace(/,/g, "").trim());
  return Number.isFinite(normalizedValue) ? normalizedValue : undefined;
}

function normalizeAvailability(value?: string) {
  const normalizedValue = safeSchemaName(value);

  if (!normalizedValue) return "https://schema.org/InStock";
  if (/^https:\/\/schema\.org\//i.test(normalizedValue)) {
    return normalizedValue;
  }

  return `https://schema.org/${normalizedValue.replace(/^.*\//, "")}`;
}

export default function PropertyDetailPageSchema({
  url,
  websiteUrl,
  pageName,
  pageDescription,
  propertyName,
  propertyDescription,
  propertyType,
  propertyCategory,
  images,
  numberOfRooms,
  numberOfBathroomsTotal,
  floorSize,
  addressLocality,
  addressRegion,
  addressCountry,
  price,
  priceCurrency = "AED",
  availability,
  id = "property-detail",
}: PropertyDetailPageSchemaProps) {
  const propertyId = `${url}#property`;
  const cleanImages = Array.from(
    new Set(
      (images || [])
        .map((image) => toAbsoluteImageUrl(image))
        .filter(Boolean),
    ),
  );
  const cleanWebsiteUrl = websiteUrl.replace(/#.*$/, "");
  const propertySchemaKind = getPropertySchemaKind(
    propertyType,
    propertyCategory,
  );
  const normalizedFloorSize = normalizeNumber(floorSize);
  const additionalAreaName =
    propertySchemaKind === "office"
      ? "Office Floor Area"
      : propertySchemaKind === "land"
        ? "Plot Area"
        : undefined;

  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: safeSchemaName(pageName, propertyName),
    description:
      safeSchemaFirstSentence(pageDescription, propertyDescription) || undefined,
    isPartOf: {
      "@id": `${cleanWebsiteUrl}#website`,
    },
    mainEntity: {
      "@id": propertyId,
    },
    breadcrumb: {
      "@id": `${url}#breadcrumb`,
    },
    publisher: {
      "@id": `${cleanWebsiteUrl}#organization`,
    },
  };

  const propertySchema = {
    "@type":
      propertySchemaKind === "office" || propertySchemaKind === "land"
        ? "Place"
        : propertySchemaKind === "apartment"
          ? "Apartment"
          : "House",
    "@id": propertyId,
    name: safeSchemaName(propertyName, pageName),
    url,
    description:
      safeSchemaFirstSentence(propertyDescription, pageDescription) || undefined,
    image: cleanImages.length ? cleanImages : undefined,
    ...(additionalAreaName && normalizedFloorSize !== undefined
      ? {
          additionalProperty: {
            "@type": "PropertyValue",
            name: additionalAreaName,
            value: normalizedFloorSize,
          },
        }
      : {}),
    numberOfRooms: normalizeNumber(numberOfRooms),
    numberOfBathroomsTotal: normalizeNumber(numberOfBathroomsTotal),
    floorSize: {
      "@type": "QuantitativeValue",
      value: normalizedFloorSize,
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: safeSchemaName(addressLocality) || undefined,
      addressRegion: safeSchemaName(addressRegion) || undefined,
      addressCountry: safeSchemaName(addressCountry) || undefined,
    },
  };

  const offerSchema = {
    "@type": "Offer",
    "@id": `${url}#offer`,
    url,
    price: normalizeNumber(price),
    priceCurrency,
    availability: normalizeAvailability(availability),
    itemOffered: {
      "@id": propertyId,
    },
  };

  return (
    <>
      <SchemaScript id={`${id}-webpage-schema`} schema={webPageSchema} />
      <SchemaScript
        id={`${id}-property-offer-schema`}
        schema={{
          "@context": "https://schema.org",
          "@graph": [propertySchema, offerSchema],
        }}
      />
    </>
  );
}
