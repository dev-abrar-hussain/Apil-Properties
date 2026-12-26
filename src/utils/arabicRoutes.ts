const ARABIC_ROUTE_KEYS = new Set([
  "route",
  "href",
  "canonicalUrl",
  "actionHref",
  "primaryHref",
  "secondaryHref",
  "propertiesHref",
  "projectsHref",
  "servicesHref",
]);

export function prefixArabicPath(path: string) {
  if (!path.startsWith("/") || path.startsWith("/ar/") || path === "/ar") {
    return path;
  }

  if (path.startsWith("//") || path.startsWith("/assets/")) {
    return path;
  }

  return path === "/" ? "/ar" : `/ar${path}`;
}

export function prefixArabicPageRoutes<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => prefixArabicPageRoutes(item)) as T;
  }

  if (!value || typeof value !== "object") {
    return value;
  }

  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).map(([key, item]) => [
      key,
      typeof item === "string" && ARABIC_ROUTE_KEYS.has(key)
        ? prefixArabicPath(item)
        : prefixArabicPageRoutes(item),
    ]),
  ) as T;
}
