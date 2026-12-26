import SchemaScript from "./SchemaScript";
import { safeSchemaFirstSentence } from "@/utils/structured-data/schemaText";

type JsonLdValue = Record<string, unknown>;
type JsonLdReference = { "@id": string };

export interface CollectionPageBreadcrumbItem {
  name: string;
  url: string;
}

export interface CollectionPageSchemaProps {
  name: string;
  headline?: string;
  description: string;
  url: string;
  schemaId?: string;
  inLanguage?: string;
  breadcrumbs?: CollectionPageBreadcrumbItem[];
  breadcrumb?: JsonLdValue;
  mainEntity?: JsonLdReference | JsonLdReference[];
  publisher?: JsonLdValue;
  about?: JsonLdValue;
  isPartOf?: JsonLdValue;
  websiteId?: string;
  id?: string;
}

function buildBreadcrumbSchema(items: CollectionPageBreadcrumbItem[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export default function CollectionPageSchema({
  name,
  headline,
  description,
  url,
  schemaId,
  inLanguage,
  breadcrumbs,
  breadcrumb,
  mainEntity,
  publisher,
  about,
  isPartOf,
  websiteId,
  id,
}: CollectionPageSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": schemaId || `${url}#collectionpage`,
    url: url,
    name,
    headline,
    description: safeSchemaFirstSentence(description) || undefined,
    inLanguage,
    isPartOf: isPartOf || (websiteId ? { "@id": websiteId } : undefined),
    about,
    breadcrumb:
      breadcrumb ||
      (breadcrumbs?.length ? buildBreadcrumbSchema(breadcrumbs) : undefined),
    mainEntity,
    publisher,
  };

  return <SchemaScript id={id} schema={schema} />;
}
