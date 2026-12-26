#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import {
  buildAllCityRouteGroups,
  buildLocalizedCityRouteSequence,
} from "./sitemap-city-routes.mjs";
import { createCommonListingSitemapClient } from "./sitemap-common-listing.mjs";
import {
  buildAllCountryRouteGroups,
  buildLocalizedCountryRouteSequence,
} from "./sitemap-country-routes.mjs";
import { canonicalUrl, createSitemapXmlWriter } from "./sitemap-xml-writer.mjs";

const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const SITEMAPS_DIR = path.join(PUBLIC_DIR, "sitemaps");
const DEFAULT_SITE_URL = "https://www.apilproperties.com";
const API_PAGE_SIZE = Number(process.env.SITEMAP_API_PAGE_SIZE || 500);
const SITEMAP_CHUNK_SIZE = Number(process.env.SITEMAP_CHUNK_SIZE || 10000);
const PROPERTY_CHUNK_SIZE = Number(
  process.env.SITEMAP_PROPERTY_CHUNK_SIZE || SITEMAP_CHUNK_SIZE,
);
const originalEnvKeys = new Set(Object.keys(process.env));

function log(message) {
  console.log(`[sitemap] ${message}`);
}

async function loadEnvFile(fileName) {
  const filePath = path.join(ROOT_DIR, fileName);
  const contents = await fs.readFile(filePath, "utf8").catch(() => null);

  if (!contents) return;

  contents.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) return;

    const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (!match) return;

    const [, key, rawValue] = match;
    if (originalEnvKeys.has(key)) return;

    let value = rawValue.trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    process.env[key] = value.replace(/\\n/g, "\n");
  });
}

await loadEnvFile(".env");
await loadEnvFile(".env.local");

async function loadGoneUrlSet() {
  const filePath = path.join(ROOT_DIR, "src/config/goneUrls.ts");
  const contents = await fs.readFile(filePath, "utf8").catch(() => "");
  const urls = [...contents.matchAll(/"([^"]+)"/g)].map((match) =>
    match[1].toLowerCase(),
  );

  return new Set(urls);
}

const goneUrlSet = await loadGoneUrlSet();
const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(
  /\/+$/,
  "",
);
const SITE_URL = (
  process.env.NEXT_PUBLIC_DOMAIN_BASE_URL || DEFAULT_SITE_URL
).replace(/\/+$/, "");
const AR_SITE_URL = (
  process.env.NEXT_PUBLIC_AR_BASE_URL || `${SITE_URL}/ar`
).replace(/\/+$/, "");

if (!API_BASE_URL) {
  throw new Error(
    "NEXT_PUBLIC_API_BASE_URL is required for static sitemap generation.",
  );
}

const commonListingClient = createCommonListingSitemapClient({
  apiBaseUrl: API_BASE_URL,
});
const arabicCommonListingClient = createCommonListingSitemapClient({
  apiBaseUrl: API_BASE_URL,
  locale: "ar",
});

function cleanSlug(value) {
  return typeof value === "string" && value.trim()
    ? value.trim().toLowerCase()
    : undefined;
}

function appendQuery(endpoint, params) {
  const [endpointPath, query = ""] = endpoint.split("?");
  const searchParams = new URLSearchParams(query);

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || String(value).trim() === "") {
      return;
    }

    searchParams.set(key, String(value));
  });

  const queryString = searchParams.toString();
  return queryString ? `${endpointPath}?${queryString}` : endpointPath;
}

function toSiteUrl(route) {
  return canonicalUrl(route, SITE_URL);
}

function toArabicUrl(route) {
  return canonicalUrl(route, AR_SITE_URL);
}

