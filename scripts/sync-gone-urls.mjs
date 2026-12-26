import fs from "node:fs/promises";
import path from "node:path";
import { inflateRawSync } from "node:zlib";

const outputPath = path.join(process.cwd(), "src/config/goneUrls.ts");

const sources = [
  {
    label: "original 404 to 410 sheet",
    type: "csv",
    url: "https://docs.google.com/spreadsheets/d/1jGASD78cVA_YFUdlqN_BlE52H2gmpMNg8RhVfGN5HS0/export?format=csv&gid=0",
  },
  {
    label: "additional 410 sheet",
    type: "xlsx",
    url: "https://docs.google.com/spreadsheets/d/1N0yDKYm5hbutAgU5yidDPVVBl5TZMHgiJx0sf6Sg5Jw/export?format=xlsx&gid=1692490656",
    blockedFillColors: new Set(["FFF4CCCC", "FFFFF2CC"]),
  },
  {
    label: "non-red URLs 410 sheet",
    type: "xlsx",
    url: "https://docs.google.com/spreadsheets/d/1cFSnN_U5s7dtIefj34SEmCGbmJMDpayF9Vf839clAjQ/export?format=xlsx&gid=2005814579",
    blockedFillColors: new Set(["FFFF0000", "FFF4CCCC", "FFCC0000"]),
  },
];

function parseCsvLine(line) {
  const cells = [];
  let cell = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const nextChar = line[index + 1];

    if (char === '"' && nextChar === '"') {
      cell += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === "," && !inQuotes) {
      cells.push(cell);
      cell = "";
      continue;
    }

    cell += char;
  }

  cells.push(cell);
  return cells;
}

function decodeXml(value) {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function getAttribute(xml, name) {
  const match = xml.match(new RegExp(`\\b${name}="([^"]*)"`, "i"));
  return match ? decodeXml(match[1]) : "";
}

function normalizeUrlPath(value) {
  const url = new URL(value.trim());
  let pathname = url.pathname;

  if (pathname.length > 1 && pathname.endsWith("/")) {
    pathname = pathname.slice(0, -1);
  }

  return `${pathname}${url.search}`;
}

function readUInt16(buffer, offset) {
  return buffer.readUInt16LE(offset);
}

function readUInt32(buffer, offset) {
  return buffer.readUInt32LE(offset);
}

function findEndOfCentralDirectory(buffer) {
  for (let index = buffer.length - 22; index >= 0; index -= 1) {
    if (readUInt32(buffer, index) === 0x06054b50) {
      return index;
    }
  }

  throw new Error("Could not find XLSX central directory");
}

function readZipEntry(buffer, entryName) {
  const eocdOffset = findEndOfCentralDirectory(buffer);
  const entryCount = readUInt16(buffer, eocdOffset + 10);
  let cursor = readUInt32(buffer, eocdOffset + 16);

  for (let entryIndex = 0; entryIndex < entryCount; entryIndex += 1) {
    if (readUInt32(buffer, cursor) !== 0x02014b50) {
      throw new Error("Invalid XLSX central directory entry");
    }

    const compressionMethod = readUInt16(buffer, cursor + 10);
    const compressedSize = readUInt32(buffer, cursor + 20);
    const fileNameLength = readUInt16(buffer, cursor + 28);
    const extraLength = readUInt16(buffer, cursor + 30);
    const commentLength = readUInt16(buffer, cursor + 32);
    const localHeaderOffset = readUInt32(buffer, cursor + 42);
    const fileName = buffer
      .subarray(cursor + 46, cursor + 46 + fileNameLength)
      .toString("utf8");

    if (fileName === entryName) {
      if (readUInt32(buffer, localHeaderOffset) !== 0x04034b50) {
        throw new Error(`Invalid local header for ${entryName}`);
      }

      const localFileNameLength = readUInt16(buffer, localHeaderOffset + 26);
      const localExtraLength = readUInt16(buffer, localHeaderOffset + 28);
      const dataStart =
        localHeaderOffset + 30 + localFileNameLength + localExtraLength;
      const compressedData = buffer.subarray(
        dataStart,
        dataStart + compressedSize,
      );

      if (compressionMethod === 0) {
        return compressedData.toString("utf8");
      }

      if (compressionMethod === 8) {
        return inflateRawSync(compressedData).toString("utf8");
      }

      throw new Error(`Unsupported compression method ${compressionMethod}`);
    }

    cursor += 46 + fileNameLength + extraLength + commentLength;
  }

  return "";
}

function parseSharedStrings(xml) {
  const sharedStrings = [];

  for (const siMatch of xml.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)) {
    const textParts = [];

    for (const textMatch of siMatch[1].matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)) {
      textParts.push(decodeXml(textMatch[1]));
    }

    sharedStrings.push(textParts.join(""));
  }

  return sharedStrings;
}

