import type { IProperty, IPropertyResponse } from "@/types/property";
import { CachedFetch, type ApiLocale } from "@/utils/fetch";

const PROJECT_PROPERTIES_LIMIT = 4;

interface ProjectWithProperties {
  properties?: IProperty[] | { data?: IProperty[] } | null;
}

function getEmbeddedProperties(project?: ProjectWithProperties | null) {
  if (Array.isArray(project?.properties)) {
    return project.properties;
  }

  return Array.isArray(project?.properties?.data)
    ? project.properties.data
    : [];
}

export async function fetchProjectProperties({
  project,
  projectSlug,
  locale,
}: {
  project?: ProjectWithProperties | null;
  projectSlug: string;
  locale?: ApiLocale;
}) {
  const embeddedProperties = getEmbeddedProperties(project);

  if (embeddedProperties.length) {
    return embeddedProperties.slice(0, PROJECT_PROPERTIES_LIMIT);
  }

  try {
    const params = new URLSearchParams({
      project_slug: projectSlug,
      per_page: String(PROJECT_PROPERTIES_LIMIT),
    });
    const response = await CachedFetch<IPropertyResponse>(
      `properties?${params.toString()}`,
      0,
      locale,
    );

    return (response.data || []).slice(0, PROJECT_PROPERTIES_LIMIT);
  } catch {
    return [];
  }
}

export function getProjectPropertiesListingUrl({
  projectSlug,
  locale,
}: {
  projectSlug: string;
  locale?: ApiLocale;
}) {
  const params = new URLSearchParams({
    project_slug: projectSlug,
  });
  const basePath = locale === "ar" ? "/ar/properties" : "/properties";

  return `${basePath}?${params.toString()}`;
}

export { PROJECT_PROPERTIES_LIMIT };
