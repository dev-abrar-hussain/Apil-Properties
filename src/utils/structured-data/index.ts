export {
  IMAGE_BASE_URL,
  SCHEMA_LOGO_URL,
  SITE_URL,
  buildCanonicalUrl,
  extractYouTubeVideoId,
  normalizeSchemaImageUrls,
  normalizeUrl,
  toAbsoluteImageUrl,
  toAbsoluteUrl,
  toYouTubeThumbnailUrl,
} from "./schemaUrls";

export {
  safeSchemaDescription,
  safeSchemaFirstSentence,
  safeSchemaName,
  sanitizeSchemaText,
  stripHtml,
} from "./schemaText";

export { getSchemaCountryName } from "./schemaCountry";
export type {
  SchemaCountryInput,
  SchemaCountryObject,
} from "./schemaCountry";

export {
  formatBreadcrumbItems,
  formatFaqs,
  formatItemListItems,
  getArabicVideoCategoryName,
  formatProjectForItemList,
  formatProjectsForItemList,
  formatPropertiesForHouseProduct,
  formatPropertyForHouseProduct,
} from "./schemaFormatters";
export type {
  BreadcrumbInput,
  FAQSchemaInput,
  FormattedBreadcrumbItem,
  FormattedItemListItem,
  ItemListInput,
  ProjectSchemaInput,
  PropertySchemaInput,
} from "./schemaFormatters";

export {
  buildPropertyPaginationSchemaId,
  getPropertyPaginationSchemaState,
} from "./propertyPaginationSchema";
export type { PropertyPaginationSchemaState } from "./propertyPaginationSchema";

export { pluralizePropertyTypeSchemaName } from "./schemaListingName";
