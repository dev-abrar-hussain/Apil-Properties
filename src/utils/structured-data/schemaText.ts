const BASIC_ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&quot;": '"',
  "&#34;": '"',
  "&apos;": "'",
  "&#39;": "'",
  "&lt;": "<",
  "&gt;": ">",
  "&nbsp;": " ",
};

type SchemaTextValue = unknown;

function toSchemaText(value: SchemaTextValue): string {
  if (value === null || value === undefined) return "";

  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value.map(toSchemaText).filter(Boolean).join(" ");
  }

  if (typeof value === "object") {
    const record = value as Record<string, unknown>;
    const preferredValue =
      record.name ??
      record.title ??
      record.label ??
      record.value ??
      record.description ??
      record.en ??
      record.ar ??
      record.slug;

    return toSchemaText(preferredValue);
  }

  return "";
}

export function stripHtml(value?: SchemaTextValue): string {
  const text = toSchemaText(value);

  if (!text) return "";

  return decodeBasicEntities(text).replace(/<[^>]*>/g, " ");
}

function decodeBasicEntities(value: string) {
  return value.replace(
    /&(amp|quot|apos|lt|gt|nbsp);|&#(34|39);/g,
    (entity) => BASIC_ENTITIES[entity] || entity,
  );
}

function limitText(value: string, maxLength?: number) {
  if (!maxLength || maxLength <= 0 || value.length <= maxLength) {
    return value;
  }

  const truncated = value.slice(0, maxLength).trim();
  const lastSpace = truncated.lastIndexOf(" ");

  if (lastSpace > Math.floor(maxLength * 0.6)) {
    return truncated.slice(0, lastSpace).trim();
  }

  return truncated;
}

export function sanitizeSchemaText(
  value?: SchemaTextValue,
  maxLength?: number,
): string {
  const textValue = stripHtml(value);

  if (!textValue) return "";

  const cleanValue = decodeBasicEntities(textValue).replace(/\s+/g, " ").trim();

  return limitText(cleanValue, maxLength);
}

export function safeSchemaName(
  value?: SchemaTextValue,
  fallback: SchemaTextValue = "",
): string {
  return sanitizeSchemaText(value) || sanitizeSchemaText(fallback);
}

export function safeSchemaDescription(
  value?: SchemaTextValue,
  fallback: SchemaTextValue = "",
  maxLength?: number,
): string {
  return (
    sanitizeSchemaText(value, maxLength) ||
    sanitizeSchemaText(fallback, maxLength)
  );
}

export function safeSchemaFirstSentence(
  value?: SchemaTextValue,
  fallback: SchemaTextValue = "",
): string {
  const cleanValue = sanitizeSchemaText(value) || sanitizeSchemaText(fallback);

  if (!cleanValue) return "";

  const firstStopIndex = cleanValue.search(/[.!?۔؟](?=\s|$)/u);

  return firstStopIndex === -1
    ? cleanValue
    : cleanValue.slice(0, firstStopIndex + 1).trim();
}
