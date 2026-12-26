
const CITY_SLUG_MAP: Record<string, string> = {
  dubai: "dubai",
  دبي: "dubai",
  "abu dhabi": "abu-dhabi",
  abudhabi: "abu-dhabi",
  "abu-dhabi": "abu-dhabi",
  أبوظبي: "abu-dhabi",
  "أبو ظبي": "abu-dhabi",
  sharjah: "sharjah",
  الشارقة: "sharjah",
  "ras al khaimah": "ras-al-khaimah",
  rasalkhaimah: "ras-al-khaimah",
  "ras-al-khaimah": "ras-al-khaimah",
  "رأس الخيمة": "ras-al-khaimah",
  "umm al quwain": "umm-al-quwain",
  ummalquwain: "umm-al-quwain",
  "umm-al-quwain": "umm-al-quwain",
  "أم القيوين": "umm-al-quwain",
  ajman: "ajman",
  عجمان: "ajman",
  fujairah: "fujairah",
  الفجيرة: "fujairah",
  athens: "athens",
  أثينا: "athens",
};

const COUNTRY_SLUG_MAP: Record<string, string> = {
  uae: "uae",
  الإمارات: "uae",
  "الإمارات العربية المتحدة": "uae",
  "united arab emirates": "uae",
  greece: "greece",
  اليونان: "greece",
};

const EN_LOCATION_MAP: Record<string, string> = {
  الشارقة: "Sharjah",
  دبي: "Dubai",
  أبوظبي: "Abu Dhabi",
  "أبو ظبي": "Abu Dhabi",
  "رأس الخيمة": "Ras Al Khaimah",
  "أم القيوين": "Umm Al Quwain",
  عجمان: "Ajman",
  الفجيرة: "Fujairah",
  الإمارات: "UAE",
  أثينا: "Athens",
};

export function enLocationName(name: string): string {
  if (!name) return "";
  const trimmed = name.trim();
  return EN_LOCATION_MAP[trimmed] || trimmed;
}

export function resolveCitySlug(cityEntity: any, citySlugField?: any, cityNameFallback?: string): string {
  if (cityEntity && typeof cityEntity === "object" && typeof cityEntity.slug === "string" && cityEntity.slug.trim()) {
    return cityEntity.slug.trim().toLowerCase();
  }
  if (typeof citySlugField === "string" && citySlugField.trim()) {
    return citySlugField.trim().toLowerCase();
  }

  const rawName = typeof cityEntity === "string"
    ? cityEntity
    : (cityEntity?.name || cityEntity?.city_name || cityNameFallback || "");

  const normalized = String(rawName).trim().toLowerCase();
  if (CITY_SLUG_MAP[normalized]) {
    return CITY_SLUG_MAP[normalized];
  }

  const slugified = normalized
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slugified || "dubai";
}

export function resolveCountrySlug(countryEntity: any, countrySlugField?: any, countryNameFallback?: string): string {
  if (countryEntity && typeof countryEntity === "object" && typeof countryEntity.slug === "string" && countryEntity.slug.trim()) {
    return countryEntity.slug.trim().toLowerCase();
  }
  if (typeof countrySlugField === "string" && countrySlugField.trim()) {
    return countrySlugField.trim().toLowerCase();
  }

  const rawName = typeof countryEntity === "string"
    ? countryEntity
    : (countryEntity?.name || countryEntity?.country_name || countryNameFallback || "");

  const normalized = String(rawName).trim().toLowerCase();
  if (COUNTRY_SLUG_MAP[normalized]) {
    return COUNTRY_SLUG_MAP[normalized];
  }

  const slugified = normalized
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slugified || "uae";
}