const MAX_RETRIES = 4;
const INITIAL_RETRY_DELAY_MS = 1500;
let apiCooldownUntil = 0;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function apiFetch(endpoint, options = {}) {
  const localizedEndpoint = appendQuery(endpoint, {
    locale: options.locale === "ar" ? "ar" : undefined,
  });
  const url = `${API_BASE_URL}/${localizedEndpoint.replace(/^\/+/, "")}`;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const cooldownRemaining = apiCooldownUntil - Date.now();
    if (cooldownRemaining > 0) await sleep(cooldownRemaining);

    const response = await fetch(url, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    });

    if (response.status === 404 && options.allowNotFound) return null;

    // Retry on 429 rate limit with exponential backoff
    if (response.status === 429 && attempt < MAX_RETRIES) {
      const retryAfterHeader = response.headers.get("retry-after");
      const retryAfterSeconds = retryAfterHeader
        ? Number(retryAfterHeader)
        : Number.NaN;
      const retryAfterMs = Number.isFinite(retryAfterSeconds)
        ? retryAfterSeconds * 1000
        : 0;
      const delay = Math.max(
        retryAfterMs,
        INITIAL_RETRY_DELAY_MS * Math.pow(2, attempt),
      );
      apiCooldownUntil = Math.max(apiCooldownUntil, Date.now() + delay);
      continue;
    }

    if (!response.ok) {
      throw new Error(`API request failed (${response.status}) for ${endpoint}`);
    }

    return response.json();
  }
}

async function fetchListItems(endpoint, perPage = API_PAGE_SIZE, options = {}) {
  const items = [];
  let page = 1;
  let lastPage = 1;

  do {
    const response = await apiFetch(
      appendQuery(endpoint, { per_page: perPage, page }),
      options,
    );
    if (!response) break;

    const data = Array.isArray(response?.data) ? response.data : [];
    if (!data.length) break;

    items.push(...data);
    lastPage = Number(response?.meta?.last_page || page);
    page += 1;
  } while (page <= lastPage);

  return items;
}

