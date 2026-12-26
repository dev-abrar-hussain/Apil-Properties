import { CachedFetch, type ApiLocale } from "@/utils/fetch";
import { resolveCitySlug, resolveCountrySlug } from "@/utils/locationSlug";

interface ProjectResponse {
  data?: any[];
}

interface ProjectCityIdentity {
  id?: number;
  slug?: string;
}

function cleanString(value?: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function getLocalizedText(value?: unknown): string | undefined {
  if (typeof value === "string" || typeof value === "number") {
    return cleanString(String(value));
  }

  if (!value || typeof value !== "object") return undefined;

  const record = value as Record<string, unknown>;
  return (
    getLocalizedText(record.en) ||
    getLocalizedText(record.ar) ||
    getLocalizedText(record.name) ||
    getLocalizedText(record.city_name)
  );
}

function normalizeCityName(value?: string) {
  return value
    ?.replace(
      /^(?:properties?\s+(?:for\s+sale\s+)?in|real\s+estate\s+in|عقارات\s+للبيع\s+في|عقارات\s+في)\s+/i,
      "",
    )
    .trim();
}

function toPositiveInteger(value?: unknown) {
  const numberValue = Number(value);
  return Number.isInteger(numberValue) && numberValue > 0
    ? numberValue
    : undefined;
}

function getProjectCityIdentity(project?: any): ProjectCityIdentity {
  const city = project?.city;
  const cityId = toPositiveInteger(city?.id ?? project?.city_id);
  const rawCitySlug =
    cleanString(city?.slug) || cleanString(project?.city_slug);
  const cityName = normalizeCityName(
    getLocalizedText(city?.name) ||
      getLocalizedText(city?.city_name) ||
      getLocalizedText(project?.city_name) ||
      getLocalizedText(city),
  );
  const citySlug =
    rawCitySlug || cityName
      ? resolveCitySlug(undefined, rawCitySlug, cityName)
      : undefined;

  return { id: cityId, slug: citySlug };
}

export function getProjectCitySlug(project?: any) {
  return getProjectCityIdentity(project).slug;
}

function isProjectInCity(project: any, city: ProjectCityIdentity) {
  const candidateCity = getProjectCityIdentity(project);

  if (city.slug && candidateCity.slug) {
    return city.slug.toLowerCase() === candidateCity.slug.toLowerCase();
  }

  return Boolean(city.id && candidateCity.id && city.id === candidateCity.id);
}

function buildCityProjectQueries(project: any, city: ProjectCityIdentity) {
  const queries: string[] = [];

  if (city.slug) {
    const params = new URLSearchParams({ per_page: "8" });
    params.set("filter[city_slug]", city.slug);

    const hasCountry = Boolean(
      project?.country || project?.country_slug || project?.country_name,
    );
    if (hasCountry) {
      const country = project.country;
      const countrySlug =
        cleanString(country?.slug) || cleanString(project.country_slug);
      const countryName =
        getLocalizedText(country?.name) ||
        getLocalizedText(project.country_name) ||
        getLocalizedText(country);

      params.set(
        "filter[country_slug]",
        resolveCountrySlug(undefined, countrySlug, countryName),
      );
    }

    queries.push(`projects?${params.toString()}`);
  }

  if (city.id) {
    const params = new URLSearchParams({ per_page: "8" });
    params.set("filter[city_id]", String(city.id));
    queries.push(`projects?${params.toString()}`);
  }

  return [...new Set(queries)];
}

export async function fetchRelatedCityProjects({
  project,
  currentSlug,
  locale = "en",
  limit = 3,
}: {
  project: any;
  currentSlug: string;
  locale?: ApiLocale;
  limit?: number;
}) {
  const city = getProjectCityIdentity(project);

  if (!city.id && !city.slug) return [];

  for (const query of buildCityProjectQueries(project, city)) {
    try {
      const response = await CachedFetch<ProjectResponse>(query, 3600, locale);
      const relatedProjects = (response.data || []).filter((candidate) => {
        if (!candidate?.slug || candidate.slug === currentSlug) return false;
        return isProjectInCity(candidate, city);
      });

      if (relatedProjects.length) {
        return relatedProjects.slice(0, limit);
      }
    } catch {
      // Try the next city-filter strategy.
    }
  }

  return [];
}
