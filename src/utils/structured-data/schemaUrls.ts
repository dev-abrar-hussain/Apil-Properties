const DEFAULT_SITE_URL = "https://www.apilproperties.com";
const DEFAULT_IMAGE_BASE_URL = "https://d2vz8s9a2x55ru.cloudfront.net";

function removeDuplicateSlashes(value: string) {
  const [protocolPart, ...rest] = value.split("://");

  if (!rest.length) {
    return value.replace(/\/{2,}/g, "/");
  }

  return `${protocolPart}://${rest.join("://").replace(/\/{2,}/g, "/")}`;
}

function removeTrailingSlash(value: string) {
  const [withoutHash, hash = ""] = value.split("#");
  const [withoutQuery, query = ""] = withoutHash.split("?");
  const hasProtocol = /^[a-z][a-z\d+\-.]*:\/\//i.test(withoutQuery);

  if (hasProtocol) {
    try {
      const parsedUrl = new URL(withoutQuery);
      const pathname =
        parsedUrl.pathname === "/"
          ? parsedUrl.pathname
          : parsedUrl.pathname.replace(/\/+$/, "");

      parsedUrl.pathname = pathname || "/";

      const cleanUrl = parsedUrl.toString().replace(/\/$/, parsedUrl.pathname === "/" ? "/" : "");
      return `${cleanUrl}${query ? `?${query}` : ""}${hash ? `#${hash}` : ""}`;
    } catch {
      // Fall through to string-based cleanup.
    }
  }

  const cleanPath = withoutQuery === "/" ? withoutQuery : withoutQuery.replace(/\/+$/, "");
  return `${cleanPath}${query ? `?${query}` : ""}${hash ? `#${hash}` : ""}`;
}

function cleanUrl(value: string) {
  return removeTrailingSlash(removeDuplicateSlashes(value.trim()));
}

function getSiteUrl() {
  return cleanUrl(process.env.NEXT_PUBLIC_DOMAIN_BASE_URL || DEFAULT_SITE_URL);
}

function getArabicSiteUrl() {
  return cleanUrl(
    process.env.NEXT_PUBLIC_AR_BASE_URL || `${DEFAULT_SITE_URL}/ar`,
  );
}

export const SITE_URL = getSiteUrl();
export const AR_SITE_URL = getArabicSiteUrl();
export const IMAGE_BASE_URL = cleanUrl(
  process.env.NEXT_PUBLIC_IMG_URL || DEFAULT_IMAGE_BASE_URL,
);

export function normalizeUrl(url?: string): string {
  if (!url) return "";

  return cleanUrl(url);
}

function joinBaseAndPath(baseUrl: string, pathOrUrl: string): string {
  const base = baseUrl.replace(/\/+$/, "");
  let path = pathOrUrl.replace(/^\/+/, "");

  if (base.endsWith("/ar") && path === "ar") {
    path = "";
  } else if (base.endsWith("/ar") && path.startsWith("ar/")) {
    path = path.replace(/^ar\/?/, "");
  }

  return normalizeUrl(path ? `${base}/${path}` : base);
}

export function toAbsoluteUrl(pathOrUrl?: string, baseUrl?: string): string {
  if (!pathOrUrl) return "";

  const value = pathOrUrl.trim();

  if (!value) return "";

  if (/^[a-z][a-z\d+\-.]*:\/\//i.test(value)) {
    return normalizeUrl(value);
  }

  const targetBase =
    baseUrl ||
    (value === "/ar" || value.startsWith("/ar/") ? AR_SITE_URL : SITE_URL);

  return joinBaseAndPath(targetBase, value);
}

