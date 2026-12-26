export interface SchemaCountryObject {
  id?: number;
  name?: string | null;
  slug?: string | null;
  en?: string | null;
  ar?: string | null;
  country_name?: string | null;
  city_name?: string | null;
}

export type SchemaCountryInput =
  | string
  | SchemaCountryObject
  | null
  | undefined;

export function getSchemaCountryName(
  country: SchemaCountryInput,
  fallback = "AE",
) {
  if (typeof country === "string") {
    return country.trim() || fallback;
  }

  return (
    country?.name?.trim() ||
    country?.country_name?.trim() ||
    country?.en?.trim() ||
    country?.ar?.trim() ||
    country?.slug?.trim() ||
    fallback
  );
}

export type SchemaLocationInput = SchemaCountryInput;

export function getSchemaLocationName(
  location: SchemaLocationInput,
  fallback = "",
) {
  if (typeof location === "string") {
    return location.trim() || fallback;
  }

  return (
    location?.name?.trim() ||
    location?.city_name?.trim() ||
    location?.country_name?.trim() ||
    location?.en?.trim() ||
    location?.ar?.trim() ||
    fallback
  );
}
