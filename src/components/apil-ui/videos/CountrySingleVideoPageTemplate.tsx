import Link from "next/link";
import { CalendarDays, Clock3, MapPin, Tag } from "lucide-react";
import type { CountrySingleVideoPageData } from "@/utils/countryVideosPageFetch";
import { ChartsSection } from "@/components/charts";
import Breadcrumbs from "../seo/Breadcrumbs";
import ImageComponent from "@/en_components/ui/ImageComponent";
import PropertiesSection from "../shared/PropertiesSection";
import ApilVideoPlayer from "./ApilVideoPlayer";
import { VideoObjectSchema, WebPageSchema } from "../structured-data";
import {
  buildCanonicalUrl,
  safeSchemaDescription,
  safeSchemaName,
  toAbsoluteImageUrl,
} from "@/utils/structured-data";

interface CountrySingleVideoPageTemplateProps {
  page: CountrySingleVideoPageData;
  baseUrl?: string;
}

const mediaBaseUrl = process.env.NEXT_PUBLIC_IMG_URL || "";

function getAssetUrl(path?: string | null) {
  if (!path) return "";
  const cleanPath = path.trim();
  if (!cleanPath) return "";
  if (/^https?:\/\//i.test(cleanPath) || cleanPath.startsWith("/")) {
    return cleanPath;
  }
  return mediaBaseUrl
    ? `${mediaBaseUrl.replace(/\/$/, "")}/${cleanPath.replace(/^\//, "")}`
    : cleanPath;
}

function getVideoUrl(path?: string | null) {
  return getAssetUrl(path);
}

function getPosterUrl(path?: string | null) {
  return (
    getAssetUrl(path) ||
    getAssetUrl("hero-image/2025/02/no-photo_1740737489.png")
  );
}

function formatDuration(duration?: string | null) {
  if (!duration) return "";
  const parts = duration.split(":");
  if (parts.length === 3 && parts[0] === "00") return `${parts[1]}:${parts[2]}`;
  return duration;
}

function formatSchemaDuration(duration?: string | null) {
  if (!duration) return undefined;

  const parts = duration.split(":").map((part) => Number.parseInt(part, 10));

  if (parts.some((value) => Number.isNaN(value))) return duration;

  if (parts.length === 3) {
    const [hours, minutes, seconds] = parts;
    return `PT${hours}H${minutes}M${seconds}S`;
  }

  if (parts.length === 2) {
    const [minutes, seconds] = parts;
    return `PT${minutes}M${seconds}S`;
  }

  if (parts.length === 1) {
    const [seconds] = parts;
    return `PT${seconds}S`;
  }

  return duration;
}

