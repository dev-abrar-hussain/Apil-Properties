import type { CommunityDetailPageData } from "@/data/communityDetails";
import type { CommunityCommonListingData } from "@/utils/communityDetailFetch";
import Breadcrumbs from "../seo/Breadcrumbs";
import FAQSection from "../seo/FAQSection";
import CountryPropertyTypeSection from "../country/CountryPropertyTypeSection";
import CountrySeoContentSection from "../country/CountrySeoContentSection";
import InvestmentFinderCTA from "../shared/InvestmentFinderCTA";
import PageHeroSection from "../shared/PageHeroSection";
import ProjectsSection from "../shared/ProjectsSection";
import CityIntentSection from "../city/CityIntentSection";
import PropertyCommunitiesFooterSection from "../shared/PropertyCommunitiesFooterSection";
import { fetchPropertyCommunitiesData } from "@/utils/propertyCommunitiesFetch";
import { getProjectViewMoreUrl } from "@/utils/relatedListings";
import { fetchCommonListingPropertyTypes } from "@/utils/commonListingContent";
import { ItemListSchema, PlaceSchema, WebPageSchema } from "../structured-data";
import {
  buildCanonicalUrl,
  formatItemListItems,
  formatProjectsForItemList,
} from "@/utils/structured-data";
import { ChartsSection } from "@/components/charts";

