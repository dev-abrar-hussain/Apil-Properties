import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import ImageComponent from "@/components/ar_components/ui/ImageComponent";
import AuthorBox from "@/components/ar_components/author/AuthorBox";
import { TickIcon } from "../../../../app/(arabic)/ar/properties/_components/icons";
import BlogSchema from "../../../../app/(arabic)/ar/schema/Artical";
import AuthorSchema from "../../../../app/(arabic)/ar/schema/Person";
import type { CountryBlogDetailPageData } from "@/data/ar/blogs";
import { stripBlogHtml } from "@/data/ar/blogs";
import Breadcrumbs from "../seo/Breadcrumbs";
import { buildCanonicalUrl } from "@/utils/structured-data";
import { BlogChartsSection } from "../charts";
import { formatArabicDate } from "@/utils/arabicFormat";

const DeferredButtonCta = dynamic(
  () => import("@/components/ar_components/inquiry/popups/ButtonCta"),
  {
    loading: () => (
      <div className="my-6 h-[52px] w-full rounded-md bg-primary/10" />
    ),
  },
);
const DeferredPropertyListings = dynamic<{
  properties: NonNullable<CountryBlogDetailPageData["blog"]["properties"]>;
  locationName?: string;
}>(
  () =>
    import("./PropertyListings").then(
      (module) => ({
        default: module.PropertyListings,
      }),
    ),
  {
    loading: () => <div className="mt-6 min-h-[420px]" />,
  },
);
const DeferredProjectListings = dynamic<{
  projects: NonNullable<CountryBlogDetailPageData["blog"]["projects"]>;
  locationName?: string;
}>(
  () =>
    import("./ProjectListings").then(
      (module) => ({
        default: module.ProjectListings,
      }),
    ),
  {
    loading: () => <div className="mt-6 min-h-[420px]" />,
  },
);

interface CountryBlogDetailPageTemplateProps {
  page: CountryBlogDetailPageData;
  baseUrl?: string;
}

function withTrailingSlash(url: string) {
  if (!url) return url;
  const [withoutHash, hash = ""] = url.split("#");
  const [withoutQuery, query = ""] = withoutHash.split("?");
  const cleanPath =
    withoutQuery !== "/" && withoutQuery !== "/ar" && withoutQuery.endsWith("/")
      ? withoutQuery.replace(/\/+$/, "")
      : withoutQuery;
  return `${cleanPath}${query ? `?${query}` : ""}${hash ? `#${hash}` : ""}`;
}

function getImageUrl(path?: string | null) {
  if (!path)
    return `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/assets/images/Group 43213.png`;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;

  return `${process.env.NEXT_PUBLIC_IMG_URL}/${path}`;
}

