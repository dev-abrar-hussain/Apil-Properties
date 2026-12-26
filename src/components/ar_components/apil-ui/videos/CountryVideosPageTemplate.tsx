import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  Building2,
  ChartNoAxesCombined,
  CircleDollarSign,
  Home,
  MapPinned,
  Newspaper,
  Play,
  Search,
  UserRoundCheck,
} from "lucide-react";
import type { CountryVideosPageData } from "@/utils/countryVideosPageFetch";
import Breadcrumbs from "../seo/Breadcrumbs";
import CategoryServicesPropertiesTabs from "../shared/CategoryServicesPropertiesTabs";
import Pagination from "../shared/Pagination";
import SectionHeader from "../shared/SectionHeader";
import ImageComponent from "@/components/ar_components/ui/ImageComponent";
import type { IVideo } from "@/types/video";
import CountryCardGrid from "../country/CountryCardGrid";
import CountrySeoContentSection from "../country/CountrySeoContentSection";
import { ChartsSection } from "@/components/charts";
import { CollectionPageSchema, ItemListSchema } from "../structured-data";
import {
  buildCanonicalUrl,
  formatItemListItems,
  getArabicVideoCategoryName,
} from "@/utils/structured-data";
import {
  decodeHtmlContentEntities,
  decodeHtmlEntities,
} from "@/utils/htmlEntities";

import {
  appendListingPaginationReference,
  type ListingPaginationSeoState,
} from "@/utils/listingPaginationSeo";

interface CountryVideosPageTemplateProps {
  page: CountryVideosPageData;
  baseUrl?: string;
  paginationSeo?: ListingPaginationSeoState;
}

const fallbackCategories = [
  {
    name: "جولات المجتمعات",
    slug: "community-tours",
    icon: MapPinned,
  },
  {
    name: "جولات العقارات",
    slug: "property-walkthroughs",
    icon: Home,
  },
  {
    name: "مشاريع على الخارطة",
    slug: "off-plan-projects",
    icon: Building2,
  },
  {
    name: "فيديوهات الاستثمار",
    slug: "investment-videos",
    icon: ChartNoAxesCombined,
  },
  {
    name: "أدلة المشترين",
    slug: "buyer-guides",
    icon: BookOpen,
  },
  {
    name: "فيديوهات المطورين",
    slug: "developer-videos",
    icon: UserRoundCheck,
  },
  {
    name: "تحديثات السوق",
    slug: "market-updates",
    icon: Newspaper,
  },
  {
    name: "فيديوهات الخدمات",
    slug: "service-videos",
    icon: CircleDollarSign,
  },
];

