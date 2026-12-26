import developerOfficialWebsites from "@/data/developerOfficialWebsites.json";

const COMPANY_WORDS = new Set([
  "developer",
  "developers",
  "development",
  "developments",
  "group",
  "properties",
  "property",
  "realty",
]);

function normalizeDeveloperKey(value: string, removeCompanyWords = false) {
  const words = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  return (
    removeCompanyWords
      ? words.filter((word) => !COMPANY_WORDS.has(word))
      : words
  ).join(" ");
}

function getMatchKeys(value: string) {
  const exact = normalizeDeveloperKey(value);
  const simplified = normalizeDeveloperKey(value, true);

  return new Set(
    [
      exact,
      exact.replace(/\s+/g, ""),
      simplified,
      simplified.replace(/\s+/g, ""),
    ].filter(Boolean),
  );
}

const officialWebsiteEntries = developerOfficialWebsites.map((developer) => ({
  ...developer,
  keys: getMatchKeys(developer.name),
}));

export function getDeveloperOfficialWebsite(
  developerName: string,
  developerSlug?: string | null,
) {
  const lookupKeys = new Set([
    ...getMatchKeys(developerName),
    ...(developerSlug ? getMatchKeys(developerSlug) : []),
  ]);

  const match = officialWebsiteEntries.find((developer) =>
    [...lookupKeys].some((key) => developer.keys.has(key)),
  );

  return match?.url;
}
