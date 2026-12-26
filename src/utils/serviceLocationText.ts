export type ServiceLocationLocale = "en" | "ar";

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getLocationConnector(locale: ServiceLocationLocale) {
  return locale === "ar" ? "\u0641\u064a" : "in";
}

export function collapseDuplicateServiceLocation(
  value: string,
  location: string,
  locale: ServiceLocationLocale = "en",
) {
  const cleanValue = value.trim();
  const cleanLocation = location.trim();

  if (!cleanValue || !cleanLocation) return cleanValue;

  const connector = getLocationConnector(locale);
  const phrasePattern = `${escapeRegExp(connector)}\\s+${escapeRegExp(cleanLocation)}`;
  const duplicatePattern = new RegExp(
    `(${phrasePattern})(?:\\s*[,;|/-]?\\s*${phrasePattern})+`,
    "giu",
  );

  return cleanValue
    .replace(duplicatePattern, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function appendServiceLocationOnce(
  value: string,
  location: string,
  locale: ServiceLocationLocale = "en",
) {
  const cleanLocation = location.trim();
  const normalizedValue = collapseDuplicateServiceLocation(
    value,
    cleanLocation,
    locale,
  );

  if (!normalizedValue || !cleanLocation) return normalizedValue;

  const connector = getLocationConnector(locale);
  const baseValue = removeTrailingServiceLocation(
    normalizedValue,
    cleanLocation,
    locale,
  );

  return `${baseValue} ${connector} ${cleanLocation}`.trim();
}

export function removeTrailingServiceLocation(
  value: string,
  location: string,
  locale: ServiceLocationLocale = "en",
) {
  const cleanLocation = location.trim();
  const normalizedValue = collapseDuplicateServiceLocation(
    value,
    cleanLocation,
    locale,
  );

  if (!normalizedValue || !cleanLocation) return normalizedValue;

  const connector = getLocationConnector(locale);
  const trailingLocationPattern = new RegExp(
    `(?:\\s+${escapeRegExp(connector)}\\s+${escapeRegExp(cleanLocation)})+$`,
    "iu",
  );

  return normalizedValue.replace(trailingLocationPattern, "").trim();
}