function formatDuration(duration?: string | null) {
  if (!duration) return "";

  const parts = duration.split(":");
  if (parts.length === 3 && parts[0] === "00") {
    return `${parts[1]}:${parts[2]}`;
  }

  return duration;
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

function getVideoCategorySlug(video: IVideo) {
  return video.video_category?.slug || video.category?.slug;
}

function getVideoHref(video: IVideo, route?: string) {
  const categorySlug = getVideoCategorySlug(video);
  if (route && categorySlug) return `${route}/${categorySlug}/${video.slug}`;
  if (route) return route;
  const locationRoute = video.country?.slug
    ? `/${video.country.slug}${video.city?.slug ? `/${video.city.slug}` : ""}/videos`
    : "/";
  return categorySlug
    ? `${locationRoute}/${categorySlug}/${video.slug}`
    : locationRoute;
}

function getSchemaVideoHref(video: IVideo, route: string) {
  const categorySlug = getVideoCategorySlug(video);

  if (!categorySlug || !video.slug) return "";

  return `${route}/${categorySlug}/${video.slug}`;
}

function stripVideoDescription(value?: string | null) {
  if (!value) return "";

  return decodeHtmlContentEntities(value)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function VideoCard({
  video,
  hrefBase,
  hrefOverride,
}: {
  video: IVideo;
  hrefBase?: string;
  hrefOverride?: string;
}) {
  const duration = formatDuration(video.duration);
  const href =
    hrefOverride ||
    (hrefBase ? `${hrefBase}/${video.slug}` : getVideoHref(video));
  const description = stripVideoDescription(video.description);
  const title = decodeHtmlEntities(video.title);
  const thumbnailAlt =
    decodeHtmlEntities(video.thumbnail_alt) || decodeHtmlEntities(video.title);

  return (
    <Link
      href={href}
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

export default function CountryVideosPageTemplate({
  page,
  baseUrl,
  paginationSeo,
}: CountryVideosPageTemplateProps) {
  const pageUrl = withTrailingSlash(
    buildCanonicalUrl(paginationSeo?.canonicalRoute || page.route),
  );
  const siteUrl = buildCanonicalUrl("/");
  const websiteId = `${siteUrl}#website`;
  const schemaKey = [page.countrySlug, page.citySlug, "videos"]
    .filter(Boolean)
    .join("-");
  const searchQuery = page.searchQuery?.trim();
  const heroVideo = page.videos[0];
  const heroVideoHref = heroVideo
    ? getVideoHref(heroVideo, page.route)
    : page.route;
  const heroTitle = decodeHtmlEntities(page.hero.title);
  const heroDescription = decodeHtmlEntities(page.hero.description);
  const heroImageAlt = decodeHtmlEntities(page.hero.imageAlt);
  const shortCountryName = decodeHtmlEntities(page.shortCountryName);
  const visibleCategories = page.categories.length
    ? page.categories.map((category, index) => ({
        name: decodeHtmlEntities(category.name),
        slug: category.slug,
        count: category.count,
        Icon: fallbackCategories[index % fallbackCategories.length].icon,
      }))
    : [];
  const cityItems = formatItemListItems(
    (page.cities || []).map((city) => ({
      name: city.title,
      url: city.href,
      image: city.image,
    })),
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
    itemId: `${withTrailingSlash(item.url)}#place`,
  }));
  const categoryItems = formatItemListItems(
    page.categories.map((category) => ({
      name: getArabicVideoCategoryName(category.slug, category.name),
      url: `${page.route}/${category.slug}`,
    })),
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
  }));
  const videoItems = formatItemListItems(
    page.videos.slice(0, 8).map((video) => {
      const schemaHref = getSchemaVideoHref(video, page.route);
      const videoUrl = schemaHref
        ? withTrailingSlash(buildCanonicalUrl(schemaHref))
        : "";

      return {
        name: video.title,
        url: videoUrl,
        description: video.description || undefined,
        image: video.thumbnail || undefined,
        uploadDate: video.upload_date || undefined,
      };
    }),
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
  }));
  const schemaPage = paginationSeo?.page || 1;
  const collectionName = appendListingPaginationReference(
    heroTitle || decodeHtmlEntities(page.seo.title),
    schemaPage,
    "ar",
  );
  const videoListName = appendListingPaginationReference(
    `أحدث الفيديوهات العقارية في ${shortCountryName}`,
    schemaPage,
    "ar",
  );

  return (
    <main className="mx-auto max-w-[1920px] bg-[#FBFCFE]">
      <CollectionPageSchema
        id={`${schemaKey}-collectionpage-schema`}
        schemaId={`${pageUrl}#collectionpage`}
        name={collectionName}
        description={
          heroDescription || decodeHtmlEntities(page.seo.description)
        }
        url={pageUrl}
        websiteId={websiteId}
        publisher={{ "@id": `${siteUrl}#organization` }}
        mainEntity={{ "@id": `${pageUrl}#videos` }}
      />
      <ItemListSchema
        id={`${schemaKey}-cities-schema`}
        schemaId={`${pageUrl}#cities`}
        name={`استكشف فيديوهات ${shortCountryName} حسب المدينة`}
        description={`شاهد فيديوهات APIL Properties لكل مدينة في ${shortCountryName}.`}
        items={cityItems}
        itemType="city"
        itemSchemaType="Place"
      />
      <ItemListSchema
        id={`${schemaKey}-categories-schema`}
        schemaId={`${pageUrl}#videocategories`}
        name="استكشف موضوعات الفيديو العقارية"
        description={`اعثر على فيديوهات عقارية في ${shortCountryName} حسب المجتمع والمشروع وموضوع السوق ورحلة المشتري.`}
        items={categoryItems}
        itemType="intent"
        itemShape="flat"
      />
      <ItemListSchema
        id={`${schemaKey}-list-schema`}
        schemaId={`${pageUrl}#videos`}
        name={videoListName}
        items={videoItems}
        itemType="video"
      />
      <section className="custom-container px-4 pt-4 md:pt-6">
        <div className="relative overflow-hidden rounded-[20px] bg-secondary shadow-[0px_12px_32px_#00000024]">
          <Image
            src={page.hero.image}
            alt={heroImageAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-secondary/96 via-secondary/76 to-secondary/30" />

          <div className="relative z-10 grid min-h-[360px] gap-8 px-5 py-10 md:grid-cols-[minmax(0,1fr)_420px] md:items-center md:px-10 md:py-14 lg:px-12">
            <div className="max-w-[760px] text-white">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-primary md:text-sm">
                فيديوهات APIL العقارية
              </p>
              <h1 className="text-[34px] font-bold leading-[42px] md:text-[54px] md:leading-[62px]">
                {heroTitle}
              </h1>
              {heroDescription ? (
                <p className="mt-4 max-w-[620px] text-[15px] leading-[25px] text-white/90 md:text-[18px] md:leading-[30px]">
                  {heroDescription}
                </p>
              ) : null}

              <form
                action={page.route}
                className="mt-7 flex max-w-[560px] overflow-hidden rounded-lg border border-white/18 bg-white shadow-[0px_10px_26px_#0000001F]"
              >
                <label className="sr-only" htmlFor="country-video-search">
                  ابحث في الفيديوهات
                </label>
                <input
                  id="country-video-search"
                  name="search"
                  defaultValue={searchQuery || ""}
                  placeholder="ابحث حسب المنطقة أو المشروع أو الموضوع..."
                  className="min-w-0 flex-1 px-4 py-3 text-sm font-medium text-secondary outline-none"
                />
                <button
                  type="submit"
                  className="flex w-12 items-center justify-center bg-primary text-white transition hover:bg-secondary"
                  aria-label="البحث في الفيديوهات"
                >
                  <Search className="h-5 w-5" />
                </button>
              </form>
            </div>

            <Link
              href={heroVideoHref}
              className="group hidden overflow-hidden rounded-[16px] border border-white/16 bg-white/10 shadow-[0px_14px_34px_#00000024] backdrop-blur-sm md:block"
            >
              <div className="relative h-[250px] bg-secondary">
                {heroVideo ? (
                  <ImageComponent
                    src={heroVideo.thumbnail || undefined}
                    alt={
                      decodeHtmlEntities(heroVideo.thumbnail_alt) ||
                      decodeHtmlEntities(heroVideo.title)
                    }
                    fill
                    sizes="420px"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <Image
                    src={page.hero.image}
                    alt={heroImageAlt}
                    fill
                    sizes="420px"
                    className="object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-secondary/88 via-secondary/8 to-transparent" />
                <span className="absolute inset-0 m-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-primary shadow-lg transition group-hover:scale-110">
                  <Play className="h-7 w-7 fill-current" />
                </span>
                <div className="absolute bottom-4 left-4 right-4">
                  <h2 className="line-clamp-2 text-[20px] font-bold leading-[26px] text-white">
                    {heroVideo
                      ? decodeHtmlEntities(heroVideo.title)
                      : `استكشف فيديوهات ${shortCountryName}`}
                  </h2>
                  {heroVideo?.duration ? (
                    <p className="mt-1 text-xs font-semibold text-white/75">
                      {formatDuration(heroVideo.duration)}
                    </p>
                  ) : null}
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <Breadcrumbs
        items={page.breadcrumbs}
        baseUrl={baseUrl}
        schemaId={`${schemaKey}-breadcrumb-schema`}
        schemaUrl={pageUrl}
      />

      {page.cities?.length ? (
        <CountryCardGrid
          title={`استكشف فيديوهات ${shortCountryName} حسب المدينة`}
          description={`شاهد فيديوهات APIL Properties لكل مدينة في ${shortCountryName}.`}
          items={page.cities}
        />
      ) : null}

      {visibleCategories.length ? (
        <section className="custom-container px-4 py-8 md:py-12">
          <SectionHeader
            eyebrow="تصفح حسب الفئة"
            title="استكشف موضوعات الفيديو العقارية"
            description={`اعثر على فيديوهات عقارية في ${shortCountryName} حسب المجتمع والمشروع وموضوع السوق ورحلة المشتري.`}
          />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-8">
            {visibleCategories.map(({ name, slug, count, Icon }, index) => (
              <Link
                key={`${slug}-${index}`}
                href={`${page.route}/${slug}`}
                className="group flex min-h-[126px] flex-col items-center justify-center rounded-[12px] border border-[#DFDFDF] bg-white p-3 text-center shadow-[0px_6px_12px_#0000000D] transition hover:-translate-y-0.5 hover:border-primary hover:shadow-[0px_12px_26px_#00000017]"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="mt-3 text-[13px] font-bold leading-[17px] text-secondary">
                  {name}
                </span>
                {typeof count === "number" ? (
                  <span className="mt-1 text-[11px] font-medium text-text/65">
                    {count} {count === 1 ? "فيديو" : "فيديوهات"}
                  </span>
                ) : null}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="custom-container px-4 py-8 md:py-12">
        <SectionHeader
          eyebrow="فيديوهات مختارة"
          title={
            searchQuery
              ? `نتائج البحث عن "${searchQuery}"`
              : `أحدث الفيديوهات العقارية في ${shortCountryName}`
          }
          description={
            searchQuery
              ? `نعرض فيديوهات ${shortCountryName} المطابقة لبحثك.`
              : undefined
          }
        />
        {page.videos.length ? (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {page.videos.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  hrefOverride={getVideoHref(video, page.route)}
                />
              ))}
            </div>
            {page.pagination ? (
              <Pagination
                currentPage={page.pagination.currentPage}
                lastPage={page.pagination.lastPage}
                basePath={page.route}
                queryParams={{ search: searchQuery }}
                navigationMode="document"
              />
            ) : null}
          </>
        ) : (
          <div className="rounded-[16px] border border-[#DFDFDF] bg-white px-5 py-14 text-center shadow-[0px_6px_12px_#0000000D]">
            <p className="text-sm font-semibold text-text/75">
              {searchQuery
                ? `لا توجد فيديوهات مطابقة لـ "${searchQuery}" في ${shortCountryName}.`
                : `لا توجد جولات فيديو متاحة في ${shortCountryName} حاليا.`}
            </p>
          </div>
        )}
      </section>

      <CategoryServicesPropertiesTabs
        locationName={page.citySlug ? page.shortCountryName : page.countryName}
        servicesLocationName={page.countryName}
        propertiesLocationName={
          page.citySlug ? page.shortCountryName : page.countryName
        }
        services={page.services || []}
        properties={page.propertiesPreview || []}
        servicesHref={page.servicesHref || `/${page.countrySlug}/services`}
        propertiesHref={
          page.propertiesHref ||
          `/properties?filter%5Bcountry_slug%5D=${page.countrySlug}`
        }
      />

      {!page.contentBlocks?.some((b) => Boolean((b as any).chartMaster || (b as any).chart_master)) ? (
        <div className="custom-container px-4">
          <ChartsSection
            locale="ar-AE-u-nu-arab"
            id={`${page.countrySlug}-videos-chart-section`}
            eyebrow="بيانات الفيديوهات"
            chartMasterData={(page as any).chart_master_data}
            charts={(page as any).chart_masters}
          />
        </div>
      ) : null}

      {!paginationSeo?.isSecondaryPage ? (
        page.contentBlocks?.length ? (
          <CountrySeoContentSection contentBlocks={page.contentBlocks} />
        ) : page.seoContentHtml ? (
          <CountrySeoContentSection htmlContent={page.seoContentHtml} />
        ) : null
      ) : null}

      <section className="custom-container px-4 pb-10 pt-4 md:pb-16">
        <div className="grid gap-6 rounded-[18px] bg-secondary p-6 text-white shadow-[0px_14px_34px_#00000018] md:grid-cols-[1fr_auto] md:items-center md:p-10">
          <div className="max-w-[760px]">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-primary">
              مكتبة فيديوهات APIL
            </p>
            <h2 className="text-[28px] font-bold leading-[36px] md:text-[38px] md:leading-[46px]">
              شاهد قبل أن تزور
            </h2>
            <p className="mt-3 text-sm leading-[24px] text-white/80 md:text-base md:leading-[28px]">
              قارن المجتمعات وافهم المشاريع وراجع النصائح العقارية قبل إعداد
              قائمتك المختصرة التالية.
            </p>
          </div>
          <Link
            href={`/ar/${page.countrySlug}/contact`}
            className="inline-flex h-12 items-center justify-center rounded-lg bg-primary px-5 text-sm font-bold text-white transition hover:bg-white hover:text-secondary"
          >
            اطلب جولة فيديو
          </Link>
        </div>
      </section>
    </main>
  );
}
