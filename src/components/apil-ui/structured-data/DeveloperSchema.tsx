import {
  safeSchemaFirstSentence,
  safeSchemaName,
  sanitizeSchemaText,
} from "@/utils/structured-data/schemaText";
import {
  normalizeUrl,
  toAbsoluteUrl,
} from "@/utils/structured-data/schemaUrls";
import SchemaScript from "./SchemaScript";

export interface DeveloperSchemaProps {
  name: string;
  pageUrl: string;
  websiteUrl?: string | null;
  description?: string | null;
  id?: string;
}

function normalizeDeveloperWebsite(
  websiteUrl: string | null | undefined,
  pageUrl: string,
) {
  const value = sanitizeSchemaText(websiteUrl);

  if (!value) return pageUrl;

  if (/^https?:\/\//i.test(value)) {
    return normalizeUrl(value);
  }

  if (value.startsWith("//")) {
    return normalizeUrl(`https:${value}`);
  }

  if (/^[^\s/]+\.[^\s/]+(?:\/.*)?$/u.test(value)) {
    return normalizeUrl(`https://${value}`);
  }

  return pageUrl;
}

export default function DeveloperSchema({
  name,
  pageUrl,
  websiteUrl,
  description,
  id,
}: DeveloperSchemaProps) {
  const developerName = safeSchemaName(name);
  const canonicalPageUrl = toAbsoluteUrl(pageUrl);
  const developerDescription = safeSchemaFirstSentence(description);

  if (!developerName || !canonicalPageUrl) return null;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${canonicalPageUrl}#organization`,
    name: developerName,
    url: normalizeDeveloperWebsite(websiteUrl, canonicalPageUrl),
    description: developerDescription || undefined,
    mainEntityOfPage: {
      "@id": `${canonicalPageUrl}#collectionpage`,
    },
  };

  return <SchemaScript id={id} schema={schema} />;
}
