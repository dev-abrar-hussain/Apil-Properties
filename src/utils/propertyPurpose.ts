export interface IPropertyPurpose {
  id: number;
  name: string;
}

interface PropertyPurposeSource {
  property_purpose?: IPropertyPurpose | string | number | null;
  property_purpose_id?: number | string | null;
  property_purpose_name?: string | null;
  propertyPurpose?: IPropertyPurpose | string | number | null;
  propertyPurposeId?: number | string | null;
  purpose?: IPropertyPurpose | string | number | null;
  purpose_id?: number | string | null;
  purpose_name?: string | null;
  bedroom?: string | number | { name?: string | null } | null;
  category?: string | { name?: string | null } | null;
}

const COMMERCIAL_PURPOSE_ID = 2;
const RESIDENTIAL_PURPOSE_ID = 1;

// The property endpoints currently expose the bedroom/category labels but not
// property_purpose. Keep this exact fallback until the new field is available
// there as well; an explicit API purpose always takes precedence.
const LEGACY_COMMERCIAL_BEDROOMS = new Set([
  "executive offices",
  "premium offices",
  "prestige offices",
  "standard offices",
  "المكاتب التنفيذية",
  "المكاتب القياسية",
  "المكاتب المتميزة",
  "مكاتب فاخرة",
]);

function normalize(value: unknown): string {
  return String(value ?? "").trim().toLocaleLowerCase("en-US");
}

function getNamedValue(value: unknown): unknown {
  if (value && typeof value === "object" && "name" in value) {
    return value.name;
  }

  return value;
}

function getPurposeId(source: PropertyPurposeSource): number {
  const purpose =
    source.property_purpose ?? source.propertyPurpose ?? source.purpose;
  const nestedId =
    purpose && typeof purpose === "object" && "id" in purpose
      ? purpose.id
      : purpose;

  return Number(
    nestedId ??
      source.property_purpose_id ??
      source.propertyPurposeId ??
      source.purpose_id,
  );
}

function getPurposeName(source: PropertyPurposeSource): string {
  const purpose =
    source.property_purpose ?? source.propertyPurpose ?? source.purpose;

  return normalize(
    getNamedValue(purpose) ??
      source.property_purpose_name ??
      source.purpose_name,
  );
}

export function isCommercialProperty(source: PropertyPurposeSource): boolean {
  const purposeId = getPurposeId(source);

  if (purposeId === COMMERCIAL_PURPOSE_ID) return true;
  if (purposeId === RESIDENTIAL_PURPOSE_ID) return false;

  const purposeName = getPurposeName(source);
  if (purposeName === "commercial" || purposeName === "تجاري") return true;
  if (purposeName === "residential" || purposeName === "سكني") return false;

  const bedroom = normalize(getNamedValue(source.bedroom));
  const category = normalize(getNamedValue(source.category));

  return (
    LEGACY_COMMERCIAL_BEDROOMS.has(bedroom) ||
    category === "office" ||
    category === "commercial" ||
    category === "مكتب" ||
    category === "تجاري"
  );
}

// Land/plot listings (Land, Villa/Mansion/School Land) have no bedrooms or bathrooms.
export function isLandProperty(source: PropertyPurposeSource): boolean {
  return /land|plot|أرض|أراض|ارض|اراض|مخطط/i.test(
    normalize(getNamedValue(source.category)),
  );
}

export function isStudioBedroom(bedroom: string | number | null | undefined) {
  const value = normalize(bedroom);
  return value === "studio" || value === "استوديو";
}

export function isSinglePropertyCount(
  value: string | number | null | undefined,
) {
  const normalizedValue = String(value ?? "")
    .trim()
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)));

  return /^(?:1(?:\.0+)?)$/.test(normalizedValue);
}
