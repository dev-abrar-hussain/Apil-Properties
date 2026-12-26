import SchemaScript from "./SchemaScript";
import { toAbsoluteImageUrl } from "@/utils/structured-data/schemaUrls";
import { safeSchemaFirstSentence } from "@/utils/structured-data/schemaText";
import { pluralizePropertyTypeSchemaName } from "@/utils/structured-data/schemaListingName";
import {
  getSchemaCountryName,
  type SchemaCountryInput,
} from "@/utils/structured-data/schemaCountry";

export type ItemListSchemaItemType =
  | "city"
  | "community"
  | "project"
  | "property"
  | "propertyType"
  | "intent"
  | "service"
  | "video"
  | "question";

export interface ItemListSchemaLocation {
  name?: string;
  url?: string;
  address?: string;
}

export interface ItemListSchemaPostalAddress {
  streetAddress?: string;
  addressLocality?: string;
  addressRegion?: string;
  addressCountry?: SchemaCountryInput;
}

export interface ItemListSchemaQuantitativeValue {
  value?: number | string;
  unitText?: string;
}

export interface ItemListSchemaItem {
  name: string;
  url?: string;
  itemId?: string;
  schemaType?: string | string[];
  description?: string;
  image?: string;
  uploadDate?: string;
  price?: number | string;
  priceCurrency?: string;
  availability?: string;
  location?: string | ItemListSchemaLocation;
  floorSize?: number | string | ItemListSchemaQuantitativeValue;
  numberOfBedrooms?: number | string;
  numberOfBathroomsTotal?: number | string;
  address?: string | ItemListSchemaPostalAddress | Record<string, unknown>;
}

export interface ItemListSchemaProps {
  name: string;
  description?: string;
  url?: string;
  items: ItemListSchemaItem[];
  itemType?: ItemListSchemaItemType;
  schemaId?: string;
  itemListOrder?: string;
  itemSchemaType?: string | string[];
  itemShape?: "nested" | "flat";
  inferBedroomsFromUrl?: boolean;
  id?: string;
}

function getSchemaItemType(itemType?: ItemListSchemaItemType) {
  switch (itemType) {
    case "city":
      return "Place";
    case "community":
      return "Place";
    case "project":
      return "Residence";
    case "property":
      return ["Product", "House"];
    case "service":
      return "Service";
    case "video":
      return "VideoObject";
    case "question":
      return "Question";
    case "propertyType":
    case "intent":
    default:
      return "Thing";
  }
}

function buildLocation(location?: string | ItemListSchemaLocation) {
  if (!location) return undefined;

  if (typeof location === "string") {
    return {
      "@type": "Place",
      name: location,
    };
  }

  return {
    "@type": "Place",
    name: location.name,
    url: location.url,
    address: location.address,
  };
}

function buildFloorSize(floorSize?: ItemListSchemaItem["floorSize"]) {
  if (!floorSize) return undefined;

  if (typeof floorSize === "object") {
    return {
      "@type": "QuantitativeValue",
      value: floorSize.value,
      unitText: floorSize.unitText,
    };
  }

  return {
    "@type": "QuantitativeValue",
    value: floorSize,
  };
}

function buildAddress(address?: ItemListSchemaItem["address"]) {
  if (!address) return undefined;

  if (typeof address === "string") {
    return address;
  }

  const addressCountry = address.addressCountry as SchemaCountryInput;
  const countryName = getSchemaCountryName(addressCountry, "");

  return {
    "@type": "PostalAddress",
    ...address,
    addressCountry: countryName
      ? {
          "@type": "Country",
          name: countryName,
        }
      : undefined,
  };
}

function normalizeDedupeValue(value?: string) {
  return value?.trim().replace(/\/+$/, "").toLowerCase();
}

function normalizeOptionalText(value?: string) {
  const normalizedValue = value?.trim();
  return normalizedValue || undefined;
}

function normalizeAvailability(value?: string) {
  const normalizedValue = normalizeOptionalText(value);

  if (!normalizedValue) return "https://schema.org/InStock";

  return normalizedValue.replace(
    /^http:\/\/(?:www\.)?schema\.org\//i,
    "https://schema.org/",
  );
}

function getItemDedupeKey(item: ItemListSchemaItem) {
  return (
    normalizeDedupeValue(item.url) ||
    normalizeDedupeValue(item.itemId) ||
    normalizeDedupeValue(item.name) ||
    ""
  );
}

function dedupeItems(items: ItemListSchemaItem[]) {
  const seen = new Set<string>();

  return items.filter((item) => {
    const key = getItemDedupeKey(item);

    if (!key) return true;
    if (seen.has(key)) return false;

    seen.add(key);
    return true;
  });
}

function toPositiveNumber(value?: number | string) {
  if (value === undefined || value === null || value === "") return undefined;

  const numberValue =
    typeof value === "number" ? value : Number(value.replace(/,/g, "").trim());

  return Number.isFinite(numberValue) && numberValue > 0
    ? numberValue
    : undefined;
}