function LatestArticles({ page }: { page: CountryBlogDetailPageData }) {
  if (!page.latestBlogs.length) return null;

  return (
    <div className="rounded-2xl bg-[#1EA5D8] p-4 text-white">
      <h2 className="mb-[8px] text-[22px] font-bold uppercase leading-[26px]">
        أحدث المقالات
      </h2>
      <ul className="max-h-[80vh] overflow-y-auto">
        {page.latestBlogs.map((article) => {
          if (!article.main_title_slug) return null;

          return (
            <li
              className="ml-4 list-disc"
              key={article.id || article.main_title_slug}
            >
              <Link
                href={`${page.countrySlug ? `/ar/${page.countrySlug}` : "/ar"}/blog/${article.main_title_slug}`}
              >
                <h3 className="pb-2 text-[15px] leading-[22px]">
                  {article.main_title}
                </h3>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function RelatedPosts({ page }: { page: CountryBlogDetailPageData }) {
  const related = page.allBlogs
    .filter((item) => item.main_title_slug !== page.blog.main_title_slug)
    .slice(0, 3);

  if (!related.length) return null;

  return (
    <div className="custom-container">
      <h2 className="mb-8 text-[40px] font-bold leading-[48px]">
        مقالات ذات صلة
      </h2>
      <div className="grid gap-6 sm:grid-cols-1 lg:grid-cols-3">
        {related.map((post) => {
          if (!post.main_title_slug) return null;

          return (
            <div
              key={post.id || post.main_title_slug}
              className="overflow-hidden rounded-lg bg-white shadow-md"
            >
              <ImageComponent
                src={post.main_image || "images/property-dummy-img.jpeg"}
                alt={post.main_img_alt || ""}
                className="h-48 w-full object-cover"
                width={768}
                height={432}
                sizes="(max-width: 1024px) 100vw, 33vw"
              />
              <div className="p-4">
                <h3 className="mb-2 line-clamp-2 text-[22px] font-bold leading-[28px]">
                  {post.main_title}
                </h3>
                <div className="mb-3 text-sm text-gray-500">
                  <Link href="/ar/author" className="font-bold">
                    {post.author_name}
                  </Link>{" "}
                  | {formatArabicDate(post.publish_date)}
                </div>
                <p className="mb-4 line-clamp-5 min-h-[116px] text-[16px]">
                  {stripBlogHtml(post.main_description)}
                </p>
                <Link
                  href={`/ar/${page.countrySlug}/blog/${post.main_title_slug}`}
                  className="mt-4 block w-[160px] whitespace-nowrap rounded-md border border-primary px-[31px] py-[11px] text-[14px] font-bold leading-[17px] text-primary hover:bg-primary hover:text-white"
                >
                  اقرأ المقال كاملا
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function CountryBlogDetailPageTemplate({
  page,
  baseUrl,
}: CountryBlogDetailPageTemplateProps) {
  const blog = page.blog;
  const pageUrl = withTrailingSlash(buildCanonicalUrl(page.route));
  const authorData = {
    name: blog.author_name && blog.author_name !== "Adil Raza Khan" ? blog.author_name : "عادل رضا خان",
    imageUrl: "/assets/images/author.jpg",
    bio: "عادل رضا خان هو خبير عقاري دولي يمتلك أكثر من 13 عاماً من الخبرة في سوق العقارات العالمي. بصفته رئيس مجلس إدارة APIL Properties، يتخصص في العقارات السكنية والتجارية وعلى الخارطة وإعادة البيع والاستثمار عبر أبرز الأسواق العقارية. تشمل خبرته استراتيجيات الاستثمار العقاري، وتحليل عائد الاستثمار، وفرص الإقامة الذهبية. ساعد عادل مئات المشترين والمستثمرين على اتخاذ قرارات مدروسة، ويشارك بانتظام أدلة الخبراء ورؤى السوق والنصائح الاستثمارية، مما أكسبه تقدير كصوت موثوق به في العقارات الدولية.",
    authorPageUrl: "/ar/author",
    socialLinks: {
      twitter: "https://x.com/ApilProperties",
      linkedin: "https://www.linkedin.com/in/adil-raza-khan-ail/",
    },
  };
  const sections = blog.other_page_content || [];
  const midPoint = Math.ceil(sections.length / 2);
  const firstHalf = sections.slice(0, midPoint);
  const secondHalf = sections.slice(midPoint);
  const blogImage = getImageUrl(blog.main_image);
  const hasSectionCharts = sections.some((s: any) => {
    const cm = s?.chart_master || s?.chartMaster;
    return cm && ((cm.slugs && cm.slugs.length > 0) || (cm.charts && cm.charts.length > 0) || cm.slug || cm.title);
  });

  const renderSectionChart = (post: any) => {
    const cm = post?.chart_master || post?.chartMaster;
    if (!cm) return null;
    const sectionCharts = cm.slugs || cm.charts || (cm.slug ? [cm] : []);
    if (!sectionCharts.length && !cm.title) return null;

    return (
      <div className="my-6 w-full">
        <BlogChartsSection
          chartMasterData={{
            title: cm.title,
            description: cm.description,
          }}
          charts={sectionCharts}
        />
      </div>
    );
  };

  return (
    <main className="mx-auto max-w-[1920px] bg-white">
      <BlogSchema
        url={pageUrl}
        headline={blog.main_title || "مدونة APIL Properties"}
        datePublished={blog.created_at || blog.publish_date || ""}
        dateModified={
          blog.modified_date || blog.created_at || blog.publish_date || ""
        }
        description={
          blog.seo_data?.meta_description ||
          stripBlogHtml(blog.main_description)
        }
        image={{
          url: blogImage,
          width: 2560,
          height: 816,
        }}
      />
      <AuthorSchema />

      <Breadcrumbs
        items={page.breadcrumbs}
        baseUrl={baseUrl}
        schemaId={`${page.countrySlug}-${blog.id || blog.main_title_slug}-blog-breadcrumb-schema`}
        schemaUrl={pageUrl}
      />

      <div className="overflow-hidden bg-white shadow-md">
        <div className="relative h-[300px]">
          <Image
            src="/assets/images/Group 43213.png"
            alt="خلفية المدونة"
            className="absolute inset-0 h-full w-full object-cover"
            width={1400}
            height={300}
            priority
            fetchPriority="high"
            sizes="100vw"
            quality={65}
          />
          <div className="custom-container relative z-10 flex h-full items-start pt-[40px]">
            <div>
              <h1 className="text-[24px] font-bold leading-[32px] text-white md:text-[40px] md:leading-[48px]">
                {blog.main_title}
              </h1>
              <p className="py-[10px] text-[14px] leading-[20px] text-white">
                <Link href="/ar/author" className="font-bold">
                  {blog.author_name}
                </Link>{" "}
                | {formatArabicDate(blog.publish_date)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="custom-container relative mt-[-100px]">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="sm:block lg:col-span-2 lg:row-span-2 lg:flex">
            <article className="sm:w-full lg:w-[70%]">
              <ImageComponent
                src={blog.main_image}
                alt={blog.main_img_alt || ""}
                className="h-[360px] w-full rounded-2xl object-fill"
                width={840}
                height={360}
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 70vw"
              />
              <div
                className="rich-editor-content mb-8 mt-3 text-[16px] leading-[24px]"
                dangerouslySetInnerHTML={{
                  __html: blog.main_description || "",
                }}
              />

              {blog.main_highlight_text ? (
                <div className="my-[30px]">
                  <div className="w-full rounded-lg bg-[#E7632B] p-[18px]">
                    <blockquote className="relative">
                      <div className="absolute left-0 top-0 h-full w-1 rounded-full bg-white" />
                      <p className="pl-6 text-[24px] italic leading-[32px] text-white lg:text-[32px] lg:leading-[42px]">
                        {blog.main_highlight_text}
                      </p>
                    </blockquote>
                  </div>
                </div>
              ) : null}

              <DeferredButtonCta
                btn_text="تحدث إلى خبير عقاري"
                form_title="اطلب استشارة مجانية مع خبرائنا"
                source={blog.main_title || "blog"}
              />

              {sections.length ? (
                <div className="mb-5 mt-5">
                  <div className="w-full rounded-lg bg-[#F9F9F9] p-6">
                    <h2 className="mb-4 text-[30px] font-black leading-[36px] text-black">
                      جدول المحتويات
                    </h2>
                    <ul>
                      {sections.map((item, index) => (
                        <li key={index} className="flex items-start">
                          <span className="mr-2 text-gray-400">-</span>
                          <a
                            href={`#section-${index}`}
                            className="cursor-pointer text-[15px] leading-[26px] text-[#0D183C] hover:text-primary"
                          >
                            {item.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : null}

              {blog.projects?.length ? (
                <div className="mt-6">
                  <DeferredProjectListings
                    projects={blog.projects}
                    locationName={page.countryName || page.shortCountryName}
                  />
                </div>
              ) : null}

              {firstHalf.map((post, index) => (
                <section
                  className="mx-auto mb-10 w-full scroll-mt-24"
                  key={index}
                  id={`section-${index}`}
                >
                  {post.image_name ? (
                    <div className="relative overflow-hidden rounded-xl">
                      <ImageComponent
                        src={post.image_name}
                        alt={post.img_alt || ""}
                        className="h-[360px] w-full rounded-2xl object-fill"
                        width={840}
                        height={360}
                        sizes="(max-width: 1024px) 100vw, 70vw"
                      />
                    </div>
                  ) : null}
                  <div className="space-y-3">
                    {post.title ? (
                      <h2 className="mt-[30px] text-[30px] font-black leading-[36px]">
                        {post.title}
                      </h2>
                    ) : null}
                    {post.description ? (
                      <div
                        className="rich-editor-content text-[16px] leading-[24px]"
                        dangerouslySetInnerHTML={{
                          __html: post.description,
                        }}
                      />
                    ) : null}
                    <div className="space-y-4">
                      {post.bullet_lists?.map((item, bIndex) => (
                        <div
                          className="flex items-start space-x-3 py-2"
                          key={bIndex}
                        >
                          <div className="mt-1 flex-shrink-0">
                            <TickIcon />
                          </div>
                          <div
                            className="rich-editor-content text-[16px] leading-[24px]"
                            dangerouslySetInnerHTML={{ __html: item || "" }}
                          />
                        </div>
                      ))}
                    </div>
                    {renderSectionChart(post)}
                  </div>
                </section>
              ))}

              {!hasSectionCharts && blog.chart_masters?.length ? (
                <BlogChartsSection
                  chartMasterData={blog.chart_master_data}
                  charts={blog.chart_masters}
                />
              ) : null}

              {blog.properties?.length ? (
                <DeferredPropertyListings
                  properties={blog.properties}
                  locationName={page.countryName || page.shortCountryName}
                />
              ) : null}

              {secondHalf.map((post, index) => {
                const sectionIndex = midPoint + index;

                return (
                  <section
                    className="mx-auto mb-10 w-full scroll-mt-24"
                    key={sectionIndex}
                    id={`section-${sectionIndex}`}
                  >
                    {post.image_name ? (
                      <div className="relative overflow-hidden rounded-xl">
                        <ImageComponent
                          src={post.image_name}
                          alt={post.img_alt || ""}
                          className="h-[360px] w-full rounded-2xl object-fill"
                          width={840}
                          height={360}
                          sizes="(max-width: 1024px) 100vw, 70vw"
                        />
                      </div>
                    ) : null}
                    <div className="space-y-3">
                      {post.title ? (
                        <h2 className="mt-[30px] text-[30px] font-black leading-[36px]">
                          {post.title}
                        </h2>
                      ) : null}
                      {post.description ? (
                        <div
                          className="rich-editor-content text-[16px] leading-[24px]"
                          dangerouslySetInnerHTML={{
                            __html: post.description,
                          }}
                        />
                      ) : null}
                      <div className="space-y-4">
                        {post.bullet_lists?.map((item, bIndex) => (
                          <div
                            className="flex items-start space-x-3 py-2"
                            key={bIndex}
                          >
                            <div className="mt-1 flex-shrink-0">
                              <TickIcon />
                            </div>
                            <div
                              className="rich-editor-content text-[16px] leading-[24px]"
                              dangerouslySetInnerHTML={{ __html: item || "" }}
                            />
                          </div>
                        ))}
                      </div>
                      {renderSectionChart(post)}
                    </div>
                  </section>
                );
              })}

              <DeferredButtonCta
                btn_text="احسب عائد استثمارك"
                form_title="احسب عوائد استثمارك العقاري"
                source={blog.main_title || "blog"}
              />

              <AuthorBox data={authorData} />
            </article>

            <aside className="mx-auto sm:w-full lg:w-[30%] lg:pl-[30px]">
              <div className="sticky top-20 mt-4">
                <LatestArticles page={page} />
                <div className="mt-4 overflow-hidden rounded-[20px] border border-[#E8D7A5] bg-gradient-to-br from-[#FFF9E8] via-white to-[#F4F8FF] p-5 shadow-[0_14px_32px_rgba(13,24,60,0.08)]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B28B2A]">
                    مساعد الاستثمار
                  </p>
                  <h3 className="mt-2 text-[20px] font-bold leading-[26px] text-[#0D183C]">
                    اعثر على أفضل فرصة استثمارية مناسبة لك في دبي
                  </h3>
                  <p className="mt-2 text-[14px] leading-[22px] text-[#4B5563]">
                    استخدم الفلاتر الذكية لاكتشاف مشاريع دبي المناسبة لأهدافك
                    الاستثمارية.
                  </p>
                  <Link
                    href="/ar/best-project"
                    className="mt-4 inline-flex w-full items-center justify-center rounded-[12px] bg-[#C5A542] px-4 py-3 text-[15px] font-semibold text-white shadow-sm transition hover:brightness-95"
                  >
                    جرّب مساعد الاستثمار
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>

      <div className="custom-container mx-auto w-full py-10">
        <div className="h-[2px] w-full border-t border-[#CCCCCC]" />
        <div className="h-[1px]" />
        <div className="h-[2px] w-full border-t border-[#CCCCCC]" />
      </div>

      <div className="mb-20">
        <RelatedPosts page={page} />
      </div>
    </main>
  );
}
