const COMMON_LISTING_PATH = "common-listing";
const OFFPLAN_STATUS_ID = 3;
const MAX_RETRIES = 4;
const INITIAL_RETRY_DELAY_MS = 1500;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const COMMON_LISTING_HUBS = Object.freeze([
  "communities",
  "community-offplan",
  "developers",
  "services",
  "videos",
  "questions",
]);

const HUB_SET = new Set(COMMON_LISTING_HUBS);

const LIST_FLAGS = Object.freeze({
  bedrooms: "bedroom_list",
  categories: "category_list",
  cities: "city_list",
  communities: "community_list",
  countries: "country_list",
  developers: "developer_list",
  propertyTypes: "property_type_list",
  statuses: "status_list",
});

function cleanString(value) {
  if (typeof value !== "string") return undefined;

  const cleaned = value.trim();
  return cleaned || undefined;
}

function cleanSlug(value) {
  return cleanString(value)?.toLowerCase();
}

function setParam(params, key, value) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return;
  }

  params.set(key, String(value));
}

function setEntityFilters(params, context) {
  setParam(params, "filter[country_id]", context.countryId);
  setParam(params, "filter[country_slug]", cleanSlug(context.countrySlug));
  setParam(params, "filter[city_id]", context.cityId);
  setParam(params, "filter[city_slug]", cleanSlug(context.citySlug));
  setParam(params, "filter[community_area_id]", context.communityAreaId);
  setParam(
    params,
    "filter[community_area_slug]",
    cleanSlug(context.communitySlug || context.communityAreaSlug),
  );
  setParam(params, "filter[category_id]", context.categoryId);
  setParam(params, "filter[category_slug]", cleanSlug(context.categorySlug));
  setParam(params, "filter[bedroom_id]", context.bedroomId);
  setParam(params, "filter[bedroom_slug]", cleanSlug(context.bedroomSlug));
  setParam(params, "filter[service_slug]", cleanSlug(context.serviceSlug));
  setParam(params, "filter[developer_id]", context.developerId);
  setParam(params, "filter[developer_slug]", cleanSlug(context.developerSlug));
}

function setTransactionFilters(params, context) {
  const transactionType = cleanSlug(context.transactionType);
  const explicitPropertyType = cleanSlug(context.propertyTypeSlug);

  if (explicitPropertyType) {
    setParam(params, "filter[property_type_slug]", explicitPropertyType);
  } else if (transactionType === "sale" || transactionType === "resale") {
    setParam(params, "filter[property_type_slug]", transactionType);
  }

  setParam(params, "filter[property_type_id]", context.propertyTypeId);

  if (transactionType === "offplan") {
    setParam(
      params,
      "filter[status_id]",
      context.statusId || OFFPLAN_STATUS_ID,
    );
  } else {
    setParam(params, "filter[status_id]", context.statusId);
  }
}

function buildParams(locale, context = {}, listKind) {
  const params = new URLSearchParams();

  setParam(params, "locale", locale === "ar" ? "ar" : undefined);
  setEntityFilters(params, context);
  setTransactionFilters(params, context);

  if (context.hub) {
    const hub = cleanSlug(context.hub);

    if (!HUB_SET.has(hub)) {
      throw new Error(`Unsupported common-listing hub: ${context.hub}`);
    }

    setParam(params, "filter[hub]", hub);
  }

  if (listKind) {
    const listFlag = LIST_FLAGS[listKind];

    if (!listFlag) {
      throw new Error(`Unsupported common-listing list: ${listKind}`);
    }

    params.set(listFlag, "true");
  }

  return params;
}

function normalizeListItems(items) {
  const bySlug = new Map();

  items.forEach((item) => {
    const slug = cleanSlug(item?.slug);
    const name = cleanString(item?.name);

    if (!slug || !name || bySlug.has(slug)) return;

    bySlug.set(slug, {
      id: item?.id,
      name,
      slug,
    });
  });

  return [...bySlug.values()].sort((left, right) =>
    left.slug.localeCompare(right.slug),
  );
}

