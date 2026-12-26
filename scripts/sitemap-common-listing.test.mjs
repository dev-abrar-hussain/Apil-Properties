import assert from "node:assert/strict";
import test from "node:test";
import {
  COMMON_LISTING_HUBS,
  createCommonListingSitemapClient,
} from "./sitemap-common-listing.mjs";

function jsonResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    async json() {
      return { data };
    },
  };
}

test("uses only documented English common-listing filters", async () => {
  const urls = [];
  const client = createCommonListingSitemapClient({
    apiBaseUrl: "https://example.test/api/",
    locale: "en",
    async fetchImpl(url) {
      urls.push(url);
      return jsonResponse([{ id: 1 }]);
    },
  });

  assert.equal(
    await client.hasPage({
      countrySlug: " UAE ",
      citySlug: "Dubai",
      communitySlug: "Dubai-Marina",
      transactionType: "sale",
      categorySlug: "Apartment",
      bedroomSlug: "1-Bedroom",
    }),
    true,
  );

  const parsed = new URL(urls[0]);
  assert.equal(parsed.pathname, "/api/common-listing");
  assert.equal(parsed.searchParams.has("locale"), false);
  assert.equal(parsed.searchParams.get("filter[country_slug]"), "uae");
  assert.equal(parsed.searchParams.get("filter[city_slug]"), "dubai");
  assert.equal(
    parsed.searchParams.get("filter[community_area_slug]"),
    "dubai-marina",
  );
  assert.equal(parsed.searchParams.get("filter[property_type_slug]"), "sale");
  assert.equal(parsed.searchParams.get("filter[category_slug]"), "apartment");
  assert.equal(parsed.searchParams.get("filter[bedroom_slug]"), "1-bedroom");
});

test("adds locale only for Arabic common-listing requests", async () => {
  let requestedUrl;
  const client = createCommonListingSitemapClient({
    apiBaseUrl: "https://example.test/api",
    locale: "ar",
    async fetchImpl(url) {
      requestedUrl = new URL(url);
      return jsonResponse([{ id: 1 }]);
    },
  });

  await client.hasPage({ countrySlug: "uae" });

  assert.equal(requestedUrl.searchParams.get("locale"), "ar");
});

test("maps offplan to the documented status id", async () => {
  let requestedUrl;
  const client = createCommonListingSitemapClient({
    apiBaseUrl: "https://example.test/api",
    async fetchImpl(url) {
      requestedUrl = new URL(url);
      return jsonResponse([{ id: 1 }]);
    },
  });

  await client.hasPage({ transactionType: "offplan" });

  assert.equal(requestedUrl.searchParams.get("filter[status_id]"), "3");
  assert.equal(
    requestedUrl.searchParams.has("filter[property_type_slug]"),
    false,
  );
});

test("normalizes, deduplicates, and sorts facet lists", async () => {
  const client = createCommonListingSitemapClient({
    apiBaseUrl: "https://example.test/api",
    async fetchImpl() {
      return jsonResponse([
        { id: 2, name: "Villa", slug: "Villa" },
        { id: 1, name: " Apartment ", slug: " apartment " },
        { id: 9, name: "Duplicate", slug: "villa" },
        { id: 3, name: "Missing slug" },
      ]);
    },
  });

  assert.deepEqual(await client.listCategories({ citySlug: "dubai" }), [
    { id: 1, name: "Apartment", slug: "apartment" },
    { id: 2, name: "Villa", slug: "villa" },
  ]);
});

test("requests the documented developer list flag", async () => {
  let requestedUrl;
  const client = createCommonListingSitemapClient({
    apiBaseUrl: "https://example.test/api",
    async fetchImpl(url) {
      requestedUrl = new URL(url);
      return jsonResponse([
        { id: 1, name: "Nakheel Properties", slug: "nakheel-properties" },
      ]);
    },
  });

  assert.deepEqual(await client.listDevelopers({ countrySlug: "uae" }), [
    { id: 1, name: "Nakheel Properties", slug: "nakheel-properties" },
  ]);
  assert.equal(requestedUrl.searchParams.get("developer_list"), "true");
  assert.equal(requestedUrl.searchParams.get("filter[country_slug]"), "uae");
});

test("caches identical requests during one generation run", async () => {
  let calls = 0;
  const client = createCommonListingSitemapClient({
    apiBaseUrl: "https://example.test/api",
    async fetchImpl() {
      calls += 1;
      return jsonResponse([{ id: 1 }]);
    },
  });
  const context = { countrySlug: "uae", citySlug: "dubai" };

  await Promise.all([client.hasPage(context), client.hasPage(context)]);

  assert.equal(calls, 1);
  assert.equal(client.requestCount, 1);
  assert.equal(client.cacheSize, 1);
});

test("applies one global request concurrency limit", async () => {
  let active = 0;
  let maxActive = 0;
  const client = createCommonListingSitemapClient({
    apiBaseUrl: "https://example.test/api",
    maxConcurrency: 2,
    async fetchImpl() {
      active += 1;
      maxActive = Math.max(maxActive, active);
      await new Promise((resolve) => setTimeout(resolve, 5));
      active -= 1;
      return jsonResponse([{ id: 1 }]);
    },
  });

  await Promise.all(
    ["dubai", "sharjah", "athens", "abu-dhabi"].map((citySlug) =>
      client.hasPage({ countrySlug: "uae", citySlug }),
    ),
  );

  assert.equal(maxActive, 2);
});

test("accepts only the approved hub values", async () => {
  const client = createCommonListingSitemapClient({
    apiBaseUrl: "https://example.test/api",
    async fetchImpl() {
      return jsonResponse([]);
    },
  });

  assert.deepEqual(COMMON_LISTING_HUBS, [
    "communities",
    "community-offplan",
    "developers",
    "services",
    "videos",
    "questions",
  ]);
  await assert.rejects(
    () => client.hasHub({ countrySlug: "uae" }, "unsupported"),
    /Unsupported common-listing hub/,
  );
});
