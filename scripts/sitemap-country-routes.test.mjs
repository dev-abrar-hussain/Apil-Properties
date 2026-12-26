import assert from "node:assert/strict";
import test from "node:test";
import {
  buildAllCountryRouteGroups,
  buildCountryRouteGroup,
  buildLocalizedCountryRouteSequence,
} from "./sitemap-country-routes.mjs";

function createClient({ published = () => true } = {}) {
  return {
    async listCountries() {
      return [{ slug: "uae" }, { slug: "greece" }];
    },
    async listDevelopers() {
      return [{ slug: "apil-developer" }];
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
    async hasHub(_context, hub) {
      return ["developers", "services", "questions", "videos"].includes(hub);
    },
  };
}

test("builds one complete country group from published country routes", async () => {
  const group = await buildCountryRouteGroup({
    client: createClient(),
    countrySlug: "UAE",
    blogs: [
      { main_title_slug: "market-guide", country: { slug: "uae" } },
      { main_title_slug: "greece-guide", country: { slug: "greece" } },
    ],
    async listCountryServices() {
      return [{ slug: "property-management", country: { slug: "uae" } }];
    },
    async listCountryQuestions() {
      return [
        {
          slug: "can-i-buy",
          country: { slug: "uae" },
          question_category: { slug: "buying" },
        },
      ];
    },
    async listCountryVideos() {
      return [
        {
          slug: "uae-update",
          country: { slug: "uae" },
          video_category: { slug: "updates" },
        },
      ];
    },
    async hasCountryContact() {
      return true;
    },
  });

  const expectedRoutes = [
    "/uae",
    "/uae/contact",
    "/uae/sale",
    "/uae/sale/apartment",
    "/uae/resale",
    "/uae/offplan",
    "/uae/services",
    "/uae/services/property-management",
    "/uae/developers",
    "/uae/developers/apil-developer",
    "/uae/blog",
    "/uae/blog/market-guide",
    "/uae/questions",
    "/uae/questions/buying",
    "/uae/questions/buying/can-i-buy",
    "/uae/videos",
    "/uae/videos/updates",
    "/uae/videos/updates/uae-update",
  ];

  expectedRoutes.forEach((route) =>
    assert.ok(group.routes.includes(route), route),
  );
  assert.equal(group.routes.includes("/uae/sale/apartment/1-bedroom"), false);
  assert.deepEqual(group.blogSlugs, ["market-guide"]);
});

test("excludes city-scoped content and unavailable country pages", async () => {
  const group = await buildCountryRouteGroup({
    client: createClient(),
    countrySlug: "uae",
    async listCountryServices() {
      return [{ slug: "dubai-service", city: { slug: "dubai" } }];
    },
    async listCountryQuestions() {
      return [
        {
          slug: "dubai-question",
          city: { slug: "dubai" },
          question_category: { slug: "buying" },
        },
      ];
    },
    async listCountryVideos() {
      return [
        {
          slug: "draft-video",
          publish: false,
          video_category: { slug: "updates" },
        },
      ];
    },
    async hasCountryServiceDetail() {
      return false;
    },
    async hasCountryDeveloperDetail() {
      return false;
    },
  });

  assert.equal(
    group.routes.some((route) => route.includes("dubai-service")),
    false,
  );
  assert.equal(
    group.routes.some((route) => route.includes("dubai-question")),
    false,
  );
  assert.equal(
    group.routes.some((route) => route.includes("draft-video")),
    false,
  );
  assert.equal(group.routes.includes("/uae/developers/apil-developer"), false);
  assert.equal(group.routes.includes("/uae/contact"), false);
});

test("builds only exact published country groups", async () => {
  const groups = await buildAllCountryRouteGroups({
    client: createClient({
      published: ({ countrySlug, developerSlug, transactionType }) =>
        countrySlug === "uae" || Boolean(developerSlug || transactionType),
    }),
  });

  assert.deepEqual(
    groups.map((group) => group.countrySlug),
    ["uae"],
  );
});

test("orders English and Arabic country routes by complete route family", () => {
  const routes = buildLocalizedCountryRouteSequence({
    englishGroup: {
      countrySlug: "uae",
      routes: [
        "/uae/videos/update/video-one",
        "/uae/offplan/villa",
        "/uae",
        "/uae/resale/apartment",
        "/uae/sale/villa",
        "/uae/sale",
      ],
    },
    arabicGroup: {
      countrySlug: "uae",
      routes: [
        "/uae/offplan/villa",
        "/uae",
        "/uae/resale/apartment",
        "/uae/sale/villa",
        "/uae/sale",
      ],
    },
  });

  assert.deepEqual(routes, [
    "/uae",
    "/ar/uae",
    "/uae/sale",
    "/uae/sale/villa",
    "/ar/uae/sale",
    "/ar/uae/sale/villa",
    "/uae/resale/apartment",
    "/ar/uae/resale/apartment",
    "/uae/offplan/villa",
    "/ar/uae/offplan/villa",
    "/uae/videos/update/video-one",
  ]);
});
