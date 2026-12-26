import { buildTransactionRoutes } from "./sitemap-city-routes.mjs";
import { buildCountryDeveloperRouteGroup } from "./sitemap-developer-routes.mjs";

export const COUNTRY_ROUTE_SECTION_ORDER = Object.freeze([
  "",
  "sale",
  "resale",
  "offplan",
  "services",
  "developers",
  "blog",
  "questions",
  "videos",
  "contact",
]);

function cleanSlug(value) {
  return typeof value === "string" && value.trim()
    ? value.trim().toLowerCase()
    : undefined;
}

function joinRoute(...segments) {
  return `/${segments
    .flatMap((segment) => String(segment || "").split("/"))
    .filter(Boolean)
    .join("/")}`;
}

function getCountryRouteSection(route, countrySlug) {
  const countryRoute = joinRoute(countrySlug);
  if (route === countryRoute) return "";
  if (!route.startsWith(`${countryRoute}/`)) return undefined;

  return route.slice(countryRoute.length + 1).split("/")[0];
}

function uniqueSortedRoutes(routes) {
  return [...new Set(routes)].sort((left, right) => {
    const depthDifference = left.split("/").length - right.split("/").length;
    return depthDifference || left.localeCompare(right);
  });
}

function getRoutesBySection(routes, countrySlug, section) {
  return uniqueSortedRoutes(
    routes.filter(
      (route) => getCountryRouteSection(route, countrySlug) === section,
    ),
  );
}

export function buildLocalizedCountryRouteSequence({
  englishGroup,
  arabicGroup,
  shouldIncludeArabicRoute = () => true,
}) {
  const countrySlug = englishGroup?.countrySlug || arabicGroup?.countrySlug;
  if (!countrySlug) return [];

  const englishRoutes = englishGroup?.routes || [];
  const arabicRoutes = arabicGroup?.routes || [];
  const routes = [];

  COUNTRY_ROUTE_SECTION_ORDER.forEach((section) => {
    routes.push(...getRoutesBySection(englishRoutes, countrySlug, section));
    routes.push(
      ...getRoutesBySection(arabicRoutes, countrySlug, section)
        .filter(shouldIncludeArabicRoute)
        .map((route) => `/ar${route}`),
    );
  });

  const knownSections = new Set(COUNTRY_ROUTE_SECTION_ORDER);
  routes.push(
    ...uniqueSortedRoutes(
      englishRoutes.filter(
        (route) =>
          !knownSections.has(getCountryRouteSection(route, countrySlug)),
      ),
    ),
    ...uniqueSortedRoutes(
      arabicRoutes.filter(
        (route) =>
          !knownSections.has(getCountryRouteSection(route, countrySlug)) &&
          shouldIncludeArabicRoute(route),
      ),
    ).map((route) => `/ar${route}`),
  );

  return [...new Set(routes)];
}

function getQuestionCategorySlug(question) {
  return cleanSlug(
    question?.questionCategory?.slug ||
      question?.question_category?.slug ||
      question?.category?.slug,
  );
}

function getVideoCategorySlug(video) {
  return cleanSlug(video?.video_category?.slug || video?.category?.slug);
}

function belongsToCountryScope(item, countrySlug) {
  const itemCountrySlug = cleanSlug(item?.country?.slug);
  const itemCitySlug = cleanSlug(item?.city?.slug);

  return (!itemCountrySlug || itemCountrySlug === countrySlug) && !itemCitySlug;
}

function buildDetailRoutes({ items, countrySlug, section, getCategorySlug }) {
  const routes = [];

  items.forEach((item) => {
    if (!belongsToCountryScope(item, countrySlug)) return;

    const itemSlug = cleanSlug(item?.slug);
    const categorySlug = getCategorySlug(item);
    if (!itemSlug || !categorySlug) return;

    routes.push(
      joinRoute(countrySlug, section, categorySlug),
      joinRoute(countrySlug, section, categorySlug, itemSlug),
    );
  });

  return routes;
}

function buildBlogRoutes(blogs, countrySlug) {
  const slugs = blogs.reduce((items, blog) => {
    const blogCountrySlug = cleanSlug(
      blog?.country?.slug || blog?.country_slug || "uae",
    );
    const blogSlug = cleanSlug(blog?.main_title_slug);

    if (blogCountrySlug === countrySlug && blogSlug) items.push(blogSlug);
    return items;
  }, []);

  return {
    slugs: [...new Set(slugs)].sort(),
    routes: slugs.length
      ? [
          joinRoute(countrySlug, "blog"),
          ...slugs.map((slug) => joinRoute(countrySlug, "blog", slug)),
        ]
      : [],
  };
}