async function mapLimit(items, limit, mapper) {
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

async function buildPropertySitemapUrls() {
  const firstPage = await apiFetch(
    "properties?per_page=1&page=1&sitemap_data_format=true",
  );
  const total = Number(firstPage?.meta?.total || firstPage?.data?.length || 0);
  if (!total) return [];

  const pageCount = Math.ceil(total / API_PAGE_SIZE);
  const pages = await mapLimit(
    Array.from({ length: pageCount }, (_, index) => index + 1),
    4,
    async (page) => {
      const response = await apiFetch(
        appendQuery("properties?sitemap_data_format=true", {
          per_page: API_PAGE_SIZE,
          page,
        }),
      );

      return Array.isArray(response?.data) ? response.data : [];
    },
  );

  return pages.flat().reduce((urls, property) => {
    const slug = cleanSlug(property?.slug);
    if (!slug) return urls;

    urls.push(
      toSiteUrl(`/property-detail/${slug}`),
      toArabicUrl(`/ar/property-detail/${slug}`),
    );

    return urls;
  }, []);
}

async function checkProjectSubPage(slug, subpage) {
  const response = await apiFetch(`projects/${slug}/${subpage}`, {
    allowNotFound: true,
  });

  if (!response) return false;
  if (
    response.message &&
    String(response.message).toLowerCase().includes("not found")
  ) {
    return false;
  }

  return true;
}

async function buildProjectsSitemapUrls() {
  const projects = await fetchListItems("projects", 500);
  const urls = [];
  const batchSize = 15;

  for (let index = 0; index < projects.length; index += batchSize) {
    const batch = projects.slice(index, index + batchSize);

    await Promise.all(
      batch.map(async (project) => {
        const slug = cleanSlug(project?.slug);
        if (!slug) return;

        urls.push(
          toSiteUrl(`/projects/${slug}`),
          toArabicUrl(`/ar/projects/${slug}`),
        );

        const [hasMasterPlan, hasPaymentPlan] = await Promise.all([
          checkProjectSubPage(slug, "master-plan"),
          checkProjectSubPage(slug, "payment-plan"),
        ]);

        if (hasMasterPlan) {
          urls.push(
            toSiteUrl(`/projects/${slug}/master-plan`),
            toArabicUrl(`/ar/projects/${slug}/master-plan`),
          );
        }

        if (hasPaymentPlan) {
          urls.push(
            toSiteUrl(`/projects/${slug}/payment-plan`),
            toArabicUrl(`/ar/projects/${slug}/payment-plan`),
          );
        }
      }),
    );
  }

  return urls;
}

const PROBLEMATIC_AR_BLOG_SLUGS = new Set([
  "dubai-property-rules-if-you-leave-uae",
  "dubai-vs-abu-dhabi-property-returns",
  "can-foreigners-buy-property-in-abu-dhabi",
]);
const PROBLEMATIC_AR_DEVELOPER_SLUGS = new Set([
  "alta-real-estate-development",
  "sanzen-developments",
  "ora-developers",
  "oikos",
  "royal-residential-invesment",
]);

async function listCityServices({ countrySlug, citySlug }, locale) {
  const services = await fetchListItems(
    appendQuery("services", {
      "filter[country.slug]": countrySlug,
      "filter[city.slug]": citySlug,
    }),
    500,
    { allowNotFound: true, locale },
  );
  const bySlug = new Map();

  services.forEach((service) => {
    const slug = cleanSlug(service?.slug);
    if (slug && !bySlug.has(slug)) bySlug.set(slug, { slug });
  });

  return [...bySlug.values()].sort((left, right) =>
    left.slug.localeCompare(right.slug),
  );
}

async function listCityQuestions({ countrySlug, citySlug }, locale) {
  return fetchListItems(
    appendQuery("questions", {
      "filter[country_slug]": countrySlug,
      "filter[city_slug]": citySlug,
    }),
    500,
    { allowNotFound: true, locale },
  );
}

async function listCityVideos({ countrySlug, citySlug }, locale) {
  return fetchListItems(
    appendQuery("videos", {
      "filter[country.slug]": countrySlug,
      "filter[city.slug]": citySlug,
    }),
    500,
    { allowNotFound: true, locale },
  );
}

async function listCountryServices({ countrySlug }, locale) {
  const services = await fetchListItems(
    appendQuery("services", {
      "filter[country.slug]": countrySlug,
    }),
    500,
    { allowNotFound: true, locale },
  );

  return services.filter(
    (service) =>
      cleanSlug(service?.country?.slug) === countrySlug &&
      !cleanSlug(service?.city?.slug),
  );
}

async function listCountryQuestions({ countrySlug }, locale) {
  const questions = await fetchListItems(
    appendQuery("questions", {
      "filter[country_slug]": countrySlug,
    }),
    500,
    { allowNotFound: true, locale },
  );

  return questions.filter(
    (question) =>
      cleanSlug(question?.country?.slug) === countrySlug &&
      !cleanSlug(question?.city?.slug),
  );
}

async function listCountryVideos({ countrySlug }, locale) {
  const videos = await fetchListItems(
    appendQuery("videos", {
      "filter[country.slug]": countrySlug,
    }),
    500,
    { allowNotFound: true, locale },
  );

  return videos.filter(
    (video) =>
      cleanSlug(video?.country?.slug) === countrySlug &&
      !cleanSlug(video?.city?.slug),
  );
}

async function hasCountryContact({ countrySlug }, locale) {
  const response = await apiFetch(
    appendQuery("contact-us", {
      "filter[country_slug]": countrySlug,
    }),
    { allowNotFound: true, locale },
  );

  return Boolean(response?.data);
}

async function hasCountryServiceDetail(
  { countrySlug, serviceSlug },
  locale,
) {
  const response = await apiFetch(
    `services/${encodeURIComponent(serviceSlug)}`,
    { allowNotFound: true, locale },
  );
  const service = response?.data;

  return Boolean(
    service &&
    cleanSlug(service?.country?.slug) === countrySlug &&
    !cleanSlug(service?.city?.slug),
  );
}

async function hasCountryDeveloperDetail(
  { countrySlug, developerSlug },
  locale,
) {
  const response = await apiFetch(
    `developers/${encodeURIComponent(developerSlug)}`,
    { allowNotFound: true, locale },
  );
  const developer = response?.data;

  return Boolean(
    developer && cleanSlug(developer?.country?.slug) === countrySlug,
  );
}

function createCountryRouteDataSource(locale) {
  return {
    listCountryServices: (context) => listCountryServices(context, locale),
    listCountryQuestions: (context) => listCountryQuestions(context, locale),
    listCountryVideos: (context) => listCountryVideos(context, locale),
    hasCountryContact: (context) => hasCountryContact(context, locale),
    hasCountryServiceDetail: (context) =>
      hasCountryServiceDetail(context, locale),
    hasCountryDeveloperDetail: (context) =>
      hasCountryDeveloperDetail(context, locale),
  };
}

function buildCountrySitemapUrls(englishGroup, arabicGroup) {
  return buildLocalizedCountryRouteSequence({
    englishGroup,
    arabicGroup,
    shouldIncludeArabicRoute(route) {
      const blogPrefix = `/${englishGroup.countrySlug}/blog/`;
      const blogSlug = route.startsWith(blogPrefix)
        ? route.slice(blogPrefix.length)
        : undefined;
      const developerPrefix = `/${englishGroup.countrySlug}/developers/`;
      const developerSlug = route.startsWith(developerPrefix)
        ? route.slice(developerPrefix.length)
        : undefined;

      return (
        (!blogSlug || !PROBLEMATIC_AR_BLOG_SLUGS.has(blogSlug)) &&
        (!developerSlug || !PROBLEMATIC_AR_DEVELOPER_SLUGS.has(developerSlug))
      );
    },
  }).map(toSiteUrl);
}

async function pathExists(targetPath) {
  return fs.access(targetPath).then(
    () => true,
    () => false,
  );
}

async function movePath(sourcePath, targetPath) {
  try {
    await fs.rename(sourcePath, targetPath);
  } catch (error) {
    if (error.code !== "EXDEV") throw error;

    await fs.cp(sourcePath, targetPath, { recursive: true });
    await fs.rm(sourcePath, { recursive: true, force: true });
  }
}

function assertManagedTemporaryPath(targetPath, expectedPrefix) {
  const resolvedPublicDir = path.resolve(PUBLIC_DIR);
  const resolvedTarget = path.resolve(targetPath);

  if (
    !resolvedTarget.startsWith(`${resolvedPublicDir}${path.sep}`) ||
    !path.basename(resolvedTarget).startsWith(expectedPrefix)
  ) {
    throw new Error(`Unsafe temporary sitemap path: ${resolvedTarget}`);
  }
}

async function createStagingArea() {
  const root = await fs.mkdtemp(path.join(PUBLIC_DIR, ".sitemap-build-"));
  assertManagedTemporaryPath(root, ".sitemap-build-");

  const sitemapsDir = path.join(root, "sitemaps");
  const indexPath = path.join(root, "sitemap.xml");
  await fs.mkdir(sitemapsDir);

  return { root, sitemapsDir, indexPath };
}

async function publishStagedSitemaps(staging) {
  if (
    !(await pathExists(staging.sitemapsDir)) ||
    !(await pathExists(staging.indexPath))
  ) {
    throw new Error("Staged sitemap output is incomplete");
  }

  const indexTarget = path.join(PUBLIC_DIR, "sitemap.xml");
  const backupRoot = await fs.mkdtemp(
    path.join(PUBLIC_DIR, ".sitemap-backup-"),
  );
  assertManagedTemporaryPath(backupRoot, ".sitemap-backup-");

  const backupSitemaps = path.join(backupRoot, "sitemaps");
  const backupIndex = path.join(backupRoot, "sitemap.xml");
  let oldSitemapsMoved = false;
  let oldIndexMoved = false;
  let newSitemapsInstalled = false;
  let newIndexInstalled = false;

  try {
    if (await pathExists(SITEMAPS_DIR)) {
      await movePath(SITEMAPS_DIR, backupSitemaps);
      oldSitemapsMoved = true;
    }
    if (await pathExists(indexTarget)) {
      await movePath(indexTarget, backupIndex);
      oldIndexMoved = true;
    }

    await movePath(staging.sitemapsDir, SITEMAPS_DIR);
    newSitemapsInstalled = true;
    await movePath(staging.indexPath, indexTarget);
    newIndexInstalled = true;
  } catch (error) {
    if (newIndexInstalled) await fs.rm(indexTarget, { force: true });
    if (newSitemapsInstalled) {
      await fs.rm(SITEMAPS_DIR, { recursive: true, force: true });
    }
    if (oldSitemapsMoved) await movePath(backupSitemaps, SITEMAPS_DIR);
    if (oldIndexMoved) await movePath(backupIndex, indexTarget);
    throw error;
  } finally {
    await fs.rm(backupRoot, { recursive: true, force: true });
  }
}

async function main() {
  log(`using API ${API_BASE_URL}`);
  log(`using site URL ${SITE_URL}`);

  const [allBlogs, allArabicBlogs] = await Promise.all([
    fetchListItems("blog", 500),
    fetchListItems("blog", 500, { locale: "ar" }),
  ]);
  const [countryGroups, cityGroups] = await Promise.all([
      buildAllCountryRouteGroups({
        client: commonListingClient,
        blogs: allBlogs,
        ...createCountryRouteDataSource(),
      }),
      buildAllCityRouteGroups({
        client: commonListingClient,
        listCityServices: (context) => listCityServices(context),
        listCityQuestions: (context) => listCityQuestions(context),
        listCityVideos: (context) => listCityVideos(context),
      }),
    ]);
  const [arabicCountryGroups, arabicCityGroups] = await Promise.all([
      buildAllCountryRouteGroups({
        client: arabicCommonListingClient,
        blogs: allArabicBlogs,
        ...createCountryRouteDataSource("ar"),
      }),
      buildAllCityRouteGroups({
        client: arabicCommonListingClient,
        listCityServices: (context) => listCityServices(context, "ar"),
        listCityQuestions: (context) => listCityQuestions(context, "ar"),
        listCityVideos: (context) => listCityVideos(context, "ar"),
      }),
    ]);

  log(
    `common-listing discovered ${cityGroups.length} published English city groups using ${commonListingClient.requestCount} requests`,
  );
  log(
    `common-listing discovered ${arabicCityGroups.length} published Arabic city groups using ${arabicCommonListingClient.requestCount} requests`,
  );
  log(
    `common-listing discovered ${countryGroups.length} published English country groups`,
  );
  log(
    `common-listing discovered ${arabicCountryGroups.length} published Arabic country groups using ${arabicCommonListingClient.requestCount} requests`,
  );

  const staging = await createStagingArea();

  try {
    const writer = createSitemapXmlWriter({
      sitemapsDir: staging.sitemapsDir,
      indexPath: staging.indexPath,
      siteUrl: SITE_URL,
      goneUrlSet,
      log,
    });

    await writer.writeChunked(
      "properties",
      await buildPropertySitemapUrls(),
      PROPERTY_CHUNK_SIZE,
    );
    await writer.writeChunked(
      "projects",
      await buildProjectsSitemapUrls(),
      SITEMAP_CHUNK_SIZE,
    );
    const arabicCountryGroupsBySlug = new Map(
      arabicCountryGroups.map((group) => [group.countrySlug, group]),
    );
    for (const group of countryGroups) {
      await writer.writeChunked(
        `country-${group.countrySlug}`,
        buildCountrySitemapUrls(
          group,
          arabicCountryGroupsBySlug.get(group.countrySlug),
        ),
        SITEMAP_CHUNK_SIZE,
        { sort: false },
      );
    }

    const cityGroupsByKey = new Map(
      cityGroups.map((group) => [
        `${group.countrySlug}/${group.citySlug}`,
        group,
      ]),
    );
    const arabicCityGroupsByKey = new Map(
      arabicCityGroups.map((group) => [
        `${group.countrySlug}/${group.citySlug}`,
        group,
      ]),
    );
    const cityGroupKeys = [
      ...new Set([...cityGroupsByKey.keys(), ...arabicCityGroupsByKey.keys()]),
    ].sort();

    for (const groupKey of cityGroupKeys) {
      const englishGroup = cityGroupsByKey.get(groupKey);
      const arabicGroup = arabicCityGroupsByKey.get(groupKey);
      const group = englishGroup || arabicGroup;

      await writer.writeChunked(
        `country-${group.countrySlug}-city-${group.citySlug}`,
        buildLocalizedCityRouteSequence({ englishGroup, arabicGroup }).map(
          toSiteUrl,
        ),
        SITEMAP_CHUNK_SIZE,
      );
    }

    await writer.writeIndex();
    await publishStagedSitemaps(staging);

    log(
      `done: ${writer.uniqueCount} unique URLs, ${writer.skippedDuplicates} duplicates skipped, ${writer.skippedGoneUrls} gone URLs skipped`,
    );
  } finally {
    await fs.rm(staging.root, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error("[sitemap] generation failed");
  console.error(error);
  process.exitCode = 1;
});