export function createCommonListingSitemapClient({
  apiBaseUrl,
  locale,
  fetchImpl = globalThis.fetch,
  maxConcurrency = 4,
} = {}) {
  const baseUrl = cleanString(apiBaseUrl)?.replace(/\/+$/, "");

  if (!baseUrl) {
    throw new Error("apiBaseUrl is required for the common-listing client");
  }

  if (typeof fetchImpl !== "function") {
    throw new Error("A fetch implementation is required");
  }

  if (!Number.isInteger(maxConcurrency) || maxConcurrency < 1) {
    throw new Error("maxConcurrency must be a positive integer");
  }

  const responseCache = new Map();
  const requestQueue = [];
  let activeRequests = 0;
  let requestCount = 0;
  let cooldownUntil = 0;

  function runNextRequest() {
    if (activeRequests >= maxConcurrency || !requestQueue.length) return;

    const { task, resolve, reject } = requestQueue.shift();
    activeRequests += 1;

    task()
      .then(resolve, reject)
      .finally(() => {
        activeRequests -= 1;
        runNextRequest();
      });
  }

  function scheduleRequest(task) {
    return new Promise((resolve, reject) => {
      requestQueue.push({ task, resolve, reject });
      runNextRequest();
    });
  }

  /**
   * Fetch with automatic retry on 429 (rate limit) responses.
   * Uses exponential backoff: 1.5s → 3s → 6s → 12s
   */
  async function fetchWithRetry(url, options) {
    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
      const cooldownRemaining = cooldownUntil - Date.now();
      if (cooldownRemaining > 0) await sleep(cooldownRemaining);

      const response = await fetchImpl(url, options);

      if (response.status !== 429 || attempt === MAX_RETRIES) {
        return response;
      }

      const retryAfterHeader = response.headers?.get?.("retry-after");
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
      cooldownUntil = Math.max(cooldownUntil, Date.now() + delay);
    }
  }

  async function requestData(context = {}, listKind) {
    const params = buildParams(locale, context, listKind);
    const query = params.toString();
    const endpoint = `${COMMON_LISTING_PATH}?${query}`;

    if (!responseCache.has(endpoint)) {
      const request = scheduleRequest(async () => {
        requestCount += 1;
        const response = await fetchWithRetry(`${baseUrl}/${endpoint}`, {
          cache: "no-store",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        });

        if (response.status === 404) return [];

        if (!response.ok) {
          throw new Error(
            `Common-listing request failed (${response.status}) for ${endpoint}`,
          );
        }

        const payload = await response.json();
        return Array.isArray(payload?.data) ? payload.data : [];
      }).catch((error) => {
        responseCache.delete(endpoint);
        throw error;
      });

      responseCache.set(endpoint, request);
    }

    return responseCache.get(endpoint);
  }

  async function list(listKind, context = {}) {
    return normalizeListItems(await requestData(context, listKind));
  }

  async function hasPage(context) {
    return (await requestData(context)).length > 0;
  }

  return {
    listCountries() {
      return list("countries");
    },
    listCities(context) {
      return list("cities", context);
    },
    listCommunities(context) {
      return list("communities", context);
    },
    listDevelopers(context) {
      return list("developers", context);
    },
    listPropertyTypes(context) {
      return list("propertyTypes", context);
    },
    listStatuses(context) {
      return list("statuses", context);
    },
    listCategories(context) {
      return list("categories", context);
    },
    listBedrooms(context) {
      return list("bedrooms", context);
    },
    hasPage,
    hasHub(context, hub) {
      return hasPage({ ...context, hub });
    },
    async getPageRecord(context) {
      const items = await requestData(context);
      return items[0] || null;
    },
    get requestCount() {
      return requestCount;
    },
    get cacheSize() {
      return responseCache.size;
    },
  };
}
