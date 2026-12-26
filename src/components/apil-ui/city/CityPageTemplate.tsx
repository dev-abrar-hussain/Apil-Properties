import type { CityPageData } from "@/data/cities";
import { ChartsSection } from "@/components/charts";
import type { CountryImageCard as CountryImageCardData } from "@/data/countries";
import type { CountryServicePreviewItem } from "@/types/service";
import {
  fetchCommonListingPropertyTypes,
  type NormalizedCommonListingContent,
} from "@/utils/commonListingContent";
import type { IVideo } from "@/types/video";
import Breadcrumbs from "../seo/Breadcrumbs";
import FAQSection from "../seo/FAQSection";
import CountryCardGrid from "../country/CountryCardGrid";
import CountryPropertyTypeSection from "../country/CountryPropertyTypeSection";
import CountryServicesPreviewSection from "../country/CountryServicesPreviewSection";
import CountrySeoContentSection from "../country/CountrySeoContentSection";
import InvestmentFinderCTA from "../shared/InvestmentFinderCTA";
import ProjectsSection from "../shared/ProjectsSection";
import PropertySearchFilterBar from "../shared/PropertySearchFilterBar";
import CountryVideosPreviewSection from "../videos/CountryVideosPreviewSection";
import CountryQuestionsPreviewSection from "../questions/CountryQuestionsPreviewSection";
import PropertyCommunitiesFooterSection from "../shared/PropertyCommunitiesFooterSection";
import { fetchPropertyCommunitiesData } from "@/utils/propertyCommunitiesFetch";
import CityHeroSection from "./CityHeroSection";
import CityIntentSection from "./CityIntentSection";
import { getProjectViewMoreUrl } from "@/utils/relatedListings";
import {
  fetchVideoCategories,
  fetchVideoPreviewItems,
} from "@/utils/countryVideosPageFetch";
import {
  fetchQuestionPreviewItems,
  getQuestionCategorySlug,
  getQuestionRoute,
} from "@/utils/questionsPageFetch";
import {
  CitySchema,
  CollectionPageSchema,
  ItemListSchema,
} from "../structured-data";
import {
  buildCanonicalUrl,
  formatItemListItems,
  formatProjectsForItemList,
} from "@/utils/structured-data";