interface CommunityDetailPageTemplateProps {
  page: CommunityDetailPageData;
  baseUrl?: string;
  projects: any[];
  commonListing?: CommunityCommonListingData | null;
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

function mapProjectsForSchema(
  projects: any[],
  cityName?: string,
  countryName?: string,
) {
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

export default async function CommunityDetailPageTemplate({
  page,
  baseUrl,
  projects,
  commonListing,
}: CommunityDetailPageTemplateProps) {
  const showFooterCommunities = Boolean(commonListing?.recommended_searches);
  const propertyCommunitiesData = showFooterCommunities
    ? await fetchPropertyCommunitiesData({
        countrySlug: page.countrySlug,
        citySlug: page.citySlug,
        communitySlug: page.communitySlug,
        locationName: page.communityName,
      })
    : null;

  const heroTitle = commonListing?.hero?.title || page.hero.title;
  const heroDescription =
    commonListing?.hero?.description || page.hero.description;
  const heroImage = commonListing?.hero?.image || page.hero.image;
  const heroImageAlt = commonListing?.hero?.imageAlt || page.hero.imageAlt;
  const faqs = commonListing?.faqs?.length ? commonListing.faqs : page.faqs;
  const contentBlocks = commonListing?.contentBlocks;
  const seoContentHtml = commonListing?.seoContentHtml || page.seoContentHtml;
  const pageSchemaUrl = withTrailingSlash(
    buildCanonicalUrl(page.canonicalUrl || page.route),
  );
  const propertyTypes = await fetchCommonListingPropertyTypes({
    context: {
      countrySlug: page.countrySlug,
      citySlug: page.citySlug,
      communitySlug: page.communitySlug,
      transactionType: "sale",
    },
    parentRoute: `${page.route}/sale`,
  });
  const schemaPropertyTypes = propertyTypes;
  const propertyTypeItems = formatItemListItems(
    schemaPropertyTypes.map((item) => ({
      name: item.title,
      url: item.href,
    })),
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
  }));
  const intentItems = formatItemListItems(
    page.intents.map((item) => ({
      name: item.title,
      url: item.href,
    })),
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
  }));
  const projectItems = mapProjectsForSchema(
    projects,
    page.cityName,
    page.countryName,
  );

  return (
    <main className="mx-auto max-w-[1920px] bg-[#FBFCFE]">
      <WebPageSchema
        id={`${page.countrySlug}-${page.citySlug}-${page.communitySlug}-webpage-schema`}
        schemaId={`${pageSchemaUrl}#webpage`}
        name={heroTitle}
        description={heroDescription}
        url={pageSchemaUrl}
        about={{
          "@id": `${pageSchemaUrl}#place`,
        }}
        mainEntity={{
          "@id": `${pageSchemaUrl}#place`,
        }}
        publisher={{
          "@id": `${buildCanonicalUrl("/")}#organization`,
        }}
      />
      <PlaceSchema
        id={`${page.countrySlug}-${page.citySlug}-${page.communitySlug}-place-schema`}
        schemaId={`${pageSchemaUrl}#place`}
        name={page.communityName}
        url={pageSchemaUrl}
        description={heroDescription}
        address={{
          addressLocality: page.communityName,
          addressRegion: page.cityName,
          addressCountry: page.countryName,
        }}
      />
      <ItemListSchema
        id={`${page.countrySlug}-${page.citySlug}-${page.communitySlug}-property-types-schema`}
        schemaId={`${pageSchemaUrl}#propertytypes`}
        name="Property Types"
        items={propertyTypeItems}
        itemType="propertyType"
        itemShape="flat"
      />
      <ItemListSchema
        id={`${page.countrySlug}-${page.citySlug}-${page.communitySlug}-intent-list-schema`}
        schemaId={`${pageSchemaUrl}#intentlist`}
        name="Explore by Intent"
        items={intentItems}
        itemType="intent"
        itemShape="flat"
      />
      <ItemListSchema
        id={`${page.countrySlug}-${page.citySlug}-${page.communitySlug}-projects-schema`}
        schemaId={`${pageSchemaUrl}#projects`}
        name={page.projectsHeading}
        items={projectItems}
        itemType="project"
        itemSchemaType="Residence"
      />

      <PageHeroSection
        title={heroTitle}
        description={heroDescription}
        image={heroImage}
        imageAlt={heroImageAlt}
      />

      <Breadcrumbs
        items={page.breadcrumbs}
        baseUrl={baseUrl}
        schemaId={`${page.countrySlug}-${page.citySlug}-${page.communitySlug}-breadcrumb-schema`}
        schemaUrl={pageSchemaUrl}
      />

      <CityIntentSection
        title="Explore by Intent"
        items={page.intents}
        locationName={page.communityName}
      />

      {propertyTypes.length ? (
        <CountryPropertyTypeSection
          title={`Property Types in ${page.communityName}`}
          items={propertyTypes}
        />
      ) : null}

      <ProjectsSection
        title={page.projectsHeading}
        actionLabel={`View all projects in ${page.communityName}`}
        actionHref={getProjectViewMoreUrl({
          countrySlug: page.countrySlug,
          citySlug: page.citySlug,
          communitySlug: page.communitySlug,
        })}
        projects={projects}
      />

      <InvestmentFinderCTA locationName={page.communityName} />

      {!contentBlocks?.some((b) =>
        Boolean((b as any).chartMaster || (b as any).chart_master),
      ) ? (
        <div className="custom-container px-4">
          <ChartsSection
            id={`community-chart-section-${page.countrySlug}-${page.citySlug}-${page.communitySlug}`}
            eyebrow="Community Data"
            chartMasterData={commonListing?.chart_master_data}
            charts={commonListing?.chart_masters}
          />
        </div>
      ) : null}

      {contentBlocks?.length ? (
        <CountrySeoContentSection contentBlocks={contentBlocks} />
      ) : seoContentHtml ? (
        <CountrySeoContentSection
          blocks={page.seoBlocks}
          htmlContent={seoContentHtml}
        />
      ) : (
        <CountrySeoContentSection blocks={page.seoBlocks} />
      )}

      {faqs.length ? (
        <FAQSection
          faqs={faqs}
          schemaId={`${page.countrySlug}-${page.citySlug}-${page.communitySlug}-faq-schema`}
          schemaUrl={pageSchemaUrl}
        />
      ) : null}

      <PropertyCommunitiesFooterSection
        data={propertyCommunitiesData}
        context={{
          countrySlug: page.countrySlug,
          citySlug: page.citySlug,
          communitySlug: page.communitySlug,
          locationName: page.communityName,
          isCommunityPage: true,
        }}
        enabled={showFooterCommunities}
      />
    </main>
  );
}
