import { toAbsoluteImageUrl, toAbsoluteUrl } from "./schemaUrls";
import {
  safeSchemaDescription,
  safeSchemaFirstSentence,
  safeSchemaName,
  sanitizeSchemaText,
} from "./schemaText";
import {
  getSchemaCountryName,
  getSchemaLocationName,
  type SchemaCountryInput,
  type SchemaLocationInput,
} from "./schemaCountry";

type Nullable<T> = T | null | undefined;

const ARABIC_VIDEO_CATEGORY_NAMES: Record<string, string> = {
  "buyer-guides": "أدلة المشترين",
  comparison: "المقارنات",
  "community-tours": "جولات المجتمعات",
  "developer-videos": "فيديوهات المطورين",
  insights: "رؤى استثمارية",
  "investment-videos": "فيديوهات الاستثمار",
  lifestyle: "نمط الحياة",
  "market-updates": "تحديثات السوق",
  "off-plan-projects": "مشاريع على الخارطة",
  "property-management": "إدارة العقارات",
  "property-walkthroughs": "جولات العقارات",
  "service-videos": "فيديوهات الخدمات",
  updates: "تحديثات السوق",
};

export interface BreadcrumbInput {
  name?: Nullable<string>;
  label?: Nullable<string>;
  url?: Nullable<string>;
  href?: Nullable<string>;
}

export interface ItemListInput {
  name?: Nullable<string>;
  title?: Nullable<string>;
  url?: Nullable<string>;
  href?: Nullable<string>;
  description?: Nullable<string>;
  image?: Nullable<string>;
  uploadDate?: Nullable<string>;
  price?: Nullable<number | string>;
  location?: Nullable<string | Record<string, unknown>>;
  itemType?: Nullable<string>;
  itemId?: Nullable<string>;
  schemaType?: Nullable<string | string[]>;
  numberOfBedrooms?: Nullable<number | string>;
  numberOfBathroomsTotal?: Nullable<number | string>;
  floorSize?: Nullable<
    | number
    | string
    | { value?: Nullable<number | string>; unitText?: Nullable<string> }
  >;
  address?: Nullable<string | Record<string, unknown>>;
}

export interface PropertySchemaInput {
  name?: Nullable<string>;
  title?: Nullable<string>;
  url?: Nullable<string>;
  href?: Nullable<string>;
  slug?: Nullable<string>;
  schemaType?: Nullable<string | string[]>;
  description?: Nullable<string>;
  image?: Nullable<string | string[]>;
  images?: Nullable<string[]>;
  price?: Nullable<number | string>;
  currency?: Nullable<string>;
  bedrooms?: Nullable<number | string>;
  bathrooms?: Nullable<number | string>;
  area?: Nullable<
    | number
    | string
    | { value?: Nullable<number | string>; unitText?: Nullable<string> }
  >;
  address?: Nullable<string>;
  community?: Nullable<string>;
  city?: Nullable<SchemaLocationInput>;
  country?: Nullable<SchemaCountryInput>;
}

export interface ProjectSchemaInput {
  name?: Nullable<string>;
  title?: Nullable<string>;
  url?: Nullable<string>;
  href?: Nullable<string>;
  slug?: Nullable<string>;
  description?: Nullable<string>;
  image?: Nullable<string>;
  developer?: Nullable<string>;
  location?: Nullable<string | Record<string, unknown>>;
  handover?: Nullable<string>;
  address?: Nullable<string>;
  community?: Nullable<string>;
  city?: Nullable<SchemaLocationInput>;
  country?: Nullable<SchemaCountryInput>;
}

export interface FAQSchemaInput {
  question?: Nullable<string>;
  answer?: Nullable<string>;
}

export interface FormattedBreadcrumbItem {
  name: string;
  url: string;
}

export interface FormattedItemListItem {
  name: string;
  url: string;
  description?: string;
  image?: string;
  uploadDate?: string;
  price?: number | string;
  location?: string | Record<string, unknown>;
  itemType?: string;
  itemId?: string;
  schemaType?: string | string[];
  numberOfBedrooms?: number | string;
  numberOfBathroomsTotal?: number | string;
  floorSize?: number | string | { value?: number | string; unitText?: string };
  address?: string | Record<string, unknown>;
  developer?: string;
  handover?: string;
}

function cleanOptionalText(value?: Nullable<string>) {
  const cleanValue = sanitizeSchemaText(value || "");
  return cleanValue || undefined;
}

function formatVideoUploadDate(value?: Nullable<string>) {
  const cleanValue = cleanOptionalText(value);

  if (!cleanValue) return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(cleanValue)) {
    return `${cleanValue}T10:00:00+04:00`;
  }

  return cleanValue;
}

function optionalString(value?: Nullable<string>) {
  return value ?? undefined;
}

function firstImage(
  image?: Nullable<string | string[]>,
  images?: Nullable<string[]>,
) {
  if (Array.isArray(image)) {
    return image.find(Boolean);
  }

  return image || images?.find(Boolean);
}

function cleanLocation(location?: Nullable<string | Record<string, unknown>>) {
  if (!location) return undefined;

  if (typeof location === "string") {
    return cleanOptionalText(location);
  }

  return location;
}