interface CityPageTemplateProps {
  city: CityPageData;
  baseUrl?: string;
  projects?: any[];
  commonListing?: NormalizedCommonListingContent | null;
  services?: CountryServicePreviewItem[];
  communities?: CountryImageCardData[];
  communitiesHubAvailable?: boolean;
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

function mapProjectsForSchema(projects: any[], cityName?: string, countryName?: string) {
  return formatProjectsForItemList(
    projects.map((project) => ({
      name: project.project_name || project.title,
      url: project.slug ? `/projects/${project.slug}` : project.href,
      address: project.address,
      community: project.community_area,
      city: project.city || cityName,
      country: project.country || countryName,
    })),
  ).map((item) => {
    const projectUrl = withTrailingSlash(item.url);

    return {
      ...item,
      url: projectUrl,
      itemId: `${projectUrl}#residence`,
    };
  });
}

export default async function CityPageTemplate({
  city,
  baseUrl,
  projects = [],
  commonListing,
  services = [],
  communities = [],
  communitiesHubAvailable = false,
  servicesHubAvailable = false,
  videosHubAvailable = false,
  questionsHubAvailable = false,
}: CityPageTemplateProps) {
  const showFooterCommunities = Boolean(commonListing?.recommended_searches);
  const propertyCommunitiesData = showFooterCommunities
    ? await fetchPropertyCommunitiesData({
        countrySlug: city.countrySlug,
        citySlug: city.slug,
        locationName: city.name,
      })
    : null;

  const heroTitle = commonListing?.heroTitle || city.hero.title;
  const heroTagline = commonListing?.heroDescription || city.hero.tagline;
  const heroImage = commonListing?.heroImage || city.hero.image;
  const heroImageAlt = commonListing?.heroImageAlt || city.hero.imageAlt;
  const faqs = commonListing?.faqs?.length ? commonListing.faqs : city.faqs;
  const contentBlocks = commonListing?.contentBlocks;
  const seoContentHtml = commonListing?.seoContentHtml;
  const schemaTitle =
    commonListing?.heroTitle ||
    commonListing?.seo?.title ||
    `${city.name} Real Estate Hub`;
  const schemaDescription =
    commonListing?.heroDescription ||
    commonListing?.seo?.description ||
    `Browse ${city.name} real estate by property type, communities, buyer intent and featured off-plan projects.`;
  const pageUrl = withTrailingSlash(buildCanonicalUrl(city.route, baseUrl));
  const siteUrl = buildCanonicalUrl("/", baseUrl);
  const websiteId = `${siteUrl}#website`;
  const [propertyTypes, videoPreviewResult, previewQuestions] =
    await Promise.all([
      fetchCommonListingPropertyTypes({
        context: {
          countrySlug: city.countrySlug,
          citySlug: city.slug,
          transactionType: "sale",
        },
        parentRoute: `${city.route}/sale`,
      }),
      Promise.all([
        fetchVideoPreviewItems({
          countrySlug: city.countrySlug,
          citySlug: city.slug,
          perPage: 4,
        }),
        fetchVideoCategories({
          countrySlug: city.countrySlug,
          citySlug: city.slug,
        }),
      ]),
      fetchQuestionPreviewItems({
        countrySlug: city.countrySlug,
        citySlug: city.slug,
        perPage: 4,
      }),
    ]);
  const [previewVideos, videoCategories] = videoPreviewResult;
  const schemaPropertyTypes = propertyTypes;
  const intentItems = formatItemListItems(
    city.intents.map((item) => ({
      title: item.title,
      href: item.href,
    })),
  );
  const propertyTypeItems = formatItemListItems(
    schemaPropertyTypes.map((item) => ({
      title: item.title,
      href: item.href,
    })),
  );
  const topCommunities = communities;
  const communityItems = formatItemListItems(
    topCommunities.map((item) => ({
      title: item.title,
      href: item.href,
    })),
  ).map((item) => ({
    name: item.name,
    url: withTrailingSlash(item.url),
    itemId: `${withTrailingSlash(item.url)}#place`,
  }));
  const projectItems = mapProjectsForSchema(projects, city.name, city.countryName);

  const serviceItems = formatItemListItems(
    servicesHubAvailable
      ? (services || []).map((service) => ({
          title: service.title,
          href: `${city.route}/services/${service.slug}`,
        }))
      : [],
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
  }));

  const defaultVideoCategorySlug = videoCategories[0]?.slug;
  const videoItems = formatItemListItems(
    previewVideos.slice(0, 4).map((video) => ({
      name: video.title,
      url: getVideoDetailUrl(video, city.route, defaultVideoCategorySlug),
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
              countrySlug: city.countrySlug,
              citySlug: city.slug,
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

  return (
    <main className="mx-auto max-w-[1920px] bg-[#FBFCFE]">
      <CollectionPageSchema
        id={`${city.countrySlug}-${city.slug}-collectionpage-schema`}
        schemaId={`${pageUrl}#collectionpage`}
        name={heroTitle || schemaTitle}
        description={heroTagline || schemaDescription}
        url={pageUrl}
        websiteId={websiteId}
        about={{ "@id": `${pageUrl}#city` }}
        publisher={{ "@id": `${siteUrl}#organization` }}
        mainEntity={{ "@id": `${pageUrl}#featuredprojects` }}
        breadcrumb={{ "@id": `${pageUrl}#breadcrumb` }}
        inLanguage="en-AE"
      />
      <CitySchema
        id={`${city.countrySlug}-${city.slug}-city-schema`}
        name={city.name}
        url={pageUrl}
        country={city.countryName}
      />
      <ItemListSchema
        id={`${city.countrySlug}-${city.slug}-browse-by-intent-schema`}
        schemaId={`${pageUrl}#intentlist`}
        name="Explore by Intent"
        items={intentItems}
        itemType="intent"
        itemShape="flat"
      />
      <ItemListSchema
        id={`${city.countrySlug}-${city.slug}-property-types-schema`}
        schemaId={`${pageUrl}#propertytypes`}
        name="Property Types"
        items={propertyTypeItems}
        itemType="propertyType"
        itemShape="flat"
      />
      <ItemListSchema
        id={`${city.countrySlug}-${city.slug}-top-communities-schema`}
        schemaId={`${pageUrl}#communities`}
        name={`Top Communities in ${city.name}`}
        items={communityItems}
        itemType="community"
        itemSchemaType="Place"
      />
      <ItemListSchema
        id={`${city.countrySlug}-${city.slug}-featured-projects-schema`}
        schemaId={`${pageUrl}#featuredprojects`}
        name="Featured Projects"
        items={projectItems}
        itemType="project"
        itemSchemaType="Residence"
      />
      {videosHubAvailable ? (
        <ItemListSchema
          id={`${city.countrySlug}-${city.slug}-video-itemlist-schema`}
          schemaId={`${pageUrl}#videos`}
          name={`Real Estate Videos in ${city.name}`}
          items={videoItems}
          itemType="video"
        />
      ) : null}
      <ItemListSchema
        id={`${city.countrySlug}-${city.slug}-services-schema`}
        schemaId={`${pageUrl}#services`}
        name={`Real Estate Services in ${city.name}`}
        items={serviceItems}
        itemType="service"
      />
      <ItemListSchema
        id={`${city.countrySlug}-${city.slug}-questions-schema`}
        schemaId={`${pageUrl}#questions`}
        name={`Real Estate Questions in ${city.name}`}
        description={`Browse real estate questions and expert answers for ${city.name}.`}
        items={questionItems}
        itemType="question"
      />
      <CityHeroSection
        title={heroTitle}
        tagline={heroTagline}
        image={heroImage}
        imageAlt={heroImageAlt}
      />

      <PropertySearchFilterBar
        countrySlug={city.countrySlug}
        citySlug={city.slug}
        defaultCity={city.name}
      />

      <Breadcrumbs
        items={city.breadcrumbs}
        baseUrl={baseUrl}
        schemaId={`${city.countrySlug}-${city.slug}-breadcrumb-schema`}
        schemaUrl={pageUrl}
      />

      <CityIntentSection
        title="Browse by Intent"
        items={city.intents}
        locationName={city.name}
      />

      {propertyTypes.length ? (
        <CountryPropertyTypeSection
          title="Explore by Property Type"
          items={propertyTypes}
        />
      ) : null}

      {topCommunities.length ? (
        <CountryCardGrid
          title={`Top Communities in ${city.name}`}
          actionLabel={communitiesHubAvailable ? `View all communities in ${city.name}` : undefined}
          actionHref={communitiesHubAvailable ? `${city.route}/communities` : undefined}
          items={topCommunities}
        />
      ) : null}

      {servicesHubAvailable ? (
        <CountryServicesPreviewSection
          locationName={city.name}
          href={`${city.route}/services`}
          services={services}
        />
      ) : null}

      {videosHubAvailable ? (
        <CountryVideosPreviewSection
          locationName={city.name}
          href={`${city.route}/videos`}
          showAction
          videos={previewVideos}
          defaultCategorySlug={videoCategories[0]?.slug}
        />
      ) : null}

      <CountryQuestionsPreviewSection
        locationName={city.name}
        href={`${city.route}/questions`}
        showAction={questionsHubAvailable}
        countrySlug={city.countrySlug}
        citySlug={city.slug}
        questions={previewQuestions}
      />

      <ProjectsSection
        title={city.projectsHeading}
        actionLabel={`View all projects in ${city.name}`}
        actionHref={getProjectViewMoreUrl({
          countrySlug: city.countrySlug,
          citySlug: city.slug,
        })}
        projects={projects}
      />

      <InvestmentFinderCTA locationName={city.name} />

      {!contentBlocks?.some((b) => Boolean((b as any).chartMaster || (b as any).chart_master)) ? (
        <div className="custom-container px-4">
          <ChartsSection
            id={`${city.countrySlug}-${city.slug}-city-chart-section`}
            eyebrow="City Data"
            chartMasterData={commonListing?.chart_master_data}
            charts={commonListing?.chart_masters}
          />
        </div>
      ) : null}

      {contentBlocks?.length ? (
        <CountrySeoContentSection contentBlocks={contentBlocks} />
      ) : seoContentHtml ? (
        <CountrySeoContentSection
          blocks={city.seoBlocks}
          htmlContent={seoContentHtml}
        />
      ) : (
        <CountrySeoContentSection blocks={city.seoBlocks} />
      )}

      {faqs.length ? (
        <FAQSection
          faqs={faqs}
          schemaId={`${city.countrySlug}-${city.slug}-faq-schema`}
          schemaUrl={pageUrl}
        />
      ) : null}

      <PropertyCommunitiesFooterSection
        data={propertyCommunitiesData}
        context={{
          countrySlug: city.countrySlug,
          citySlug: city.slug,
          locationName: city.name,
        }}
        enabled={showFooterCommunities}
      />
    </main>
  );
}
