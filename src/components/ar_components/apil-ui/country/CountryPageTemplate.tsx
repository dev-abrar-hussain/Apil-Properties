import type { CountryPageData } from "@/data/ar/countries";
import type { CountryContentBlock } from "@/utils/countryPageFetch";
import type { CountryServicePreviewItem } from "@/types/service";
import type { IVideo } from "@/types/video";
import Breadcrumbs from "../seo/Breadcrumbs";
import FAQSection from "../seo/FAQSection";
import CountryCardGrid from "./CountryCardGrid";
import CountryHeroSection from "./CountryHeroSection";
import CountryIntentSection from "./CountryIntentSection";
import CountryPropertyTypeSection from "./CountryPropertyTypeSection";
import CountryServicesPreviewSection from "./CountryServicesPreviewSection";
import CountrySeoContentSection from "./CountrySeoContentSection";
import ProjectsSection from "../shared/ProjectsSection";
import InvestmentFinderCTA from "../shared/InvestmentFinderCTA";
import CountryVideosPreviewSection from "../videos/CountryVideosPreviewSection";
import CountryQuestionsPreviewSection from "../questions/CountryQuestionsPreviewSection";
import { getCountryDeveloperPreviewCards } from "@/data/ar/developers";
import DeveloperLogoGrid from "../developers/DeveloperLogoGrid";
import { fetchCountryBlogPreviewItems } from "@/data/ar/blogs";
import CountryBlogsPreviewSection from "../blogs/CountryBlogsPreviewSection";
import { ChartsSection } from "@/components/charts";
import { getProjectViewMoreUrl } from "@/utils/relatedListings";
import { prefixArabicPath } from "@/utils/arabicRoutes";
import { fetchCommonListingPropertyTypes } from "@/utils/commonListingContent";
import {
  fetchVideoCategories,
  fetchVideoPreviewItems,
} from "@/utils/countryVideosPageFetch";
import {
  fetchQuestionPreviewItems,
  getQuestionCategorySlug,
  getQuestionRoute,
} from "@/utils/questionsPageFetch";
import { CollectionPageSchema, ItemListSchema } from "../structured-data";
import {
  buildCanonicalUrl,
  formatItemListItems,
  formatProjectsForItemList,
} from "@/utils/structured-data";