export function toAbsoluteImageUrl(pathOrUrl?: string): string {
  if (!pathOrUrl) return "";

  const rawValue = pathOrUrl.trim();

  if (!rawValue) return "";

  // Repair URLs produced by legacy string concatenation such as
  // `https://cdn.example.comproperties/image.webp`.
  const imageBase = IMAGE_BASE_URL.replace(/\/+$/, "");
  const startsWithImageBase = rawValue
    .toLowerCase()
    .startsWith(imageBase.toLowerCase());
  const imageBaseSuffix = startsWithImageBase
    ? rawValue.slice(imageBase.length)
    : "";
  const value =
    startsWithImageBase && imageBaseSuffix && !/^[/?#]/.test(imageBaseSuffix)
      ? `${imageBase}/${imageBaseSuffix}`
      : rawValue;

  if (/^[a-z][a-z\d+\-.]*:\/\//i.test(value)) {
    return normalizeUrl(value);
  }

  if (value.startsWith("/assets") || value.startsWith("/_next")) {
    return toAbsoluteUrl(value);
  }

  const base = imageBase;
  const path = value.replace(/^\/+/, "");

  return normalizeUrl(`${base}/${path}`);
}

export const SCHEMA_LOGO_URL = toAbsoluteImageUrl(
  "asset/image/APIL-White_1764920740.webp",
);

const YOUTUBE_VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

export function extractYouTubeVideoId(value?: string): string {
  const input = value?.trim();
  if (!input) return "";

  const directCandidate = input.split(/[?&#/]/, 1)[0];
  if (YOUTUBE_VIDEO_ID_PATTERN.test(directCandidate)) {
    return directCandidate;
  }

  const embeddedId = input.match(
    /(?:youtube(?:-nocookie)?\.com\/(?:embed|shorts|live)\/|youtube\.com\/watch\?(?:[^#]*&)?v=|youtu\.be\/|img\.youtube\.com\/vi\/)([A-Za-z0-9_-]{11})/i,
  )?.[1];

  return embeddedId && YOUTUBE_VIDEO_ID_PATTERN.test(embeddedId)
    ? embeddedId
    : "";
}

export function toYouTubeThumbnailUrl(
  thumbnailOrVideoId: string,
  fallbackVideoValue?: string,
): string {
  const videoId =
    extractYouTubeVideoId(thumbnailOrVideoId) ||
    extractYouTubeVideoId(fallbackVideoValue);

  if (videoId) {
    return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
  }

  const value = thumbnailOrVideoId.trim();
  return /^[a-z][a-z\d+\-.]*:\/\//i.test(value)
    ? value
    : `https://img.youtube.com/vi/${value}/hqdefault.jpg`;
}

const SCHEMA_IMAGE_FIELDS = new Set(["image", "logo", "thumbnailUrl"]);
const SCHEMA_IMAGE_OBJECT_URL_FIELDS = new Set(["url", "contentUrl"]);

/** Normalizes image URLs anywhere inside a JSON-LD schema object. */
export function normalizeSchemaImageUrls<T>(
  value: T,
  isImageObject = false,
): T {
  if (Array.isArray(value)) {
    return value.map((item) =>
      typeof item === "string" && isImageObject
        ? toAbsoluteImageUrl(item)
        : normalizeSchemaImageUrls(item, isImageObject),
    ) as T;
  }

  if (!value || typeof value !== "object") return value;

  const schemaType = (value as Record<string, unknown>)["@type"];
  const isTypedImageObject =
    schemaType === "ImageObject" ||
    (Array.isArray(schemaType) && schemaType.includes("ImageObject"));
  const currentIsImageObject = isImageObject || isTypedImageObject;

  return Object.fromEntries(
    Object.entries(value).map(([key, childValue]) => {
      const isImageField = SCHEMA_IMAGE_FIELDS.has(key);
      const isImageUrlField =
        isImageField ||
        (currentIsImageObject && SCHEMA_IMAGE_OBJECT_URL_FIELDS.has(key));

      if (typeof childValue === "string" && isImageUrlField) {
        return [key, toAbsoluteImageUrl(childValue)];
      }

      return [
        key,
        normalizeSchemaImageUrls(childValue, isImageField || currentIsImageObject),
      ];
    }),
  ) as T;
}

export function buildCanonicalUrl(path?: string, baseUrl?: string): string {
  return toAbsoluteUrl(path, baseUrl);
}
