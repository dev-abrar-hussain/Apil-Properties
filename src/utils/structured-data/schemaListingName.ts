type SchemaListingLocale = "en" | "ar";

interface PropertyTypeName {
  singular: string;
  plural: string;
}

const ENGLISH_PROPERTY_TYPES: PropertyTypeName[] = [
  { singular: "Hotel Apartment", plural: "Hotel Apartments" },
  { singular: "School Land", plural: "School Plots" },
  { singular: "Mansion Land", plural: "Mansion Plots" },
  { singular: "Villa Land", plural: "Villa Plots" },
  { singular: "Apartment", plural: "Apartments" },
  { singular: "Penthouse", plural: "Penthouses" },
  { singular: "Townhouse", plural: "Townhouses" },
  { singular: "Triplex", plural: "Triplexes" },
  { singular: "Duplex", plural: "Duplexes" },
  { singular: "Mansion", plural: "Mansions" },
  { singular: "Office", plural: "Offices" },
  { singular: "Villa", plural: "Villas" },
  { singular: "Plot", plural: "Plots" },
  { singular: "Land", plural: "Land Plots" },
];

const ARABIC_PROPERTY_TYPES: PropertyTypeName[] = [
  { singular: "شقة فندقية", plural: "شقق فندقية" },
  { singular: "مخططات المدرسة", plural: "قطع أراضٍ للمدارس" },
  { singular: "بنتهاوس", plural: "وحدات بنتهاوس" },
  { singular: "تاون هاوس", plural: "منازل تاون هاوس" },
  { singular: "تريبلكس", plural: "وحدات تريبلكس" },
  { singular: "دوبلكس", plural: "وحدات دوبلكس" },
  { singular: "شقة", plural: "شقق" },
  { singular: "فيلا", plural: "فلل" },
  { singular: "مكتب", plural: "مكاتب" },
  { singular: "أرض", plural: "أراضٍ" },
  { singular: "القصة", plural: "قطع أراضٍ" },
  { singular: "قصر", plural: "قصور" },
];

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function preserveEnglishCase(value: string, source: string) {
  if (source === source.toUpperCase()) return value.toUpperCase();
  if (source === source.toLowerCase()) return value.toLowerCase();
  return value;
}

function getFirstPropertyTypeMatch(
  value: string,
  propertyTypes: PropertyTypeName[],
  locale: SchemaListingLocale,
) {
  const candidates = propertyTypes.flatMap((propertyType) => [
    { ...propertyType, text: propertyType.singular, isPlural: false },
    { ...propertyType, text: propertyType.plural, isPlural: true },
  ]);
  const pattern = candidates
    .sort((left, right) => right.text.length - left.text.length)
    .map((candidate) => escapeRegExp(candidate.text))
    .join("|");
  const match = value.match(
    locale === "ar"
      ? new RegExp(pattern)
      : new RegExp(`\\b(?:${pattern})\\b`, "i"),
  );

  if (!match?.[0]) return undefined;

  const normalizedMatch = locale === "ar" ? match[0] : match[0].toLowerCase();
  const candidate = candidates.find((item) => {
    const normalizedCandidate =
      locale === "ar" ? item.text : item.text.toLowerCase();
    return normalizedCandidate === normalizedMatch;
  });

  return candidate ? { match: match[0], candidate } : undefined;
}

export function pluralizePropertyTypeSchemaName(
  value: string,
  locale: SchemaListingLocale = "en",
) {
  const cleanValue = value.trim();
  if (!cleanValue) return cleanValue;

  const propertyTypes =
    locale === "ar" ? ARABIC_PROPERTY_TYPES : ENGLISH_PROPERTY_TYPES;
  const result = getFirstPropertyTypeMatch(cleanValue, propertyTypes, locale);

  if (!result || result.candidate.isPlural) return cleanValue;

  return cleanValue.replace(
    result.match,
    locale === "ar"
      ? result.candidate.plural
      : preserveEnglishCase(result.candidate.plural, result.match),
  );
}
