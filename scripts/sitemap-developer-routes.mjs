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

export async function buildCountryDeveloperRouteGroup({
  client,
  countrySlug,
  hasDeveloperDetail = (context) => client.hasPage(context),
}) {
  const context = { countrySlug };
  const [hasDevelopersHub, developers] = await Promise.all([
    client.hasHub(context, "developers"),
    client.listDevelopers(context),
  ]);
  const developersRoute = joinRoute(countrySlug, "developers");
  const detailRoutes = await mapLimit(developers, 8, async (developer) => {
    const developerContext = {
      ...context,
      developerSlug: developer.slug,
    };

    return (await client.hasPage(developerContext)) &&
      (await hasDeveloperDetail(developerContext))
      ? joinRoute(developersRoute, developer.slug)
      : null;
  });
  const routes = detailRoutes.filter(Boolean);

  if (hasDevelopersHub) routes.push(developersRoute);
  if (!routes.length) return null;

  return {
    countrySlug,
    routes: [...new Set(routes)].sort(),
  };
}

export async function buildAllCountryDeveloperRouteGroups({
  client,
  hasDeveloperDetail,
}) {
  const countries = await client.listCountries();
  const groups = await mapLimit(countries, 3, (country) =>
    buildCountryDeveloperRouteGroup({
      client,
      countrySlug: country.slug,
      hasDeveloperDetail,
    }),
  );

  return groups
    .filter(Boolean)
    .sort((left, right) => left.countrySlug.localeCompare(right.countrySlug));
}
