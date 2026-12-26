import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { canonicalUrl, createSitemapXmlWriter } from "./sitemap-xml-writer.mjs";

test("writes sorted loc-only sitemap chunks and a simple index", async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "apil-sitemap-test-"));
  const sitemapsDir = path.join(root, "sitemaps");
  const indexPath = path.join(root, "sitemap.xml");

  try {
    await fs.mkdir(sitemapsDir);
    const writer = createSitemapXmlWriter({
      sitemapsDir,
      indexPath,
      siteUrl: "https://www.example.com",
      goneUrlSet: new Set(["/gone"]),
    });

    await writer.writeChunked(
      "cities",
      ["/z", "/a", "/a", "/gone", "/with-query?a=1&b=2"],
      2,
    );
    await writer.writeIndex();

    const firstChunk = await fs.readFile(
      path.join(sitemapsDir, "cities-sitemap-1.xml"),
      "utf8",
    );
    const secondChunk = await fs.readFile(
      path.join(sitemapsDir, "cities-sitemap-2.xml"),
      "utf8",
    );
    const index = await fs.readFile(indexPath, "utf8");

    assert.ok(
      firstChunk.indexOf("https://www.example.com/a") <
        firstChunk.indexOf("https://www.example.com/with-query"),
    );
    assert.match(secondChunk, /https:\/\/www\.example\.com\/z/);
    assert.match(firstChunk, /a=1&amp;b=2/);
    assert.doesNotMatch(firstChunk, /<(?:lastmod|priority|changefreq)>/);
    assert.doesNotMatch(index, /<lastmod>/);
    assert.equal(writer.uniqueCount, 3);
    assert.equal(writer.skippedDuplicates, 1);
    assert.equal(writer.skippedGoneUrls, 1);
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});

test("normalizes English and Arabic canonical URLs", () => {
  assert.equal(
    canonicalUrl("/uae/dubai/", "https://www.example.com/"),
    "https://www.example.com/uae/dubai",
  );
  assert.equal(
    canonicalUrl("/ar/projects/test", "https://www.example.com/ar"),
    "https://www.example.com/ar/projects/test",
  );
});

test("can preserve intentional URL order for grouped sitemaps", async () => {
  const root = await fs.mkdtemp(
    path.join(os.tmpdir(), "apil-sitemap-order-test-"),
  );
  const sitemapsDir = path.join(root, "sitemaps");
  const indexPath = path.join(root, "sitemap.xml");

  try {
    await fs.mkdir(sitemapsDir);
    const writer = createSitemapXmlWriter({
      sitemapsDir,
      indexPath,
      siteUrl: "https://www.example.com",
    });

    await writer.writeChunked(
      "country-uae",
      ["/uae", "/ar/uae", "/uae/sale"],
      50,
      {
        sort: false,
      },
    );
    const xml = await fs.readFile(
      path.join(sitemapsDir, "country-uae-sitemap.xml"),
      "utf8",
    );

    assert.ok(xml.indexOf("/uae</loc>") < xml.indexOf("/ar/uae</loc>"));
    assert.ok(xml.indexOf("/ar/uae</loc>") < xml.indexOf("/uae/sale</loc>"));
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
});