function cleanArea(area: PropertySchemaInput["area"]) {
  if (area === undefined || area === null || area === "") return undefined;

  if (typeof area === "object") {
    const value = area.value;

    if (value === undefined || value === null || value === "") {
      return undefined;
    }

    return {
      value,
      unitText: cleanOptionalText(area.unitText),
    };
  }

  return area;
}

export function formatBreadcrumbItems(
  items: BreadcrumbInput[] = [],
): FormattedBreadcrumbItem[] {
  return items
    .map((item) => ({
      name: safeSchemaName(optionalString(item.name || item.label)),
      url: toAbsoluteUrl(optionalString(item.url || item.href)),
    }))
    .filter((item) => item.name && item.url);
}

export function formatItemListItems(
  items: ItemListInput[] = [],
): FormattedItemListItem[] {
  return items
    .map((item) => {
      const image = item.image ? toAbsoluteImageUrl(item.image) : undefined;

      return {
        name: safeSchemaName(optionalString(item.name || item.title)),
        url: toAbsoluteUrl(optionalString(item.url || item.href)),
        description: safeSchemaFirstSentence(optionalString(item.description)),
        image: image || undefined,
        uploadDate: formatVideoUploadDate(item.uploadDate),
        price: item.price ?? undefined,
        location: cleanLocation(item.location),
        itemType: cleanOptionalText(item.itemType || undefined),
        itemId: item.itemId ? toAbsoluteUrl(item.itemId) : undefined,
        schemaType: item.schemaType ?? undefined,
        numberOfBedrooms: item.numberOfBedrooms ?? undefined,
        numberOfBathroomsTotal: item.numberOfBathroomsTotal ?? undefined,
        floorSize: cleanArea(item.floorSize),
        address:
          typeof item.address === "string"
            ? cleanOptionalText(item.address)
            : item.address || undefined,
      };
    })
    .filter((item) => item.name && item.url);
}

export function formatPropertyForHouseProduct(property: PropertySchemaInput) {
  const image = firstImage(property.image, property.images);

  return {
    name: safeSchemaName(optionalString(property.name || property.title)),
    url: toAbsoluteUrl(
      optionalString(property.url || property.href || property.slug),
    ),
    schemaType: property.schemaType ?? undefined,
    description: safeSchemaFirstSentence(
      optionalString(property.description),
    ),
    image: Array.isArray(property.image)
      ? property.image.map(toAbsoluteImageUrl).filter(Boolean)
      : image
        ? toAbsoluteImageUrl(image)
        : undefined,
    price: property.price ?? undefined,
    currency: cleanOptionalText(property.currency) || "AED",
    bedrooms: property.bedrooms ?? undefined,
    bathrooms: property.bathrooms ?? undefined,
    area: cleanArea(property.area),
    address: cleanOptionalText(property.address),
    community: cleanOptionalText(property.community),
    city: cleanOptionalText(getSchemaLocationName(property.city)),
    country: cleanOptionalText(getSchemaCountryName(property.country, "")),
  };
}

export function formatPropertiesForHouseProduct(
  properties: PropertySchemaInput[] = [],
) {
  return properties
    .map(formatPropertyForHouseProduct)
    .filter((property) => property.name && property.url);
}

export function formatProjectForItemList(project: ProjectSchemaInput) {
  const image = project.image ? toAbsoluteImageUrl(project.image) : undefined;
  const streetAddress = cleanOptionalText(project.address);
  const addressLocality = cleanOptionalText(project.community);
  const addressRegion = cleanOptionalText(getSchemaLocationName(project.city));
  const addressCountry = cleanOptionalText(
    getSchemaCountryName(project.country, ""),
  );
  const address =
    streetAddress || addressLocality || addressRegion || addressCountry
      ? {
          streetAddress,
          addressLocality,
          addressRegion,
          addressCountry,
        }
      : undefined;

  return {
    name: safeSchemaName(optionalString(project.name || project.title)),
    url: toAbsoluteUrl(
      optionalString(project.url || project.href || project.slug),
    ),
    description: safeSchemaFirstSentence(optionalString(project.description)),
    image: image || undefined,
    location: cleanLocation(project.location),
    address,
    developer: cleanOptionalText(project.developer),
    handover: cleanOptionalText(project.handover),
  };
}

export function formatProjectsForItemList(projects: ProjectSchemaInput[] = []) {
  return projects
    .map(formatProjectForItemList)
    .filter((project) => project.name && project.url);
}

export function formatFaqs(faqs: FAQSchemaInput[] = []) {
  return faqs
    .map((faq) => ({
      question: safeSchemaName(optionalString(faq.question)),
      answer: safeSchemaDescription(optionalString(faq.answer)),
    }))
    .filter((faq) => faq.question && faq.answer);
}

export function getArabicVideoCategoryName(
  slug?: Nullable<string>,
  fallback?: Nullable<string>,
) {
  const cleanSlug = cleanOptionalText(slug)?.toLowerCase();

  return (
    (cleanSlug ? ARABIC_VIDEO_CATEGORY_NAMES[cleanSlug] : undefined) ||
    safeSchemaName(optionalString(fallback))
  );
}
