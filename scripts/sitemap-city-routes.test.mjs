import assert from "node:assert/strict";
import test from "node:test";
import {
  buildAllCityRouteGroups,
  buildCityRouteGroup,
  buildLocalizedCityRouteSequence,
} from "./sitemap-city-routes.mjs";

function createClient({ published = () => true } = {}) {
  return {
    async listCountries() {
      return [{ slug: "uae" }, { slug: "greece" }];
    },
    async listCities({ countrySlug }) {
      return countrySlug === "uae"
        ? [{ slug: "dubai" }, { slug: "fujairah" }]
        : [{ slug: "athens" }];
    },
    async listCommunities({ citySlug }) {
      return citySlug === "dubai" ? [{ slug: "dubai-marina" }] : [];
    },
    async listPropertyTypes() {
      return [{ slug: "sale" }, { slug: "resale" }];
    },
    async listStatuses() {
      return [{ slug: "offplan" }];
    },
    async listCategories({ transactionType }) {
      return transactionType === "sale" ? [{ slug: "apartment" }] : [];
    },
    async listBedrooms({ transactionType }) {
      return transactionType === "sale" ? [{ slug: "1-bedroom" }] : [];
    },
    async hasPage(context) {
      return published(context);
    },
    async hasHub({ citySlug }, hub) {
      return citySlug === "dubai" && hub !== "community-offplan";
    },
  };
}

test("builds only published English city and inner routes", async () => {
  const client = createClient();
  const group = await buildCityRouteGroup({
    client,
    countrySlug: "uae",
    citySlug: "dubai",
    async listCityServices() {
      return [{ slug: "property-management" }];
    },
    async listCityQuestions() {
      return [
        {
          slug: "can-i-buy-in-dubai",
          country: { slug: "uae" },
          city: { slug: "dubai" },
          question_category: { slug: "buying" },
        },
      ];
    },
    async listCityVideos() {
      return [
        {
          slug: "dubai-market-update",
          country: { slug: "uae" },
          city: { slug: "dubai" },
          video_category: { slug: "updates" },
        },
      ];
    },
  });

  assert.ok(group.routes.includes("/uae/dubai"));
  assert.ok(group.routes.includes("/uae/dubai/sale"));
  assert.ok(group.routes.includes("/uae/dubai/sale/apartment"));
  assert.ok(group.routes.includes("/uae/dubai/sale/apartment/1-bedroom"));
  assert.ok(group.routes.includes("/uae/dubai/communities"));
  assert.ok(group.routes.includes("/uae/dubai/communities/dubai-marina"));
  assert.ok(
    group.routes.includes(
      "/uae/dubai/communities/dubai-marina/sale/apartment/1-bedroom",
    ),
  );
  assert.ok(group.routes.includes("/uae/dubai/services/property-management"));
  assert.ok(group.routes.includes("/uae/dubai/videos"));
  assert.ok(group.routes.includes("/uae/dubai/videos/updates"));
  assert.ok(
    group.routes.includes("/uae/dubai/videos/updates/dubai-market-update"),
  );
  assert.ok(group.routes.includes("/uae/dubai/questions"));
  assert.ok(group.routes.includes("/uae/dubai/questions/buying"));
  assert.ok(
    group.routes.includes("/uae/dubai/questions/buying/can-i-buy-in-dubai"),
  );
  assert.equal(
    group.routes.some((route) => route.startsWith("/ar/")),
    false,
  );
});

test("excludes other-city content and unpublished city videos", async () => {
  const group = await buildCityRouteGroup({
    client: createClient(),
    countrySlug: "uae",
    citySlug: "dubai",
    async listCityQuestions() {
      return [
        {
          slug: "abu-dhabi-question",
          country: { slug: "uae" },
          city: { slug: "abu-dhabi" },
          question_category: { slug: "buying" },
        },
      ];
    },
    async listCityVideos() {
      return [
        {
          slug: "draft-video",
          publish: false,
          country: { slug: "uae" },
          city: { slug: "dubai" },
          video_category: { slug: "updates" },
        },
      ];
    },
  });

  assert.equal(
    group.routes.some((route) => route.includes("abu-dhabi-question")),
    false,
  );
  assert.equal(
    group.routes.some((route) => route.includes("draft-video")),
    false,
  );
});

test("does not create bedroom routes for resale or offplan", async () => {
  const group = await buildCityRouteGroup({
    client: createClient(),
    countrySlug: "uae",
    citySlug: "dubai",
  });

  assert.equal(
    group.routes.some((route) =>
      /\/(?:resale|offplan)\/[^/]+\/1-bedroom$/.test(route),
    ),
    false,
  );
});

test("drops candidate cities without an exact published city record", async () => {
  const client = createClient({
    published(context) {
      return context.citySlug !== "fujairah";
    },
  });
  const groups = await buildAllCityRouteGroups({ client });

  assert.deepEqual(
    groups.map((group) => `${group.countrySlug}/${group.citySlug}`),
    ["greece/athens", "uae/dubai"],
  );
});

test("merges only validated English and Arabic routes for one city sitemap", () => {
  const routes = buildLocalizedCityRouteSequence({
    englishGroup: {
      countrySlug: "uae",
      citySlug: "dubai",
      routes: ["/uae/dubai", "/uae/dubai/sale", "/uae/dubai/videos"],
    },
    arabicGroup: {
      countrySlug: "uae",
      citySlug: "dubai",
      routes: ["/uae/dubai", "/uae/dubai/sale"],
    },
  });

  assert.deepEqual(routes, [
    "/uae/dubai",
    "/uae/dubai/sale",
    "/uae/dubai/videos",
    "/ar/uae/dubai",
    "/ar/uae/dubai/sale",
  ]);
  assert.equal(routes.includes("/ar/uae/dubai/videos"), false);
});

test("supports Arabic-only published city groups", () => {
  assert.deepEqual(
    buildLocalizedCityRouteSequence({
      arabicGroup: {
        countrySlug: "uae",
        citySlug: "al-ain",
        routes: ["/uae/al-ain"],
      },
    }),
    ["/ar/uae/al-ain"],
  );
});

test("rejects mismatched localized city groups", () => {
  assert.throws(
    () =>
      buildLocalizedCityRouteSequence({
        englishGroup: {
          countrySlug: "uae",
          citySlug: "dubai",
          routes: ["/uae/dubai"],
        },
        arabicGroup: {
          countrySlug: "uae",
          citySlug: "sharjah",
          routes: ["/uae/sharjah"],
        },
      }),
    /mismatched English and Arabic city groups/,
  );
});
