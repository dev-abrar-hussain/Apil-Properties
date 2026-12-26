import type { CityCommunitiesPageData } from "@/data/ar/cityCommunities";
import type { CityCommunityItem } from "@/utils/cityCommunitiesFetch";
import type { IPaginationMeta } from "@/types/common";
import type { CountryImageCard as CountryImageCardData } from "@/data/ar/countries";
import Breadcrumbs from "../seo/Breadcrumbs";
import FAQSection from "../seo/FAQSection";
import CountrySeoContentSection from "../country/CountrySeoContentSection";
import { ChartsSection } from "@/components/charts";
import PageHeroSection from "../shared/PageHeroSection";
import CityCommunitiesSearchGrid from "./CityCommunitiesSearchGrid";
import type { ListingPaginationSeoState } from "@/utils/listingPaginationSeo";
import { buildCanonicalUrl } from "@/utils/structured-data";
import { CollectionPageSchema, ItemListSchema } from "../structured-data";

interface CityCommunitiesPageTemplateProps {
  page: CityCommunitiesPageData;
  baseUrl?: string;
  communities: CityCommunityItem[];
  paginationMeta?: IPaginationMeta;
  searchQuery?: string;
  getCommunityHref?: (community: CityCommunityItem) => string;
  paginationSeo?: ListingPaginationSeoState;
}

function getCommunityImage(community: CityCommunityItem) {
  const image = community.explore_more_property?.explore_more_property_image;

  if (!image) {
    return "/assets/images/CommunityImage.png";
  }

  if (image.startsWith("http") || image.startsWith("/")) {
    return image;
  }

  const baseUrl = process.env.NEXT_PUBLIC_IMG_URL?.replace(/\/$/, "");
  return baseUrl ? `${baseUrl}/${image.replace(/^\//, "")}` : image;
}

function mapCommunitiesToCards(
  communities: CityCommunityItem[],
  cityName: string,
  route: string,
  getCommunityHref?: (community: CityCommunityItem) => string,
): CountryImageCardData[] {
  return communities.map((community) => ({
    title: community.name,
    href: getCommunityHref?.(community) ?? `${route}/${community.slug}`,
    image: getCommunityImage(community),
    imageAlt: `مجتمع ${community.name} في ${cityName}`,
    meta: "دليل المجتمع",
    description: `استكشف العقارات في ${community.name}`,
  }));
}

export default function CityCommunitiesPageTemplate({
  page,
  baseUrl,
  communities,
  paginationMeta,
  searchQuery = "",
  getCommunityHref,
  paginationSeo,
}: CityCommunitiesPageTemplateProps) {
  const communityCards = mapCommunitiesToCards(
    communities,
    page.cityName,
    page.route,
    getCommunityHref,
  );
  const currentPage = paginationMeta?.current_page ?? 1;
  const lastPage = paginationMeta?.last_page ?? 1;
  const totalItems = paginationMeta?.total ?? communityCards.length;
  const heroDescription = page.hero.description;
  const schemaPageUrl = buildCanonicalUrl(
    paginationSeo?.canonicalRoute || page.route,
    baseUrl,
  );
  const communitiesSchemaId = `${schemaPageUrl}#communities`;
  const communitySchemaItems = communityCards.map((community) => {
    const url = buildCanonicalUrl(community.href, baseUrl);

    return {
      name: community.title,
      url,
      itemId: `${url}#place`,
    };
  });
  const showSeoContent = !paginationSeo?.isSecondaryPage;

  return (
    <main className="mx-auto max-w-[1920px] bg-[#FBFCFE]">
      <CollectionPageSchema
        id={`${page.countrySlug}-${page.citySlug}-communities-collectionpage-schema`}
        schemaId={`${schemaPageUrl}#collectionpage`}
        name={page.hero.title || page.seo.title}
        description={
          page.hero.description || page.seo.description || page.description
        }
        url={schemaPageUrl}
        websiteId={`${buildCanonicalUrl("/")}#website`}
        mainEntity={{ "@id": communitiesSchemaId }}
        inLanguage="ar-AE"
      />
      <ItemListSchema
        id={`${page.countrySlug}-${page.citySlug}-communities-itemlist-schema`}
        schemaId={communitiesSchemaId}
        name={`مجتمعات ${page.cityName}`}
        items={communitySchemaItems}
        itemType="community"
        itemSchemaType="Place"
      />
      <PageHeroSection
        title={page.hero.title}
        description={heroDescription}
        image={page.hero.image}
        imageAlt={page.hero.imageAlt}
      />

      <Breadcrumbs
        items={page.breadcrumbs}
        baseUrl={baseUrl}
        schemaId={`${page.countrySlug}-${page.citySlug}-communities-breadcrumb-schema`}
        schemaUrl={schemaPageUrl}
      />

      {communityCards.length ? (
        <CityCommunitiesSearchGrid
          items={communityCards}
          cityName={page.cityName}
          totalItems={totalItems}
          currentPage={currentPage}
          lastPage={lastPage}
          basePath={page.route}
          searchQuery={searchQuery}
          paginationNavigationMode="document"
        />
      ) : (
        <section className="custom-container px-4 py-7 md:py-10">
          <div className="rounded-[14px] border border-[#DFDFDF] bg-white p-6 text-center text-text shadow-[0px_6px_10px_#0000000D]">
            لم يتم العثور على مجتمعات في {page.cityName}.
          </div>
        </section>
      )}

      {!page.contentBlocks?.some((b) =>
        Boolean((b as any).chartMaster || (b as any).chart_master),
      ) ? (
        <div className="custom-container px-4">
          <ChartsSection
            locale="ar-AE-u-nu-arab"
            id={`communities-chart-section-${page.countrySlug}-${page.citySlug}`}
            eyebrow="بيانات المجتمعات"
            chartMasterData={(page as any).chart_master_data}
            charts={(page as any).chart_masters}
          />
        </div>
      ) : null}

      {showSeoContent ? (
        <>
          {page.contentBlocks?.length ? (
            <CountrySeoContentSection contentBlocks={page.contentBlocks} />
          ) : page.seoContentHtml ? (
            <CountrySeoContentSection
              blocks={page.seoBlocks}
              htmlContent={page.seoContentHtml}
            />
          ) : (
            <CountrySeoContentSection blocks={page.seoBlocks} />
          )}

          <FAQSection
            faqs={page.faqs}
            schemaId={`${page.countrySlug}-${page.citySlug}-communities-faq-schema`}
            schemaUrl={schemaPageUrl}
          />
        </>
      ) : null}
    </main>
  );
}
