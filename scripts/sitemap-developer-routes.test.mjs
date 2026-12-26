import assert from "node:assert/strict";
import test from "node:test";
import {
  buildAllCountryDeveloperRouteGroups,
  buildCountryDeveloperRouteGroup,
} from "./sitemap-developer-routes.mjs";

function createClient({ published = () => true, hasHub = () => true } = {}) {
  return {
    async listCountries() {
      return [{ slug: "uae" }, { slug: "greece" }];
    },
    async listDevelopers({ countrySlug }) {
      return countrySlug === "uae"
        ? [{ slug: "nakheel-properties" }, { slug: "inactive-developer" }]
        : [{ slug: "oikos" }];
    },
    async hasHub(context, hub) {
      return hub === "developers" && hasHub(context);
    },
    async hasPage(context) {
      return published(context);
    },
  };
}

test("builds a country developer hub and exact published detail routes", async () => {
  const group = await buildCountryDeveloperRouteGroup({
    client: createClient({
      published: ({ developerSlug }) => developerSlug !== "inactive-developer",
    }),
    countrySlug: "uae",
  });

  assert.deepEqual(group, {
    countrySlug: "uae",
    routes: ["/uae/developers", "/uae/developers/nakheel-properties"],
  });
});

test("keeps published detail pages even when the country hub is unpublished", async () => {
  const group = await buildCountryDeveloperRouteGroup({
    client: createClient({ hasHub: () => false }),
    countrySlug: "greece",
  });

  assert.deepEqual(group.routes, ["/greece/developers/oikos"]);
});

test("drops countries without a published developer hub or detail page", async () => {
  const groups = await buildAllCountryDeveloperRouteGroups({
    client: createClient({
      hasHub: ({ countrySlug }) => countrySlug === "uae",
      published: ({ countrySlug }) => countrySlug === "uae",
    }),
  });

  assert.deepEqual(
    groups.map((group) => group.countrySlug),
    ["uae"],
  );
});

test("drops stale developer records whose detail endpoint is unavailable", async () => {
  const group = await buildCountryDeveloperRouteGroup({
    client: createClient(),
    countrySlug: "greece",
    async hasDeveloperDetail() {
      return false;
    },
  });

  assert.deepEqual(group.routes, ["/greece/developers"]);
});