function getPropertyBedroomCount(
  item: ItemListSchemaItem,
  inferFromUrl: boolean,
) {
  const explicitBedroomCount = toPositiveNumber(item.numberOfBedrooms);

  if (explicitBedroomCount !== undefined || !inferFromUrl) {
    return explicitBedroomCount;
  }

  const bedroomMatch = item.url?.match(
    /(?:^|[-/])(\d+)-bed(?:room)?s?(?=[-/?#]|$)/i,
  );

  return bedroomMatch ? Number(bedroomMatch[1]) : undefined;
}

function getPropertyType(schemaType?: string | string[]) {
  const types = Array.isArray(schemaType) ? schemaType : [schemaType];
  const isApartment = types.some((type) =>
    /apartment|penthouse|شقة|شقق|بنتهاوس/i.test(type || ""),
  );

  if (isApartment) return "Apartment";

  const isPlace = types.some((type) => {
    const normalizedType = type?.trim() || "";

    return (
      /office|land|مكتب|مكاتب|أرض|ارض|أراضي|اراضي/i.test(normalizedType) ||
      /^place$/i.test(normalizedType)
    );
  });

  return isPlace ? "Place" : "House";
}

export default function ItemListSchema({
  name,
  description,
  url,
  items,
  itemType,
  schemaId,
  itemListOrder,
  itemSchemaType,
  itemShape = "nested",
  inferBedroomsFromUrl = false,
  id,
}: ItemListSchemaProps) {
  const requiresNestedItem =
    itemType === "property" ||
    itemType === "service" ||
    itemType === "video" ||
    itemType === "question";
  const useFlatItems = itemShape === "flat" && !requiresNestedItem;
  const requiresItemUrl =
    useFlatItems ||
    itemType === "project" ||
    itemType === "service" ||
    itemType === "video" ||
    itemType === "question";
  const validItems = dedupeItems(
    items.filter((item) => {
      if (!item.name) return false;

      return requiresItemUrl ? Boolean(item.url) : true;
    }),
  );

  if (!validItems.length) return null;

  const schemaItemType = itemSchemaType || getSchemaItemType(itemType);
  const omitsRootDescription =
    itemType === "project" ||
    itemType === "property" ||
    itemType === "service" ||
    itemType === "video";
  const omitsRootUrlAndOrder = omitsRootDescription || itemType === "question";
  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": schemaId,
    name,
    description: omitsRootDescription
      ? undefined
      : safeSchemaFirstSentence(description) || undefined,
    url: omitsRootUrlAndOrder ? undefined : url,
    numberOfItems: validItems.length,
    itemListOrder: omitsRootUrlAndOrder ? undefined : itemListOrder,
    itemListElement: validItems.map((item, index) => {
      if (useFlatItems) {
        return {
          "@type": "ListItem",
          position: index + 1,
          name:
            itemType === "propertyType"
              ? pluralizePropertyTypeSchemaName(item.name, "ar")
              : item.name,
          url: item.url,
        };
      }

      if (itemType === "property") {
        const propertyType = getPropertyType(item.schemaType);
        const propertyId =
          item.itemId ||
          (item.url ? `${item.url}#${propertyType.toLowerCase()}` : undefined);
        const price = toPositiveNumber(item.price);

        return {
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Offer",
            "@id": item.url ? `${item.url}#offer` : undefined,
            url: item.url,
            priceCurrency:
              price === undefined ? undefined : item.priceCurrency || "AED",
            price,
            availability: normalizeAvailability(item.availability),
            itemOffered: {
              "@type": propertyType,
              "@id": propertyId,
              name: item.name,
              url: item.url,
              image: item.image ? toAbsoluteImageUrl(item.image) : undefined,
              numberOfBedrooms: getPropertyBedroomCount(
                item,
                inferBedroomsFromUrl,
              ),
              numberOfBathroomsTotal: toPositiveNumber(
                item.numberOfBathroomsTotal,
              ),
            },
          },
        };
      }

      if (itemType === "project") {
        return {
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": item.schemaType || schemaItemType,
            name: item.name,
            url: item.url,
          },
        };
      }

      if (
        itemType === "service" ||
        itemType === "video" ||
        itemType === "question"
      ) {
        return {
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": item.schemaType || schemaItemType,
            name: item.name,
            url: item.url,
            description:
              safeSchemaFirstSentence(item.description) || undefined,
            thumbnailUrl:
              itemType === "video" && item.image
                ? toAbsoluteImageUrl(item.image)
                : undefined,
            uploadDate: itemType === "video" ? item.uploadDate : undefined,
          },
        };
      }

      return {
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": item.schemaType || schemaItemType,
          "@id": item.itemId,
          name: item.name,
          url: item.url,
          description:
            safeSchemaFirstSentence(item.description) || undefined,
          image: item.image ? toAbsoluteImageUrl(item.image) : undefined,
          offers:
            item.price === undefined || item.price === null
              ? undefined
              : {
                  "@type": "Offer",
                  price: item.price,
                },
          location: buildLocation(item.location),
          floorSize: buildFloorSize(item.floorSize),
          numberOfBedrooms: item.numberOfBedrooms,
          numberOfBathroomsTotal: item.numberOfBathroomsTotal,
          address: buildAddress(item.address),
        },
      };
    }),
  };

  return <SchemaScript id={id} schema={schema} />;
}
