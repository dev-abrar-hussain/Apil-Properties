import SchemaScript from "./SchemaScript";
import { safeSchemaFirstSentence } from "@/utils/structured-data/schemaText";

type JsonLdValue = Record<string, unknown>;

export interface WebPageSchemaProps {
  schemaType?: "WebPage" | "AboutPage" | "ContactPage";
  name: string;
  description: string;
  url: string;
  schemaId?: string;
  inLanguage?: string;
  dateModified?: string;
  isPartOf?: JsonLdValue;
  about?: JsonLdValue;
  mainEntity?: JsonLdValue | JsonLdValue[];
  breadcrumb?: JsonLdValue;
  publisher?: JsonLdValue;
  id?: string;
}

export default function WebPageSchema({
  schemaType = "WebPage",
  name,
  description,
  url,
  schemaId,
  inLanguage,
  dateModified,
  isPartOf,
  about,
  mainEntity,
  breadcrumb,
  publisher,
  id,
}: WebPageSchemaProps) {
  const schema = {
    "@context": "https://schema.org",
    "@type": schemaType,
    "@id": schemaId || `${url}#webpage`,
    name,
    description: safeSchemaFirstSentence(description) || undefined,
    url,
    inLanguage,
    dateModified,
    isPartOf,
    about,
    mainEntity,
    breadcrumb,
    publisher,
  };

  return <SchemaScript id={id} schema={schema} />;
}