interface CountryPageTemplateProps {
  country: CountryPageData & {
    seoContentHtml?: string;
    contentBlocks?: CountryContentBlock[];
    services?: CountryServicePreviewItem[];
  };
  baseUrl?: string;
  projects?: any[];
  servicesHubAvailable?: boolean;
  videosHubAvailable?: boolean;
  questionsHubAvailable?: boolean;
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

function getVideoCategorySlug(video: IVideo, fallback?: string) {
  return video.video_category?.slug || video.category?.slug || fallback;
}

function getVideoDetailUrl(
  video: IVideo,
  countryRoute: string,
  fallbackCategorySlug?: string,
) {
  const categorySlug = getVideoCategorySlug(video, fallbackCategorySlug);

  if (!categorySlug || !video.slug) return "";

  return withTrailingSlash(
    buildCanonicalUrl(`${countryRoute}/videos/${categorySlug}/${video.slug}`),
  );
}

const ARABIC_COUNTRY_NAMES: Record<string, string> = {
  greece: "اليونان",
  uae: "الإمارات",
};

function getArabicCountryName(country: CountryPageData) {
  if (country.shortName) return country.shortName;
  return ARABIC_COUNTRY_NAMES[country.slug] || country.slug;
}

function toArabicHref(href: string) {
  if (!href || href === "#" || href.startsWith("/ar/")) return href;
  return href.startsWith("/") ? `/ar${href}` : `/ar/${href}`;
}

type LocalizableCountryPageData = CountryPageData & {
  seoContentHtml?: string;
  contentBlocks?: CountryContentBlock[];
  services?: CountryServicePreviewItem[];
};

function localizeCountryForArabic<T extends LocalizableCountryPageData>(
  country: T,
): T {
  const countryName = getArabicCountryName(country);

  return {
    ...country,
    countryName: country.countryName || countryName,
    shortName: countryName,
  } as T;
}

export default async function CountryPageTemplate({
  country,
  baseUrl,
  projects = [],
  servicesHubAvailable = false,
  videosHubAvailable = false,
  questionsHubAvailable = false,
}: CountryPageTemplateProps) {
  const localizedCountry = localizeCountryForArabic(country);
  const pageUrl = withTrailingSlash(
    buildCanonicalUrl(localizedCountry.route, baseUrl),
  );
  const siteUrl = buildCanonicalUrl("/", baseUrl);
  const websiteId = `${siteUrl}#website`;
  const [
    propertyTypes,
    videoPreviewResult,
    previewQuestions,
    developerCards,
    previewBlogs,
  ] = await Promise.all([
    fetchCommonListingPropertyTypes({
      context: {
        countrySlug: country.slug,
        transactionType: "sale",
        locale: "ar",
      },
      parentRoute: `${localizedCountry.route}/sale`,
    }),
    Promise.all([
      fetchVideoPreviewItems({
        countrySlug: country.slug,
        perPage: 4,
        locale: "ar",
      }),
      fetchVideoCategories({ countrySlug: country.slug, locale: "ar" }),
    ]),
    fetchQuestionPreviewItems({
      countrySlug: country.slug,
      perPage: 4,
      locale: "ar",
    }),
    getCountryDeveloperPreviewCards(country, "ar"),
    fetchCountryBlogPreviewItems(country.slug, 4, "ar"),
  ]);
  const localizedPropertyTypes = propertyTypes;
  const [previewVideos, videoCategories] = videoPreviewResult;
  const cityItems = formatItemListItems(
    localizedCountry.cities.map((item) => ({
      title: item.title,
      href: item.href,
    })),
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
  }));
  const intentItems = formatItemListItems(
    localizedCountry.intents.map((item) => ({
      title: item.title,
      href: item.href,
    })),
  );
  const propertyTypeItems = formatItemListItems(
    localizedPropertyTypes.map((item) => ({
      title: item.title,
      href: item.href,
    })),
  );
  const featuredProjectItems = formatProjectsForItemList(
    projects.map((project) => ({
      name: project.project_name,
      url: project.slug ? `/ar/projects/${project.slug}` : undefined,
      address: project.address,
      community: project.community_area,
      city: project.city,
      country: project.country || localizedCountry.countryName,
    })),
  ).map((item) => {
    const projectUrl = withTrailingSlash(item.url);

    return {
      name: item.name,
      url: projectUrl,
      address: item.address,
      itemId: `${projectUrl}#residence`,
    };
  });
  const defaultVideoCategorySlug = videoCategories[0]?.slug;
  const videoItems = formatItemListItems(
    previewVideos.slice(0, 4).map((video) => ({
      name: video.title,
      url: getVideoDetailUrl(
        video,
        localizedCountry.route,
        defaultVideoCategorySlug,
      ),
      image: video.thumbnail || undefined,
      uploadDate: video.upload_date || undefined,
    })),
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
  }));
  const questionItems = formatItemListItems(
    previewQuestions.slice(0, 4).map((question) => {
      const categorySlug = getQuestionCategorySlug(question);
      const questionUrl =
        categorySlug && question.slug
          ? toArabicHref(
              getQuestionRoute({
                countrySlug: question.country?.slug || country.slug,
                categorySlug,
                questionSlug: question.slug,
              }),
            )
          : "";

      return {
        name: question.question,
        url: questionUrl,
      };
    }),
  ).map((item) => {
    const questionUrl = withTrailingSlash(item.url);

    return {
      ...item,
      url: questionUrl,
      itemId: `${questionUrl}#question`,
    };
  });
  const serviceItems = formatItemListItems(
    servicesHubAvailable
      ? (country.services || []).map((service) => ({
          title: service.title,
          href: `${country.route}/services/${service.slug}`,
        }))
      : [],
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
  }));
  const developerItems = formatItemListItems(
    developerCards.map((developer) => ({
      title: developer.name,
      href: developer.href,
    })),
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
  }));
  const blogItems = formatItemListItems(
    previewBlogs
      .filter((blog) => blog.main_title_slug)
      .map((blog) => ({
        title: blog.main_title,
        href: `${localizedCountry.route}/blog/${blog.main_title_slug}`,
      })),
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
  }));

  return (
    <main className="mx-auto max-w-[1920px] bg-[#FBFCFE]">
      <CollectionPageSchema
        id={`${localizedCountry.slug}-collectionpage-schema`}
        schemaId={`${pageUrl}#collectionpage`}
        name={localizedCountry.hero.title || localizedCountry.seo.title}
        description={
          localizedCountry.hero.description || localizedCountry.seo.description
        }
        url={pageUrl}
        websiteId={websiteId}
        about={{ "@id": `${pageUrl}#country` }}
        publisher={{ "@id": `${siteUrl}#organization` }}
        mainEntity={{ "@id": `${pageUrl}#featuredprojects` }}
        breadcrumb={{ "@id": `${pageUrl}#breadcrumb` }}
        inLanguage="ar-AE"
      />
      <ItemListSchema
        id={`${localizedCountry.slug}-top-cities-schema`}
        schemaId={`${pageUrl}#topcities`}
        name={`أفضل المدن في ${localizedCountry.shortName}`}
        items={cityItems}
        itemType="city"
      />
      <ItemListSchema
        id={`${localizedCountry.slug}-explore-by-intent-schema`}
        schemaId={`${pageUrl}#intentlist`}
        name="استكشف حسب الهدف"
        items={intentItems}
        itemType="intent"
        itemShape="flat"
      />
      <ItemListSchema
        id={`${localizedCountry.slug}-property-types-schema`}
        schemaId={`${pageUrl}#propertytypes`}
        name="أنواع العقارات"
        items={propertyTypeItems}
        itemType="propertyType"
        itemShape="flat"
      />
      <ItemListSchema
        id={`${localizedCountry.slug}-featured-offplan-projects-schema`}
        schemaId={`${pageUrl}#featuredprojects`}
        name="مشاريع مختارة على الخارطة"
        items={featuredProjectItems}
        itemType="project"
        itemSchemaType="Residence"
      />
      <ItemListSchema
        id={`${localizedCountry.slug}-questions-schema`}
        schemaId={`${pageUrl}#questions`}
        name={`أسئلة عقارية في ${localizedCountry.shortName}`}
        description={`تصفح الأسئلة العقارية وإجابات الخبراء عن ${localizedCountry.shortName}.`}
        items={questionItems}
        itemType="question"
      />
      {videosHubAvailable ? (
        <ItemListSchema
          id={`${localizedCountry.slug}-video-itemlist-schema`}
          schemaId={`${pageUrl}#videos`}
          name={`فيديوهات عقارية في ${localizedCountry.shortName}`}
          items={videoItems}
          itemType="video"
        />
      ) : null}
      <ItemListSchema
        id={`${localizedCountry.slug}-services-schema`}
        schemaId={`${pageUrl}#services`}
        name={`خدمات عقارية في ${localizedCountry.shortName}`}
        items={serviceItems}
        itemType="service"
      />
      {developerItems.length ? (
        <ItemListSchema
          id={`${localizedCountry.slug}-developers-schema`}
          schemaId={`${pageUrl}#developers`}
          name={`مطورو العقارات في ${localizedCountry.shortName}`}
          items={developerItems}
          itemShape="flat"
          itemListOrder="https://schema.org/ItemListOrderAscending"
        />
      ) : null}
      {blogItems.length ? (
        <ItemListSchema
          id={`${localizedCountry.slug}-blogs-schema`}
          schemaId={`${pageUrl}#blogs`}
          name={`مدونة العقارات في ${localizedCountry.shortName}`}
          items={blogItems}
          itemShape="flat"
          itemListOrder="https://schema.org/ItemListOrderAscending"
        />
      ) : null}
      <CountryHeroSection
        countrySlug={localizedCountry.slug}
        countryName={localizedCountry.shortName}
        title={localizedCountry.hero.title}
        description={localizedCountry.hero.description}
        image={localizedCountry.hero.image}
        imageAlt={localizedCountry.hero.imageAlt}
        tabs={localizedCountry.hero.tabs}
      />

      <Breadcrumbs
        items={localizedCountry.breadcrumbs}
        baseUrl={baseUrl}
        schemaId={`${localizedCountry.slug}-breadcrumb-schema`}
        schemaUrl={pageUrl}
      />

      {localizedCountry.cities.length ? (
        <CountryCardGrid
          title={`أفضل المدن في ${localizedCountry.shortName}`}
          items={localizedCountry.cities}
        />
      ) : null}

      <CountryIntentSection
        title="استكشف حسب الهدف"
        items={localizedCountry.intents}
        locationName={localizedCountry.shortName}
      />

      {localizedPropertyTypes.length ? (
        <CountryPropertyTypeSection
          title="استكشف حسب نوع العقار"
          items={localizedPropertyTypes}
        />
      ) : null}

      {developerCards.length ? (
        <DeveloperLogoGrid
          title={`أبرز المطورين في ${localizedCountry.shortName}`}
          actionLabel={`عرض كل المطورين في ${localizedCountry.shortName}`}
          actionHref={`${localizedCountry.route}/developers`}
          developers={developerCards}
        />
      ) : null}

      <CountryBlogsPreviewSection
        locationName={localizedCountry.shortName}
        href={`${localizedCountry.route}/blog`}
        blogs={previewBlogs}
      />

      {servicesHubAvailable ? (
        <CountryServicesPreviewSection
          locationName={localizedCountry.shortName}
          href={`${localizedCountry.route}/services`}
          services={localizedCountry.services}
        />
      ) : null}

      {videosHubAvailable ? (
        <CountryVideosPreviewSection
          locationName={localizedCountry.shortName}
          href={`${localizedCountry.route}/videos`}
          showAction
          videos={previewVideos}
          defaultCategorySlug={defaultVideoCategorySlug}
        />
      ) : null}

      <CountryQuestionsPreviewSection
        locationName={localizedCountry.shortName}
        href={`${localizedCountry.route}/questions`}
        showAction={questionsHubAvailable}
        countrySlug={localizedCountry.slug}
        questions={previewQuestions}
      />

      {projects.length ? (
        <ProjectsSection
          title="مشاريع مختارة على الخارطة"
          actionLabel={`عرض كل المشاريع في ${localizedCountry.shortName}`}
          actionHref={prefixArabicPath(
            getProjectViewMoreUrl({ countrySlug: country.slug, locale: "ar" }),
          )}
          projects={projects}
        />
      ) : null}

      <InvestmentFinderCTA locationName={localizedCountry.shortName} />

      {!localizedCountry.contentBlocks?.some((b) => Boolean((b as any).chartMaster || (b as any).chart_master)) ? (
        <div className="custom-container px-4">
          <ChartsSection
            locale="ar-AE-u-nu-arab"
            id={`country-chart-section-${localizedCountry.slug}`}
            eyebrow="بيانات الدولة"
            chartMasterData={(localizedCountry as any).chart_master_data}
            charts={(localizedCountry as any).chart_masters}
          />
        </div>
      ) : null}

      {localizedCountry.contentBlocks?.length ? (
        <CountrySeoContentSection
          contentBlocks={localizedCountry.contentBlocks}
        />
      ) : localizedCountry.seoContentHtml ? (
        <CountrySeoContentSection
          blocks={localizedCountry.seoBlocks}
          htmlContent={localizedCountry.seoContentHtml}
        />
      ) : null}

      {localizedCountry.faqs.length ? (
        <FAQSection
          faqs={localizedCountry.faqs}
          schemaId={`${localizedCountry.slug}-faq-schema`}
          schemaUrl={pageUrl}
        />
      ) : null}
    </main>
  );
}
