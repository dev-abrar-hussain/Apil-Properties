import Link from "next/link";
import { Play } from "lucide-react";
import type { IVideo } from "@/types/video";
import ImageComponent from "@/ar_components/ui/ImageComponent";
import SectionHeader from "../shared/SectionHeader";
import {
  decodeHtmlContentEntities,
  decodeHtmlEntities,
} from "@/utils/htmlEntities";

interface CountryVideosPreviewSectionProps {
  locationName: string;
  href: string;
  showAction?: boolean;
  videos?: IVideo[];
  defaultCategorySlug?: string;
}

function getVideoCategorySlug(video: IVideo, fallback?: string) {
  return video.video_category?.slug || video.category?.slug || fallback;
}

function formatDuration(duration?: string | null) {
  if (!duration) return "";

  const parts = duration.split(":");
  if (parts.length === 3 && parts[0] === "00") {
    return `${parts[1]}:${parts[2]}`;
  }

  return duration;
}

function stripVideoDescription(value?: string | null) {
  if (!value) return "";

  return decodeHtmlContentEntities(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function VideoCard({
  video,
  hrefOverride,
}: {
  video: IVideo;
  hrefOverride: string;
}) {
  const duration = formatDuration(video.duration);
  const description = stripVideoDescription(video.description);
  const title = decodeHtmlEntities(video.title);
  const thumbnailAlt =
    decodeHtmlEntities(video.thumbnail_alt) || decodeHtmlEntities(video.title);

  return (
    <Link
      href={hrefOverride}
      className="group block overflow-hidden rounded-[14px] border border-[#DFDFDF] bg-white shadow-[0px_6px_12px_#0000000D] transition hover:-translate-y-0.5 hover:border-primary hover:shadow-[0px_12px_26px_#00000017]"
    >
      <div className="relative h-44 overflow-hidden bg-secondary md:h-48">
        <ImageComponent
          src={video.thumbnail || undefined}
          alt={thumbnailAlt}
          fill
          sizes="(max-width: 768px) 100vw, 360px"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-secondary/80 via-secondary/10 to-transparent" />
        <span className="absolute inset-0 m-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-primary shadow-[0px_8px_22px_#0000002B] transition group-hover:scale-110">
          <Play className="h-5 w-5 fill-current" />
        </span>
        {duration ? (
          <span className="absolute bottom-3 right-3 rounded bg-secondary/88 px-2 py-1 text-xs font-bold text-white">
            {duration}
          </span>
        ) : null}
      </div>
      <div className="p-4">
        <h3 className="line-clamp-2 text-[17px] font-bold leading-[24px] text-secondary">
          {title}
        </h3>
        {description ? (
          <p className="mt-2 line-clamp-2 text-sm leading-[22px] text-text/75">
            {description}
          </p>
        ) : null}
      </div>
    </Link>
  );
}

export default function CountryVideosPreviewSection({
  locationName,
  href,
  showAction = true,
  videos = [],
  defaultCategorySlug,
}: CountryVideosPreviewSectionProps) {
  if (!videos.length) return null;

  return (
    <section className="custom-container px-4 py-7 md:py-10">
      <SectionHeader
        title={`فيديوهات عقارية في ${locationName}`}
        actionLabel={
          showAction ? `عرض كل الفيديوهات في ${locationName}` : undefined
        }
        actionHref={showAction ? href : undefined}
      />

      <div className="rounded-[16px] border border-[#E6EAF0] bg-white p-4 shadow-[0px_8px_24px_#0000000D] md:p-5">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {videos.slice(0, 4).map((video) => {
            const categorySlug = getVideoCategorySlug(
              video,
              defaultCategorySlug,
            );
            if (!categorySlug && !showAction) return null;

            return (
              <VideoCard
                key={video.id}
                video={video}
                hrefOverride={
                  categorySlug ? `${href}/${categorySlug}/${video.slug}` : href
                }
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