export async function buildCountryRouteGroup({
  client,
  countrySlug,
  blogs = [],
  listCountryServices = async () => [],
  listCountryQuestions = async () => [],
  listCountryVideos = async () => [],
  hasCountryContact = async () => false,
  hasCountryServiceDetail = async () => true,
  hasCountryDeveloperDetail,
}) {
  const normalizedCountrySlug = cleanSlug(countrySlug);
  if (!normalizedCountrySlug) return null;

  const context = { countrySlug: normalizedCountrySlug };
  if (!(await client.hasPage(context))) return null;

  const countryRoute = joinRoute(normalizedCountrySlug);
  const [
    transactionRoutes,
    developerGroup,
    hasServicesHub,
    hasQuestionsHub,
    hasVideosHub,
    services,
    questions,
    videos,
    contactAvailable,
  ] = await Promise.all([
    buildTransactionRoutes({
      client,
      context,
      parentRoute: countryRoute,
      includeBedrooms: false,
    }),
    buildCountryDeveloperRouteGroup({
      client,
      countrySlug: normalizedCountrySlug,
      hasDeveloperDetail: hasCountryDeveloperDetail,
    }),
    client.hasHub(context, "services"),
    client.hasHub(context, "questions"),
    client.hasHub(context, "videos"),
    listCountryServices(context),
    listCountryQuestions(context),
    listCountryVideos(context),
    hasCountryContact(context),
  ]);
  const blogGroup = buildBlogRoutes(blogs, normalizedCountrySlug);
  const routes = [countryRoute, ...transactionRoutes];

  if (contactAvailable) routes.push(joinRoute(countryRoute, "contact"));

  const countryServices = services.filter((service) =>
    belongsToCountryScope(service, normalizedCountrySlug),
  );
  if (hasServicesHub) routes.push(joinRoute(countryRoute, "services"));
  const serviceDetailRoutes = await Promise.all(
    countryServices.map(async (service) => {
      const serviceSlug = cleanSlug(service?.slug);
      if (!serviceSlug) return null;

      return (await hasCountryServiceDetail({
        countrySlug: normalizedCountrySlug,
        serviceSlug,
      }))
        ? joinRoute(countryRoute, "services", serviceSlug)
        : null;
    }),
  );
  routes.push(...serviceDetailRoutes.filter(Boolean));

  if (hasQuestionsHub && questions.length) {
    routes.push(joinRoute(countryRoute, "questions"));
  }
  routes.push(
    ...buildDetailRoutes({
      items: questions,
      countrySlug: normalizedCountrySlug,
      section: "questions",
      getCategorySlug: getQuestionCategorySlug,
    }),
  );

  if (hasVideosHub && videos.length) {
    routes.push(joinRoute(countryRoute, "videos"));
  }
  routes.push(
    ...buildDetailRoutes({
      items: videos.filter((video) => video?.publish !== false),
      countrySlug: normalizedCountrySlug,
      section: "videos",
      getCategorySlug: getVideoCategorySlug,
    }),
  );

  routes.push(...(developerGroup?.routes || []), ...blogGroup.routes);

  return {
    countrySlug: normalizedCountrySlug,
    blogSlugs: blogGroup.slugs,
    routes: [...new Set(routes)].sort(),
  };
}

export async function buildAllCountryRouteGroups({
  client,
  blogs = [],
  listCountryServices,
  listCountryQuestions,
  listCountryVideos,
  hasCountryContact,
  hasCountryServiceDetail,
  hasCountryDeveloperDetail,
}) {
  const countries = await client.listCountries();
  const groups = await Promise.all(
    countries.map((country) =>
      buildCountryRouteGroup({
        client,
        countrySlug: country.slug,
        blogs,
        listCountryServices,
        listCountryQuestions,
        listCountryVideos,
        hasCountryContact,
        hasCountryServiceDetail,
        hasCountryDeveloperDetail,
      }),
    ),
  );

  return groups
    .filter(Boolean)
    .sort((left, right) => left.countrySlug.localeCompare(right.countrySlug));
}
