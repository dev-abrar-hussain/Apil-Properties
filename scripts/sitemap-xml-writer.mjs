import fs from "node:fs/promises";
import path from "node:path";

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function canonicalUrl(route, baseUrl) {
  const normalizedBaseUrl = String(baseUrl || "").replace(/\/+$/, "");

  if (!normalizedBaseUrl) {
    throw new Error("A base URL is required to create sitemap URLs");
  }

  const url =
    String(route).startsWith("http://") || String(route).startsWith("https://")
      ? new URL(route)
      : new URL(
          String(route).startsWith("/") ? route : `/${route}`,
          `${normalizedBaseUrl}/`,
        );
  let pathname = url.pathname.replace(/\/{2,}/g, "/");

  if (pathname !== "/") pathname = pathname.replace(/\/+$/, "");

  if (normalizedBaseUrl.endsWith("/ar") && pathname === "/ar") {
    pathname = "";
  } else if (normalizedBaseUrl.endsWith("/ar") && pathname.startsWith("/ar/")) {
    pathname = pathname.replace(/^\/ar/, "");
  }

  return `${normalizedBaseUrl}${pathname}${url.search}`;
}

function renderUrlset(urls) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (url) => `  <url>
    <loc>${escapeXml(url)}</loc>
  </url>`,
  )
  .join("\n")}
</urlset>
`;
}

function renderSitemapIndex(sitemapUrls) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map(
    (url) => `  <sitemap>
    <loc>${escapeXml(url)}</loc>
  </sitemap>`,
  )
  .join("\n")}
</sitemapindex>
`;
}

function assertSafeSitemapName(name) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) {
    throw new Error(`Unsafe sitemap name: ${name}`);
  }
}

export function createSitemapXmlWriter({
  sitemapsDir,
  indexPath,
  siteUrl,
  goneUrlSet = new Set(),
  log = () => {},
}) {
  const seenUrls = new Set();
  const sitemapUrls = [];
  const writtenFiles = new Set();
  let skippedDuplicates = 0;
  let skippedGoneUrls = 0;

  function normalizeUrls(rawUrls, { sort = true } = {}) {
    const localSeen = new Set();
    const urls = [];

    rawUrls.forEach((rawUrl) => {
      const url = canonicalUrl(rawUrl, siteUrl);
      const parsed = new URL(url);
      let pathname = parsed.pathname;

      if (pathname.length > 1 && pathname.endsWith("/")) {
        pathname = pathname.slice(0, -1);
      }

      const fullPath = (pathname + parsed.search).toLowerCase();
      const pathOnly = pathname.toLowerCase();

      if (goneUrlSet.has(fullPath) || goneUrlSet.has(pathOnly)) {
        skippedGoneUrls += 1;
        return;
      }

      if (localSeen.has(url) || seenUrls.has(url)) {
        skippedDuplicates += 1;
        return;
      }

      localSeen.add(url);
      seenUrls.add(url);
      urls.push(url);
    });

    return sort ? urls.sort() : urls;
  }

  async function writeChunked(name, rawUrls, chunkSize, options = {}) {
    assertSafeSitemapName(name);

    if (!Number.isInteger(chunkSize) || chunkSize < 1 || chunkSize > 50000) {
      throw new Error("Sitemap chunk size must be between 1 and 50000");
    }

    const urls = normalizeUrls(rawUrls, options);

    if (!urls.length) {
      log(`skipped ${name} sitemap because it has no URLs`);
      return [];
    }

    const chunks = [];
    for (let index = 0; index < urls.length; index += chunkSize) {
      chunks.push(urls.slice(index, index + chunkSize));
    }

    const fileNames = [];
    for (let index = 0; index < chunks.length; index += 1) {
      const fileName =
        chunks.length === 1
          ? `${name}-sitemap.xml`
          : `${name}-sitemap-${index + 1}.xml`;

      if (writtenFiles.has(fileName)) {
        throw new Error(`Duplicate sitemap file name attempted: ${fileName}`);
      }

      writtenFiles.add(fileName);
      await fs.writeFile(
        path.join(sitemapsDir, fileName),
        renderUrlset(chunks[index]),
        "utf8",
      );
      sitemapUrls.push(canonicalUrl(`/sitemaps/${fileName}`, siteUrl));
      fileNames.push(fileName);
      log(`wrote ${fileName} (${chunks[index].length} URLs)`);
    }

    return fileNames;
  }

  async function writeIndex() {
    await fs.writeFile(indexPath, renderSitemapIndex(sitemapUrls), "utf8");
    log(`wrote sitemap.xml (${sitemapUrls.length} sitemap refs)`);
  }

  return {
    writeChunked,
    writeIndex,
    get uniqueCount() {
      return seenUrls.size;
    },
    get skippedDuplicates() {
      return skippedDuplicates;
    },
    get skippedGoneUrls() {
      return skippedGoneUrls;
    },
  };
}
