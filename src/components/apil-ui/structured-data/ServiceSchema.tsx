import SchemaScript from "./SchemaScript";
import { safeSchemaFirstSentence } from "@/utils/structured-data/schemaText";

type JsonLdValue = Record<string, unknown>;

export interface ServiceSchemaProps {
  schemaId?: string;
  id?: string;
  name: string;
  url: string;
  serviceType: string;
  description: string;
  areaServed: JsonLdValue;
  provider?: JsonLdValue;
}

export default function ServiceSchema({
  schemaId,
  id,
  name,
  url,
  serviceType,
  description,
  areaServed,
  provider,
}: ServiceSchemaProps) {
  const cleanDescription = safeSchemaFirstSentence(description);

  if (!name || !url || !serviceType || !cleanDescription) return null;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": schemaId,
    name,
    url,
    serviceType,
    description: cleanDescription,
    areaServed,
    provider,
  };

  return <SchemaScript id={id} schema={schema} />;
}
