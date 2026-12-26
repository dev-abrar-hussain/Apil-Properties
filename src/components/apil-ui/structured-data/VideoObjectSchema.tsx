import SchemaScript from "./SchemaScript";
import { safeSchemaFirstSentence } from "@/utils/structured-data/schemaText";

type JsonLdValue = Record<string, unknown>;

export interface VideoObjectSchemaProps {
  schemaId?: string;
  id?: string;
  name?: string;
  description?: string;
  thumbnailUrl?: string;
  uploadDate?: string;
  duration?: string;
  url?: string;
  contentUrl?: string;
  encodingFormat?: string;
  about?: JsonLdValue;
  publisher?: JsonLdValue;
}

export default function VideoObjectSchema({
  schemaId,
  id,
  name,
  description,
  thumbnailUrl,
  uploadDate,
  duration,
  url,
  contentUrl,
  encodingFormat,
  about,
  publisher,
}: VideoObjectSchemaProps) {
  const cleanDescription = safeSchemaFirstSentence(description);

  if (!name || !cleanDescription || !thumbnailUrl || !uploadDate) return null;

  const schema = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    "@id": schemaId,
    name,
    description: cleanDescription,
    thumbnailUrl,
    uploadDate,
    ...(duration ? { duration } : {}),
    ...(url ? { url } : {}),
    ...(contentUrl ? { contentUrl } : {}),
    ...(encodingFormat ? { encodingFormat } : {}),
    ...(about ? { about } : {}),
    ...(publisher ? { publisher } : {}),
  };

  return <SchemaScript id={id} schema={schema} />;
}
