import Link from "next/link";
import type { CountryVideoCategoryPageData } from "@/utils/countryVideosPageFetch";
import { ChartsSection } from "@/components/charts";
import Breadcrumbs from "../seo/Breadcrumbs";
import FAQSection from "../seo/FAQSection";
import CountrySeoContentSection from "../country/CountrySeoContentSection";
import PageHeroSection from "../shared/PageHeroSection";
import CategoryServicesPropertiesTabs from "../shared/CategoryServicesPropertiesTabs";
import Pagination from "../shared/Pagination";
import SectionHeader from "../shared/SectionHeader";
import { VideoCard } from "./CountryVideosPageTemplate";
import {
  CollectionPageSchema,
  ItemListSchema,
} from "../structured-data";
import {
  buildCanonicalUrl,
  formatItemListItems,
} from "@/utils/structured-data";
import {
  appendListingPaginationReference,
  type ListingPaginationSeoState,
} from "@/utils/listingPaginationSeo";

interface CountryVideoCategoryPageTemplateProps {
  page: CountryVideoCategoryPageData;
  baseUrl?: string;
  paginationSeo?: ListingPaginationSeoState;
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

export default function CountryVideoCategoryPageTemplate({
  page,
  baseUrl,
  paginationSeo,
}: CountryVideoCategoryPageTemplateProps) {
  const pageUrl = withTrailingSlash(
    buildCanonicalUrl(paginationSeo?.canonicalRoute || page.route),
  );
  const siteUrl = buildCanonicalUrl("/");
  const websiteId = `${siteUrl}#website`;
  const schemaKey = [
    page.countrySlug,
    page.citySlug,
    page.category.slug,
    "videos",
  ]
    .filter(Boolean)
    .join("-");
  const videoItems = formatItemListItems(
    page.videos.map((video) => {
      const videoUrl = withTrailingSlash(
        buildCanonicalUrl(`${page.route}/${video.slug}`),
      );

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
  const schemaDescription =
    paginationSeo?.heroDescription ||
    page.hero.description ||
    page.seo.description;
  const collectionName = appendListingPaginationReference(
    page.hero.title || page.seo.title,
    schemaPage,
    "en",
  );
  const videoListName = appendListingPaginationReference(
    page.hero.title || page.category.name,
    schemaPage,
    "en",
  );

  return (
    <main className="mx-auto max-w-[1920px] bg-[#FBFCFE]">
      <CollectionPageSchema
        id={`${schemaKey}-collectionpage-schema`}
        schemaId={`${pageUrl}#collectionpage`}
        name={collectionName}
        description={schemaDescription}
        url={pageUrl}
        websiteId={websiteId}
        publisher={{ "@id": `${siteUrl}#organization` }}
        mainEntity={{ "@id": `${pageUrl}#videos` }}
      />
      <ItemListSchema
        id={`${schemaKey}-video-list-schema`}
        schemaId={`${pageUrl}#videos`}
        name={videoListName}
        items={videoItems}
        itemType="video"
      />
      <PageHeroSection
        title={page.hero.title}
        description={page.hero.description}
        image={page.hero.image}
        imageAlt={page.hero.imageAlt}
      />

      <Breadcrumbs
        items={page.breadcrumbs}
        baseUrl={baseUrl}
        schemaId={`${schemaKey}-breadcrumb-schema`}
        schemaUrl={pageUrl}
      />

      <section className="custom-container px-4 py-8 md:py-12">
        <SectionHeader
          eyebrow="Video Category"
          title={page.category.name}
          description={`Browse the latest ${page.category.name.toLowerCase()} from APIL Properties for ${page.shortCountryName}.`}
        />

        {page.videos.length ? (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {page.videos.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  hrefBase={page.route}
                />
              ))}
            </div>
            {page.pagination ? (
              <Pagination
                currentPage={page.pagination.currentPage}
                lastPage={page.pagination.lastPage}
                basePath={page.route}
                navigationMode="document"
              />
            ) : null}
          </>
        ) : (
          <div className="rounded-[16px] border border-[#DFDFDF] bg-white px-5 py-14 text-center shadow-[0px_6px_12px_#0000000D]">
            <p className="text-sm font-semibold text-text/75">
              No {page.category.name.toLowerCase()} are available right now.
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

      {!paginationSeo?.isSecondaryPage ? (
        page.contentBlocks?.length ? (
          <CountrySeoContentSection contentBlocks={page.contentBlocks} />
        ) : page.seoContentHtml ? (
          <CountrySeoContentSection htmlContent={page.seoContentHtml} />
        ) : null
      ) : null}

      {!page.contentBlocks?.some((b) => Boolean((b as any).chartMaster || (b as any).chart_master)) ? (
        <div className="custom-container px-4">
          <ChartsSection
            id={`${page.countrySlug}-${page.citySlug || "country"}-${page.category.slug}-videos-chart-section`}
            eyebrow="Video Category Data"
            chartMasterData={page.chart_master_data}
            charts={page.chart_masters}
          />
        </div>
      ) : null}

      {!paginationSeo?.isSecondaryPage && page.faqs.length ? (
        <FAQSection
          faqs={page.faqs}
          schemaId={`${schemaKey}-faq-schema`}
          schemaUrl={pageUrl}
        />
      ) : null}

      <section className="custom-container px-4 pb-10 pt-4 md:pb-16">
        <div className="grid gap-6 rounded-[18px] border border-[#DFDFDF] bg-white p-6 shadow-[0px_8px_24px_#0000000D] md:grid-cols-[1fr_auto] md:items-center md:p-8">
          <div className="max-w-[760px]">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.08em] text-primary">
              Need a Closer Look?
            </p>
            <h2 className="text-[26px] font-bold leading-[34px] text-black md:text-[36px] md:leading-[44px]">
              Plan Your Next Property Shortlist With APIL
            </h2>
            <p className="mt-3 text-sm leading-[24px] text-text/80 md:text-base md:leading-[28px]">
              Our advisors can help you compare videos, communities and
              investment options before you book a visit.
            </p>
          </div>
          <Link
            href={`/${page.countrySlug}/contact`}
            className="inline-flex h-12 items-center justify-center rounded-lg bg-primary px-5 text-sm font-bold text-white transition hover:bg-secondary"
          >
            Talk to an Advisor
          </Link>
        </div>
      </section>

    </main>
  );
}