function parseStyles(xml) {
  const fills = [];
  const fillsMatch = xml.match(/<fills\b[^>]*>([\s\S]*?)<\/fills>/);

  if (fillsMatch) {
    for (const fillMatch of fillsMatch[1].matchAll(
      /<fill\b[^>]*>([\s\S]*?)<\/fill>/g,
    )) {
      const fgColorMatch = fillMatch[1].match(/<fgColor\b([^>]*)\/?>/);
      fills.push(
        fgColorMatch
          ? (
              getAttribute(fgColorMatch[1], "rgb") ||
              getAttribute(fgColorMatch[1], "indexed") ||
              getAttribute(fgColorMatch[1], "theme")
            ).toUpperCase()
          : "",
      );
    }
  }

  const fillIds = [];
  const cellXfsMatch = xml.match(/<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/);

  if (cellXfsMatch) {
    for (const xfMatch of cellXfsMatch[1].matchAll(/<xf\b([^>]*)\/?>/g)) {
      fillIds.push(Number.parseInt(getAttribute(xfMatch[1], "fillId") || "0"));
    }
  }

  return { fills, fillIds };
}

function getCellValue(cellAttributes, cellXml, sharedStrings) {
  const type = getAttribute(cellAttributes, "t");

  if (type === "inlineStr") {
    return Array.from(cellXml.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g))
      .map((match) => decodeXml(match[1]))
      .join("");
  }

  const valueMatch = cellXml.match(/<v\b[^>]*>([\s\S]*?)<\/v>/);

  if (!valueMatch) {
    return "";
  }

  const value = decodeXml(valueMatch[1]);

  if (type === "s") {
    return sharedStrings[Number.parseInt(value)] || "";
  }

  return value;
}

function extractUrlsFromText(text) {
  return Array.from(text.matchAll(/https?:\/\/[^\s<>"']+/gi)).map(
    (match) => match[0],
  );
}

function parseXlsxUrls(buffer, blockedFillColors) {
  const sharedStringsXml = readZipEntry(buffer, "xl/sharedStrings.xml");
  const stylesXml = readZipEntry(buffer, "xl/styles.xml");
  const sheetXml = readZipEntry(buffer, "xl/worksheets/sheet1.xml");
  const sharedStrings = sharedStringsXml
    ? parseSharedStrings(sharedStringsXml)
    : [];
  const { fills, fillIds } = parseStyles(stylesXml);
  const urls = [];
  let skippedColoredRows = 0;

  for (const rowMatch of sheetXml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    const rowXml = rowMatch[1];
    const rowUrls = [];
    let isBlockedRow = false;

    for (const cellMatch of rowXml.matchAll(/<c\b([^>]*)>([\s\S]*?)<\/c>/g)) {
      const cellAttributes = cellMatch[1];
      const styleIndex = Number.parseInt(
        getAttribute(cellAttributes, "s") || "0",
      );
      const fillColor = (fills[fillIds[styleIndex]] || "").toUpperCase();

      if (blockedFillColors.has(fillColor)) {
        isBlockedRow = true;
      }

      rowUrls.push(
        ...extractUrlsFromText(
          getCellValue(cellAttributes, cellMatch[2], sharedStrings),
        ),
      );
    }

    if (rowUrls.length === 0) {
      continue;
    }

    if (isBlockedRow) {
      skippedColoredRows += 1;
      continue;
    }

    urls.push(...rowUrls);
  }

  return { urls, skippedColoredRows };
}

async function fetchText(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }

  return response.text();
}

async function fetchBuffer(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }

  return Buffer.from(await response.arrayBuffer());
}

async function loadSource(source) {
  if (source.type === "csv") {
    const csv = await fetchText(source.url);
    const urls = [];

    for (const line of csv.split(/\r?\n/)) {
      const [firstCell] = parseCsvLine(line);
      const value = firstCell?.trim();

      if (value && /^https?:\/\//i.test(value)) {
        urls.push(value);
      }
    }

    return { urls, skippedColoredRows: 0 };
  }

  if (source.type === "xlsx") {
    return parseXlsxUrls(
      await fetchBuffer(source.url),
      source.blockedFillColors,
    );
  }

  throw new Error(`Unsupported source type: ${source.type}`);
}

function toGoneUrlsModule(paths) {
  const serializedPaths = paths
    .map((urlPath) => `  ${JSON.stringify(urlPath)},`)
    .join("\n");

  return `// This file is generated by scripts/sync-gone-urls.mjs from the 410 URL sheets.
// Do not edit manually; update the sheets and run \`npm run sync:gone-urls\`.

export const goneUrls = [
${serializedPaths}
] as const;
`;
}

const seen = new Set();
const duplicatePaths = new Set();
const paths = [];

for (const source of sources) {
  const { urls, skippedColoredRows } = await loadSource(source);
  let addedFromSource = 0;

  for (const url of urls) {
    const urlPath = normalizeUrlPath(url);

    if (seen.has(urlPath)) {
      duplicatePaths.add(urlPath);
      continue;
    }

    seen.add(urlPath);
    paths.push(urlPath);
    addedFromSource += 1;
  }

  console.log(
    `${source.label}: added ${addedFromSource} URL path(s)` +
      (skippedColoredRows
        ? `, skipped ${skippedColoredRows} colored row(s)`
        : ""),
  );
}

await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, toGoneUrlsModule(paths));

console.log(`Synced ${paths.length} gone URLs to ${outputPath}`);

if (duplicatePaths.size > 0) {
  console.log(`Skipped ${duplicatePaths.size} duplicate URL path(s):`);
  for (const duplicatePath of duplicatePaths) {
    console.log(`- ${duplicatePath}`);
  }
}
