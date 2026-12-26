import type { BlogPageData } from "@/types/blog";
import SectionHeader from "../shared/SectionHeader";
import BlogPreviewCard from "./BlogPreviewCard";

interface CountryBlogsPreviewSectionProps {
  locationName: string;
  href: string;
  blogs?: BlogPageData[];
}

export default function CountryBlogsPreviewSection({
  locationName,
  href,
  blogs = [],
}: CountryBlogsPreviewSectionProps) {
  if (!blogs.length) return null;

  return (
    <section className="custom-container px-4 py-7 md:py-10">
      <SectionHeader
        title={`Real Estate Blog in ${locationName}`}
        actionLabel={`View all blogs in ${locationName}`}
        actionHref={href}
      />

      <div className="rounded-[16px] border border-[#E6EAF0] bg-white p-4 shadow-[0px_8px_24px_#0000000D] md:p-5">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {blogs.slice(0, 4).map((blog) => {
            if (!blog.main_title_slug) return null;

            return (
              <BlogPreviewCard
                key={blog.id || blog.main_title_slug}
                blog={blog}
                href={`${href}/${blog.main_title_slug}`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
