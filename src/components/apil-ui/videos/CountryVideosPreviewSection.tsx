import type { IVideo } from "@/types/video";
import SectionHeader from "../shared/SectionHeader";
import { VideoCard } from "./CountryVideosPageTemplate";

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
        title={`Real Estate Videos in ${locationName}`}
        actionLabel={
          showAction ? `View all videos in ${locationName}` : undefined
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