function formatDate(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function stripHtml(value?: string | null) {
  return (
    value
      ?.replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim() || ""
  );
}

export default function CountrySingleVideoPageTemplate({
  page,
  baseUrl,
}: CountrySingleVideoPageTemplateProps) {
  const video = page.video;
  const pageUrl = buildCanonicalUrl(page.route);
  const pageSchemaUrl =
    pageUrl.length > 1 && pageUrl.endsWith("/")
      ? pageUrl.replace(/\/+$/, "")
      : pageUrl;
  const siteUrl = buildCanonicalUrl("/");
  const siteSchemaUrl = siteUrl;
  const schemaKey = [
    page.countrySlug,
    page.citySlug,
    page.category.slug,
    video.slug,
  ]
    .filter(Boolean)
    .join("-");
  const videoSchemaId = `${pageSchemaUrl}#video`;
  const videoPublisher = {
    "@id": `${siteSchemaUrl}#organization`,
  };
  const duration = formatDuration(video.duration);
  const published = formatDate(video.upload_date);
  const videoDescriptionHtml = video.description?.trim() || "";
  const description = stripHtml(video.description) || page.hero.description;
  const communityName = video.community_area?.name;
  const posterUrl = getPosterUrl(video.thumbnail);
  const videoUrl = getVideoUrl(video.file_path);
  const categoryRoute = page.route.replace(/\/[^/]+$/, "");
  const videosRoute = categoryRoute.replace(/\/[^/]+$/, "");
  const highlights =
    video.highlights?.filter((item): item is string => Boolean(item?.trim())) ||
    [];

  return (
    <main className="mx-auto max-w-[1920px] bg-[#FBFCFE]">
      <WebPageSchema
        id={`${schemaKey}-webpage-schema`}
        schemaId={`${pageSchemaUrl}#webpage`}
        name={page.hero.title || video.title}
        description={description}
        url={pageSchemaUrl}
        isPartOf={{ "@id": `${siteSchemaUrl}#website` }}
        mainEntity={{ "@id": videoSchemaId }}
        publisher={videoPublisher}
      />
      <VideoObjectSchema
        id={`${schemaKey}-video-schema`}
        schemaId={videoSchemaId}
        name={safeSchemaName(video.title)}
        description={safeSchemaDescription(description)}
        thumbnailUrl={
          video.thumbnail ? toAbsoluteImageUrl(video.thumbnail) : undefined
        }
        uploadDate={video.upload_date}
        duration={formatSchemaDuration(video.duration)}
        contentUrl={
          video.file_path ? toAbsoluteImageUrl(video.file_path) : undefined
        }
        publisher={videoPublisher}
      />
      <Breadcrumbs
        items={page.breadcrumbs}
        baseUrl={baseUrl}
        schemaId={`${schemaKey}-breadcrumb-schema`}
        schemaUrl={pageSchemaUrl}
      />

      <section className="custom-container px-4 pb-10 pt-4 md:pb-14">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div>
            <h1 className="text-[30px] font-bold leading-[38px] text-black md:text-[44px] md:leading-[52px]">
              {video.title}
            </h1>

            <div className="mt-3 flex flex-wrap gap-3 text-sm font-medium text-text/75">
              {communityName ? (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-primary" />
                  {communityName}
                </span>
              ) : null}
              {duration ? (
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="h-4 w-4 text-primary" />
                  {duration}
                </span>
              ) : null}
              {published ? (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4 text-primary" />
                  Published on {published}
                </span>
              ) : null}
            </div>

            <div className="mt-5">
              <ApilVideoPlayer
                title={video.title}
                videoUrl={videoUrl}
                posterUrl={posterUrl}
                fileType={video.file_type}
              />
            </div>

            <section className="mt-7 rounded-[16px] border border-[#DFDFDF] bg-white p-5 shadow-[0px_8px_24px_#0000000D] md:p-7">
              <h2 className="text-[24px] font-bold leading-[32px] text-black">
                Video Summary
              </h2>
              {videoDescriptionHtml ? (
                <div
                  className="rich-editor-content mt-3 text-[16px] leading-[28px] text-text/80"
                  dangerouslySetInnerHTML={{ __html: videoDescriptionHtml }}
                />
              ) : (
                <p className="mt-3 text-[16px] leading-[28px] text-text/80">
                  {description}
                </p>
              )}

              <div className="mt-6">
                <h3 className="text-[18px] font-bold text-secondary">
                  Key Highlights
                </h3>
                <ul className="mt-3 grid gap-2 text-sm font-medium text-text/80 sm:grid-cols-2">
                  {(highlights.length
                    ? highlights
                    : [
                        "Community and lifestyle overview",
                        "Property options and price context",
                        "Investment potential and ROI signals",
                        "Local amenities and access points",
                      ]
                  ).map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1 h-2 w-2 rounded-full bg-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {video.title_descriptions?.length ? (
              <section className="mt-6 rounded-[16px] border border-[#DFDFDF] bg-white p-5 shadow-[0px_8px_24px_#0000000D] md:p-7">
                {video.title_descriptions.map((item, index) => (
                  <article key={index} className="mb-5 last:mb-0">
                    <h2 className="text-[22px] font-bold leading-[30px] text-black">
                      {item.title}
                    </h2>
                    <div
                      className="rich-editor-content mt-3 text-[16px] leading-[28px] text-text/80"
                      dangerouslySetInnerHTML={{ __html: item.description }}
                    />
                  </article>
                ))}
              </section>
            ) : null}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[16px] border border-[#DFDFDF] bg-white p-5 shadow-[0px_8px_24px_#0000000D]">
              <h2 className="text-[18px] font-bold text-secondary">
                Get Expert Advice
              </h2>
              <p className="mt-2 text-sm leading-[22px] text-text/75">
                Need help choosing the right property or investment after
                watching this video?
              </p>
              <div className="mt-4 grid gap-3">
                <Link
                  href="https://wa.me/971585112282"
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-secondary text-sm font-bold text-white transition hover:bg-primary"
                >
                  Chat on WhatsApp
                </Link>
                <Link
                  href="/apilgpt"
                  className="inline-flex h-11 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white transition hover:bg-secondary"
                >
                  Speak to Advisor
                </Link>
                <Link
                  href={`/${page.countrySlug}/contact`}
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-primary/45 bg-white text-sm font-bold text-secondary transition hover:bg-primary hover:text-white"
                >
                  Book a Viewing
                </Link>
              </div>
            </div>

            <div className="rounded-[16px] border border-[#DFDFDF] bg-white p-5 shadow-[0px_8px_24px_#0000000D]">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[18px] font-bold text-secondary">
                  Related Videos
                </h2>
                <Tag className="h-4 w-4 text-primary" />
              </div>
              <div className="space-y-3">
                {page.relatedVideos.slice(0, 3).map((item) => (
                  <Link
                    key={item.id}
                    href={`${categoryRoute}/${item.slug}`}
                    className="group flex gap-3"
                  >
                    <div className="relative h-[62px] w-[100px] shrink-0 overflow-hidden rounded-lg bg-secondary">
                      <ImageComponent
                        src={item.thumbnail || undefined}
                        alt={item.thumbnail_alt || item.title}
                        fill
                        sizes="100px"
                        className="object-cover transition group-hover:scale-105"
                      />
                      {item.duration ? (
                        <span className="absolute bottom-1 right-1 rounded bg-secondary/85 px-1 text-[10px] font-bold text-white">
                          {formatDuration(item.duration)}
                        </span>
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-bold leading-[19px] text-secondary transition group-hover:text-primary">
                        {item.title}
                      </p>
                      <p className="mt-1 text-xs text-text/60">
                        {item.video_category?.name ||
                          item.video_category?.video_category_name ||
                          page.category.name}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
              <Link
                href={videosRoute}
                className="mt-4 inline-flex text-sm font-bold text-primary"
              >
                View all videos in {page.shortCountryName}
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <div className="custom-container px-4">
        <ChartsSection
          id={`${schemaKey}-chart-section`}
          eyebrow="Video Insights"
          chartMasterData={page.chart_master_data}
          charts={page.chart_masters}
        />
      </div>

      <PropertiesSection
        title={`Properties in ${page.shortCountryName}`}
        actionLabel={`View all properties in ${page.shortCountryName}`}
        actionHref={
          page.propertiesHref ||
          `/properties?filter%5Bcountry_slug%5D=${page.countrySlug}`
        }
        properties={page.propertiesPreview || []}
      />
    </main>
  );
}
