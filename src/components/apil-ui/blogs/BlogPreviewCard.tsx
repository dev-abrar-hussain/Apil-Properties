import Link from "next/link";
import ImageComponent from "@/en_components/ui/ImageComponent";
import type { BlogPageData } from "@/types/blog";
import { stripBlogHtml, truncateBlogText } from "@/data/blogs";

interface BlogPreviewCardProps {
  blog: BlogPageData;
  href: string;
  featured?: boolean;
}

function formatDate(dateString?: string) {
  if (!dateString) return "";

  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function BlogPreviewCard({
  blog,
  href,
  featured = false,
}: BlogPreviewCardProps) {
  return (
    <Link
      href={href}
      className="group flex h-full flex-col overflow-hidden rounded-[16px] border border-[#E6EAF0] bg-white shadow-[0px_8px_24px_#0000000D] transition hover:-translate-y-1 hover:border-primary hover:shadow-[0px_18px_36px_#00000014]"
    >
      <div className={featured ? "relative h-[280px]" : "relative h-[220px]"}>
        <ImageComponent
          src={blog.main_image || "images/property-dummy-img.jpeg"}
          alt={blog.main_img_alt || blog.main_title || "APIL Properties blog"}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          width={featured ? 1200 : 768}
          height={featured ? 675 : 432}
          sizes={
            featured
              ? "(max-width: 1024px) 100vw, 50vw"
              : "(max-width: 768px) 100vw, 25vw"
          }
          quality={65}
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="mb-3 text-[13px] font-semibold text-text/60">
          {blog.author_name || "APIL Properties"}
          {formatDate(blog.publish_date)
            ? ` | ${formatDate(blog.publish_date)}`
            : ""}
        </p>
        <h3
          className={
            featured
              ? "line-clamp-2 text-[26px] font-bold leading-[34px] text-secondary"
              : "line-clamp-2 text-[20px] font-bold leading-[27px] text-secondary"
          }
        >
          {blog.main_title}
        </h3>
        <p className="mt-3 line-clamp-3 text-[15px] leading-[24px] text-text/70">
          {truncateBlogText(
            stripBlogHtml(blog.main_description),
            featured ? 190 : 135,
          )}
        </p>
        <span className="mt-5 inline-flex text-[15px] font-bold text-primary">
          Read full story
        </span>
      </div>
    </Link>
  );
}
