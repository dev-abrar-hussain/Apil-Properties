import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const SECTION_ORDER = [
  "projects",
  "properties",
  "listings",
  "videos",
  "questions",
  "blogs",
  "services",
  "developers",
  "general",
];

function decodeMarkup(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}

function extractLocs(xml) {
  return [...xml.matchAll(/<loc>([\s\S]*?)<\/loc>/g)].map((match) =>
    decodeMarkup(match[1].trim()),
  );
}

function extractHtmlLinks(html) {
  return [
    ...html.matchAll(/class="sitemap-link-item"><a href="([\s\S]*?)" target=/g),
  ].map((match) => decodeMarkup(match[1]));
}

function classify(urlValue) {
  const pathname = new URL(urlValue).pathname;
  const isArabic = pathname.startsWith("/ar/") || pathname === "/ar";
  const cleanPath = isArabic ? pathname.replace(/^\/ar/, "") || "/" : pathname;
  const [country = "global"] = cleanPath.split("/").filter(Boolean);
  let section = "general";

  if (/\/videos?|virtual-tours/.test(pathname)) section = "videos";
  else if (/\/projects?|best-project|best-payment-plans/.test(pathname)) {
    section = "projects";
  } else if (pathname.includes("/property-detail")) section = "properties";
  else if (/\/questions?/.test(pathname)) section = "questions";
  else if (pathname.includes("/blog")) section = "blogs";
  else if (/\/developers?/.test(pathname)) section = "developers";
  else if (
    /\/services?|mortgage|price-tracker|ai-real-estate-agent|map-view|\/tools/.test(
      pathname,
    )
  ) {
    section = "services";
  } else if (country !== "global") {
    section = "listings";
  }

  return {
    country: ["uae", "greece", "oman", "saudi"].includes(country)
      ? country
      : "global",
    isArabic,
    section,
    url: urlValue,
  };
}

async function readPublic(relativePath) {
  return fs.readFile(path.join(PUBLIC_DIR, relativePath), "utf8");
}

async function loadXmlItems() {
  const index = await readPublic("sitemap.xml");
  const seen = new Set();
  const items = [];

  for (const sitemapUrl of extractLocs(index)) {
    const fileName = path.basename(new URL(sitemapUrl).pathname);
    const child = await readPublic(path.join("sitemaps", fileName));

    for (const url of extractLocs(child)) {
      if (seen.has(url)) continue;
      seen.add(url);
      items.push(classify(url));
    }
  }

  return items;
}

function expectedLinks(items, { isArabic, country }) {
  return SECTION_ORDER.flatMap((section) =>
    items
      .filter(
        (item) =>
          item.isArabic === isArabic &&
          item.section === section &&
          (!country || item.country === country || item.country === "global"),
      )
      .map((item) => item.url),
  );
}

test("preserves the legacy HTML sitemap section and link ordering", async () => {
  const items = await loadXmlItems();
  const cases = [
    ["sitemap.html", { isArabic: false }],
    ["ar/sitemap.html", { isArabic: true }],
    ["uae/sitemap.html", { isArabic: false, country: "uae" }],
    ["greece/sitemap.html", { isArabic: false, country: "greece" }],
    ["ar/uae/sitemap.html", { isArabic: true, country: "uae" }],
    ["ar/greece/sitemap.html", { isArabic: true, country: "greece" }],
  ];

  for (const [fileName, scope] of cases) {
    assert.deepEqual(
      extractHtmlLinks(await readPublic(fileName)),
      expectedLinks(items, scope),
      `${fileName} link order changed`,
    );
  }
});

test("keeps the legacy HTML sitemap aliases identical", async () => {
  const aliases = [
    ["sitemap.html", "sitemap-en.html"],
    ["ar/sitemap.html", "sitemap-ar.html"],
    ["uae/sitemap.html", "sitemap-uae.html"],
    ["greece/sitemap.html", "sitemap-greece.html"],
    ["ar/uae/sitemap.html", "sitemap-ar-uae.html"],
    ["ar/greece/sitemap.html", "sitemap-ar-greece.html"],
  ];

  for (const [primary, alias] of aliases) {
    assert.equal(
      await readPublic(alias),
      await readPublic(primary),
      `${alias} no longer matches ${primary}`,
    );
  }
});

test("keeps the legacy section and country navigation order", async () => {
  const html = await readPublic("sitemap.html");
  const sectionIds = [...html.matchAll(/<section id="([^"]+)"/g)].map(
    (match) => match[1],
  );
  const expectedSections = SECTION_ORDER.filter((section) =>
    sectionIds.includes(section),
  );

  assert.deepEqual(sectionIds, expectedSections);
  assert.ok(
    html.indexOf("/uae/sitemap.html") < html.indexOf("/greece/sitemap.html"),
  );
});
