const TRANSACTION_ORDER = ["sale", "resale", "offplan"];

function cleanSlug(value) {
  return typeof value === "string" && value.trim()
    ? value.trim().toLowerCase()
    : undefined;
}

async function mapLimit(items, limit, mapper) {
  if (!items.length) return [];

  const results = new Array(items.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;
      results[index] = await mapper(items[index], index);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => worker()),
  );

  return results;
}

function joinRoute(...segments) {
  return `/${segments
    .flatMap((segment) => String(segment || "").split("/"))
    .filter(Boolean)
    .join("/")}`;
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

function belongsToCityScope(item, countrySlug, citySlug) {
  const itemCountrySlug = cleanSlug(item?.country?.slug);
  const itemCitySlug = cleanSlug(item?.city?.slug);

  return (
    (!itemCountrySlug || itemCountrySlug === countrySlug) &&
    itemCitySlug === citySlug
  );
}

function buildCityContentRoutes({
  items,
  countrySlug,
  citySlug,
  section,
  getCategorySlug,
}) {
  const routes = [];

  items.forEach((item) => {
    if (!belongsToCityScope(item, countrySlug, citySlug)) return;

    const itemSlug = cleanSlug(item?.slug);
    const categorySlug = getCategorySlug(item);
    if (!itemSlug || !categorySlug) return;

    routes.push(
      joinRoute(countrySlug, citySlug, section, categorySlug),
      joinRoute(countrySlug, citySlug, section, categorySlug, itemSlug),
    );
  });

  return routes;
}

export function buildLocalizedCityRouteSequence({ englishGroup, arabicGroup }) {
  const countrySlug = englishGroup?.countrySlug || arabicGroup?.countrySlug;
  const citySlug = englishGroup?.citySlug || arabicGroup?.citySlug;

  if (!countrySlug || !citySlug) return [];

  if (
    englishGroup &&
    arabicGroup &&
    (englishGroup.countrySlug !== arabicGroup.countrySlug ||
      englishGroup.citySlug !== arabicGroup.citySlug)
  ) {
    throw new Error("Cannot merge mismatched English and Arabic city groups");
  }

  return [
    ...new Set([
      ...(englishGroup?.routes || []),
      ...(arabicGroup?.routes || []).map((route) => joinRoute("ar", route)),
    ]),
  ];
}

async function listTransactions(client, context) {
  const [propertyTypes, statuses] = await Promise.all([
    client.listPropertyTypes(context),
    client.listStatuses(context),
  ]);
  const candidates = new Set();

  propertyTypes.forEach((item) => {
    if (item.slug === "sale" || item.slug === "resale") {
      candidates.add(item.slug);
    }
  });
  statuses.forEach((item) => {
    if (item.slug === "offplan") {
      candidates.add(item.slug);
    }
  });

  return TRANSACTION_ORDER.filter((slug) => candidates.has(slug));
}

async function buildBedroomRoutes({
  client,
  context,
  baseRoute,
  categorySlug,
  includeBedrooms,
}) {
  if (!includeBedrooms || context.transactionType !== "sale") return [];

  const bedroomContext = { ...context, categorySlug };
  const bedrooms = await client.listBedrooms(bedroomContext);

  return bedrooms.map((bedroom) =>
    joinRoute(baseRoute, categorySlug, bedroom.slug),
  );
}

export async function buildTransactionRoutes({
  client,
  context,
  parentRoute,
  includeBedrooms = true,
}) {
  const transactions = await listTransactions(client, context);
  const routeGroups = await mapLimit(
    transactions,
    3,
    async (transactionType) => {
      const transactionContext = { ...context, transactionType };
      const baseRoute = joinRoute(parentRoute, transactionType);
      const categories = await client.listCategories(transactionContext);
      const categoryGroups = await mapLimit(categories, 8, async (category) => {
        return [
          joinRoute(baseRoute, category.slug),
          ...(await buildBedroomRoutes({
            client,
            context: transactionContext,
            baseRoute,
            categorySlug: category.slug,
            includeBedrooms,
          })),
        ];
      });

      return [baseRoute, ...categoryGroups.flat()];
    },
  );

  return routeGroups.flat();
}

async function buildCommunityRoutes({
  client,
  countrySlug,
  citySlug,
  communitiesRoute,
  community,
}) {
  const context = {
    countrySlug,
    citySlug,
    communitySlug: community.slug,
  };
  const communityRoute = joinRoute(communitiesRoute, community.slug);

  return [
    communityRoute,
    ...(await buildTransactionRoutes({
      client,
      context,
      parentRoute: communityRoute,
    })),
  ];
}

async function buildCityServiceRoutes({
  client,
  context,
  cityRoute,
  listCityServices,
}) {
  if (!(await client.hasHub(context, "services"))) return [];

  const servicesRoute = joinRoute(cityRoute, "services");
  const services = await listCityServices(context);
  const detailRoutes = services
    .filter((service) => service?.slug)
    .map((service) => joinRoute(servicesRoute, service.slug));

  return [servicesRoute, ...detailRoutes];
}

export async function buildCityRouteGroup({
  client,
  countrySlug,
  citySlug,
  listCityServices = async () => [],
  listCityQuestions = async () => [],
  listCityVideos = async () => [],
}) {
  const context = { countrySlug, citySlug };

  if (!(await client.hasPage(context))) return null;

  const cityRoute = joinRoute(countrySlug, citySlug);
  const communitiesRoute = joinRoute(cityRoute, "communities");
  const [
    transactionRoutes,
    communities,
    hasCommunitiesHub,
    hasOffplanCommunitiesHub,
    hasVideosHub,
    hasQuestionsHub,
    serviceRoutes,
    questions,
    videos,
  ] = await Promise.all([
    buildTransactionRoutes({ client, context, parentRoute: cityRoute }),
    client.listCommunities(context),
    client.hasHub(context, "communities"),
    client.hasHub(context, "community-offplan"),
    client.hasHub(context, "videos"),
    client.hasHub(context, "questions"),
    buildCityServiceRoutes({
      client,
      context,
      cityRoute,
      listCityServices,
    }),
    listCityQuestions(context),
    listCityVideos(context),
  ]);
  const communityGroups = await mapLimit(communities, 8, (community) =>
    buildCommunityRoutes({
      client,
      countrySlug,
      citySlug,
      communitiesRoute,
      community,
    }),
  );
  const routes = [cityRoute, ...transactionRoutes];

  if (hasCommunitiesHub) routes.push(communitiesRoute);
  if (hasOffplanCommunitiesHub) {
    routes.push(joinRoute(cityRoute, "offplan", "communities"));
  }
  if (hasVideosHub) routes.push(joinRoute(cityRoute, "videos"));
  if (hasQuestionsHub) routes.push(joinRoute(cityRoute, "questions"));

  routes.push(
    ...buildCityContentRoutes({
      items: questions,
      countrySlug,
      citySlug,
      section: "questions",
      getCategorySlug: getQuestionCategorySlug,
    }),
    ...buildCityContentRoutes({
      items: videos.filter((video) => video?.publish !== false),
      countrySlug,
      citySlug,
      section: "videos",
      getCategorySlug: getVideoCategorySlug,
    }),
  );

  routes.push(...serviceRoutes, ...communityGroups.flat());

  return {
    countrySlug,
    citySlug,
    routes: [...new Set(routes)].sort(),
  };
}

export async function buildAllCityRouteGroups({
  client,
  listCityServices = async () => [],
  listCityQuestions = async () => [],
  listCityVideos = async () => [],
}) {
  const countries = await client.listCountries();
  const countryGroups = await mapLimit(countries, 3, async (country) => {
    const cities = await client.listCities({ countrySlug: country.slug });

    return mapLimit(cities, 4, (city) =>
      buildCityRouteGroup({
        client,
        countrySlug: country.slug,
        citySlug: city.slug,
        listCityServices,
        listCityQuestions,
        listCityVideos,
      }),
    );
  });

  return countryGroups
    .flat()
    .filter(Boolean)
    .sort((left, right) =>
      `${left.countrySlug}/${left.citySlug}`.localeCompare(
        `${right.countrySlug}/${right.citySlug}`,
      ),
    );
}
