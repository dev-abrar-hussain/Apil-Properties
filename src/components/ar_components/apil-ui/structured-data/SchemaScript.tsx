import JsonLdScript from "./JsonLdScript";
import { normalizeSchemaImageUrls } from "@/utils/structured-data/schemaUrls";

type JsonLdSchema = Record<string, unknown>;

export interface SchemaScriptProps {
  schema?: JsonLdSchema | JsonLdSchema[] | null;
  id?: string;
}

function isRenderableSchema(schema: JsonLdSchema) {
  return Object.keys(schema).length > 0;
}

function stringifySchema(schema: JsonLdSchema | JsonLdSchema[]) {
  try {
    return JSON.stringify(schema).replace(/</g, "\\u003c");
  } catch {
    return "";
  }
}

function encodeBase64Utf8(value: string) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";

  for (let index = 0; index < bytes.length; index += 1) {
    binary += String.fromCharCode(bytes[index]);
  }

  return btoa(binary);
}

export default function SchemaScript({ schema, id }: SchemaScriptProps) {
  if (!schema) return null;

  const renderableSchema = Array.isArray(schema)
    ? schema.filter(isRenderableSchema)
    : isRenderableSchema(schema)
      ? schema
      : null;

  if (
    !renderableSchema ||
    (Array.isArray(renderableSchema) && renderableSchema.length === 0)
  ) {
    return null;
  }

  const json = stringifySchema(
    normalizeSchemaImageUrls(renderableSchema),
  );

  if (!json) return null;

  return <JsonLdScript id={id} encodedJson={encodeBase64Utf8(json)} />;
}
