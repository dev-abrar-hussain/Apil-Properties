const TEXT_ENTITY_MAP: Record<string, string> = {
  amp: "&",
  quot: '"',
  apos: "'",
  nbsp: " ",
  lt: "<",
  gt: ">",
  ndash: "-",
  mdash: "-",
  lsquo: "'",
  rsquo: "'",
  ldquo: '"',
  rdquo: '"',
};

const HTML_CONTENT_ENTITY_MAP: Record<string, string> = {
  ...TEXT_ENTITY_MAP,
  lt: "&lt;",
  gt: "&gt;",
};

function decodeEntitiesWithMap(
  value: string,
  entityMap: Record<string, string>,
) {
  function decodeCodePoint(codePoint: number, fallback: string) {
    if (!Number.isInteger(codePoint) || codePoint < 0 || codePoint > 0x10ffff) {
      return fallback;
    }

    if (entityMap.lt === "&lt;" && codePoint === 60) return "&lt;";
    if (entityMap.gt === "&gt;" && codePoint === 62) return "&gt;";

    return String.fromCodePoint(codePoint);
  }

  return value.replace(
    /&(?:#(\d+)|#x([0-9a-f]+)|([a-z][a-z0-9]+));/gi,
    (entity, decimal, hex, named) => {
      if (decimal) {
        return decodeCodePoint(Number(decimal), entity);
      }

      if (hex) {
        return decodeCodePoint(Number.parseInt(hex, 16), entity);
      }

      const replacement = entityMap[String(named).toLowerCase()];
      return replacement ?? entity;
    },
  );
}

function decodeRepeatedly(value: string, entityMap: Record<string, string>) {
  let decoded = value;

  for (let index = 0; index < 3; index += 1) {
    const nextValue = decodeEntitiesWithMap(decoded, entityMap);
    if (nextValue === decoded) break;
    decoded = nextValue;
  }

  return decoded;
}

export function decodeHtmlEntities(value?: string | null) {
  if (!value) return "";

  return decodeRepeatedly(value, TEXT_ENTITY_MAP);
}

export function decodeHtmlContentEntities(value?: string | null) {
  if (!value) return "";

  return decodeRepeatedly(value, HTML_CONTENT_ENTITY_MAP);
}

export function stripHtmlToText(value?: string | null) {
  if (!value) return "";

  return decodeHtmlEntities(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
