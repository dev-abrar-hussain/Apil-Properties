import type { CountryPageData } from "@/data/countries";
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
import PropertyCommunitiesFooterSection from "../shared/PropertyCommunitiesFooterSection";
import { fetchPropertyCommunitiesData } from "@/utils/propertyCommunitiesFetch";
import { getCountryDeveloperPreviewCards } from "@/data/developers";
import DeveloperLogoGrid from "../developers/DeveloperLogoGrid";
import { fetchCountryBlogPreviewItems } from "@/data/blogs";
import CountryBlogsPreviewSection from "../blogs/CountryBlogsPreviewSection";
import { ChartsSection } from "@/components/charts";
import { getProjectViewMoreUrl } from "@/utils/relatedListings";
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

export default async function CountryPageTemplate({
  country,
  baseUrl,
  projects = [],
  servicesHubAvailable = false,
  videosHubAvailable = false,
  questionsHubAvailable = false,
}: CountryPageTemplateProps) {
  const showFooterCommunities = false;
  const propertyCommunitiesData = showFooterCommunities
    ? await fetchPropertyCommunitiesData({
        countrySlug: country.slug,
        locationName: country.shortName,
      })
    : null;

  const pageUrl = withTrailingSlash(buildCanonicalUrl(country.route, baseUrl));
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
      },
      parentRoute: `${country.route}/sale`,
    }),
    Promise.all([
      fetchVideoPreviewItems({ countrySlug: country.slug, perPage: 4 }),
      fetchVideoCategories({ countrySlug: country.slug }),
    ]),
    fetchQuestionPreviewItems({ countrySlug: country.slug, perPage: 4 }),
    getCountryDeveloperPreviewCards(country),
    fetchCountryBlogPreviewItems(country.slug, 4),
  ]);
  const [previewVideos, videoCategories] = videoPreviewResult;
  const cityItems = formatItemListItems(
    country.cities.map((item) => ({
      title: item.title,
      href: item.href,
    })),
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
  }));
  const intentItems = formatItemListItems(
    country.intents.map((item) => ({
      title: item.title,
      href: item.href,
    })),
  );
  const propertyTypeItems = formatItemListItems(
    propertyTypes.map((item) => ({
      title: item.title,
      href: item.href,
    })),
  );
  const featuredProjectItems = formatProjectsForItemList(
    projects.map((project) => ({
      name: project.project_name,
      url: project.slug ? `/projects/${project.slug}` : undefined,
      address: project.address,
      community: project.community_area,
      city: project.city,
      country: project.country || country.countryName,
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
      url: getVideoDetailUrl(video, country.route, defaultVideoCategorySlug),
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
          ? getQuestionRoute({
              countrySlug: question.country?.slug || country.slug,
              categorySlug,
              questionSlug: question.slug,
            })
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
        href: `${country.route}/blog/${blog.main_title_slug}`,
      })),
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
  }));

  return (
    <main className="mx-auto max-w-[1920px] bg-[#FBFCFE]">
      <CollectionPageSchema
        id={`${country.slug}-collectionpage-schema`}
        schemaId={`${pageUrl}#collectionpage`}
        name={country.hero.title || country.seo.title}
        description={country.hero.description || country.seo.description}
        url={pageUrl}
        websiteId={websiteId}
        about={{ "@id": `${pageUrl}#country` }}
        publisher={{ "@id": `${siteUrl}#organization` }}
        mainEntity={{ "@id": `${pageUrl}#featuredprojects` }}
        breadcrumb={{ "@id": `${pageUrl}#breadcrumb` }}
        inLanguage="en-AE"
      />
      <ItemListSchema
        id={`${country.slug}-top-cities-schema`}
        schemaId={`${pageUrl}#topcities`}
        name={`Top Cities in ${country.shortName}`}
        items={cityItems}
        itemType="city"
      />
      <ItemListSchema
        id={`${country.slug}-explore-by-intent-schema`}
        schemaId={`${pageUrl}#intentlist`}
        name="Explore by Intent"
        items={intentItems}
        itemType="intent"
        itemShape="flat"
      />
      <ItemListSchema
        id={`${country.slug}-property-types-schema`}
        schemaId={`${pageUrl}#propertytypes`}
        name="Property Types"
        items={propertyTypeItems}
        itemType="propertyType"
        itemShape="flat"
      />
      <ItemListSchema
        id={`${country.slug}-featured-offplan-projects-schema`}
        schemaId={`${pageUrl}#featuredprojects`}
        name="Featured Off-Plan Projects"
        items={featuredProjectItems}
        itemType="project"
        itemSchemaType="Residence"
      />
      <ItemListSchema
        id={`${country.slug}-questions-schema`}
        schemaId={`${pageUrl}#questions`}
        name={`Real Estate Questions in ${country.shortName}`}
        description={`Browse real estate questions and expert answers for ${country.shortName}.`}
        items={questionItems}
        itemType="question"
      />
      {videosHubAvailable ? (
        <ItemListSchema
          id={`${country.slug}-video-itemlist-schema`}
          schemaId={`${pageUrl}#videos`}
          name={`Real Estate Videos in ${country.shortName}`}
          items={videoItems}
          itemType="video"
        />
      ) : null}
      <ItemListSchema
        id={`${country.slug}-services-schema`}
        schemaId={`${pageUrl}#services`}
        name={`Real Estate Services in ${country.shortName}`}
        items={serviceItems}
        itemType="service"
      />
      {developerItems.length ? (
        <ItemListSchema
          id={`${country.slug}-developers-schema`}
          schemaId={`${pageUrl}#developers`}
          name={`Real Estate Developers in ${country.shortName}`}
          items={developerItems}
          itemShape="flat"
          itemListOrder="https://schema.org/ItemListOrderAscending"
        />
      ) : null}
      {blogItems.length ? (
        <ItemListSchema
          id={`${country.slug}-blogs-schema`}
          schemaId={`${pageUrl}#blogs`}
          name={`Real Estate Blog in ${country.shortName}`}
          items={blogItems}
          itemShape="flat"
          itemListOrder="https://schema.org/ItemListOrderAscending"
        />
      ) : null}
      <CountryHeroSection
        countrySlug={country.slug}
        countryName={country.shortName}
        title={country.hero.title}
        description={country.hero.description}
        image={country.hero.image}
        imageAlt={country.hero.imageAlt}
        tabs={country.hero.tabs}
      />

      <Breadcrumbs
        items={country.breadcrumbs}
        baseUrl={baseUrl}
        schemaId={`${country.slug}-breadcrumb-schema`}
        schemaUrl={pageUrl}
      />

      {country.cities.length ? (
        <CountryCardGrid
          title={`Top Cities in ${country.shortName}`}
          items={country.cities}
        />
      ) : null}

      <CountryIntentSection
        title="Explore by Intent"
        items={country.intents}
        locationName={country.shortName}
      />

      {propertyTypes.length ? (
        <CountryPropertyTypeSection
          title="Explore by Property Type"
          items={propertyTypes}
        />
      ) : null}

      {developerCards.length ? (
        <DeveloperLogoGrid
          title={`Top Developers in ${country.shortName}`}
          actionLabel={`View all developers in ${country.shortName}`}
          actionHref={`${country.route}/developers`}
          developers={developerCards}
        />
      ) : null}

      <CountryBlogsPreviewSection
        locationName={country.shortName}
        href={`${country.route}/blog`}
        blogs={previewBlogs}
      />

      {servicesHubAvailable ? (
        <CountryServicesPreviewSection
          locationName={country.shortName}
          href={`${country.route}/services`}
          services={country.services}
        />
      ) : null}

      {videosHubAvailable ? (
        <CountryVideosPreviewSection
          locationName={country.shortName}
          href={`${country.route}/videos`}
          showAction
          videos={previewVideos}
          defaultCategorySlug={defaultVideoCategorySlug}
        />
      ) : null}

      <CountryQuestionsPreviewSection
        locationName={country.shortName}
        href={`${country.route}/questions`}
        showAction={questionsHubAvailable}
        countrySlug={country.slug}
        questions={previewQuestions}
      />

      <ProjectsSection
        title="Featured Off-Plan Projects"
        actionLabel={`View all projects in ${country.shortName}`}
        actionHref={getProjectViewMoreUrl({ countrySlug: country.slug })}
        projects={projects}
      />

      <InvestmentFinderCTA locationName={country.shortName} />

      {!country.contentBlocks?.some((b) => Boolean((b as any).chartMaster || (b as any).chart_master)) ? (
        <div className="custom-container px-4">
          <ChartsSection
            id={`country-chart-section-${country.slug}`}
            eyebrow="Country Data"
            chartMasterData={country.chart_master_data}
            charts={country.chart_masters}
          />
        </div>
      ) : null}

      {country.contentBlocks?.length ? (
        <CountrySeoContentSection contentBlocks={country.contentBlocks} />
      ) : country.seoContentHtml ? (
        <CountrySeoContentSection
          blocks={country.seoBlocks}
          htmlContent={country.seoContentHtml}
        />
      ) : null}

      {country.faqs.length ? (
        <FAQSection
          faqs={country.faqs}
          schemaId={`${country.slug}-faq-schema`}
          schemaUrl={pageUrl}
        />
      ) : null}

      <PropertyCommunitiesFooterSection
        data={propertyCommunitiesData}
        context={{
          countrySlug: country.slug,
          locationName: country.shortName,
        }}
        enabled={showFooterCommunities}
      />
    </main>
  );
}
