import type { ReactNode } from "react";
import type {
  CountryBreadcrumbItem,
  CountryFAQItem,
  CountrySeoBlock,
} from "@/data/countries";
import type { CommonListingContentBlock } from "@/utils/commonListingContent";
import type { ChartSectionApiData } from "@/components/charts/types";
import { ChartsSection } from "@/components/charts";
import Breadcrumbs from "../seo/Breadcrumbs";
import FAQSection from "../seo/FAQSection";
import CountrySeoContentSection from "../country/CountrySeoContentSection";
import PageHeroSection from "../shared/PageHeroSection";
import PropertyCommunitiesFooterSection from "../shared/PropertyCommunitiesFooterSection";
import { fetchPropertyCommunitiesData } from "@/utils/propertyCommunitiesFetch";
import type { PropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";

interface TransactionPageTemplateProps extends ChartSectionApiData {
  hero: {
    title: string;
    description: string;
    image: string;
    imageAlt: string;
  };
  breadcrumbs: CountryBreadcrumbItem[];
  breadcrumbSchemaId: string;
  faqs: CountryFAQItem[];
  faqSchemaId: string;
  seoBlocks: CountrySeoBlock[];
  seoContentHtml?: string;
  contentBlocks?: CommonListingContentBlock[];
  apiContentBacked?: boolean;
  baseUrl?: string;
  schemaUrl?: string;
  filterBar?: ReactNode;
  preContentCta?: ReactNode;
  chartSectionId?: string;
  chartEyebrow?: string;
  recommended_searches?: boolean;
  countrySlug?: string;
  citySlug?: string;
  communitySlug?: string;
  transactionType?: string;
  categorySlug?: string;
  locationName?: string;
  paginationSeo?: PropertyPaginationSeoState;
  children: ReactNode;
}

export default async function TransactionPageTemplate({
  hero,
  breadcrumbs,
  breadcrumbSchemaId,
  faqs,
  faqSchemaId,
  seoBlocks,
  seoContentHtml,
  contentBlocks,
  baseUrl,
  schemaUrl,
  filterBar,
  preContentCta,
  chart_master_data,
  chart_masters,
  chartSectionId,
  chartEyebrow = "Property Market Data",
  recommended_searches,
  countrySlug = "uae",
  citySlug,
  communitySlug,
  transactionType,
  categorySlug,
  locationName,
  paginationSeo,
  children,
}: TransactionPageTemplateProps) {
  const isCountryPage = !citySlug && !communitySlug;
  const showFooterCommunities =
    isCountryPage || Boolean(recommended_searches && citySlug);
  const propertyCommunitiesData = showFooterCommunities
    ? await fetchPropertyCommunitiesData({
        countrySlug,
        citySlug,
        communitySlug,
        transactionType,
        categorySlug,
        locationName,
      })
    : null;
  const hasContentBlockCharts = contentBlocks?.some((block: any) => {
    const cm = block?.chart_master || block?.chartMaster;
    return (
      cm &&
      ((cm.slugs && cm.slugs.length > 0) ||
        (cm.charts && cm.charts.length > 0) ||
        cm.slug ||
        cm.title)
    );
  });
  const chartsSection = !hasContentBlockCharts ? (
    <div className="custom-container px-4">
      <ChartsSection
        id={chartSectionId}
        eyebrow={chartEyebrow}
        chartMasterData={chart_master_data}
        charts={chart_masters}
      />
    </div>
  ) : null;

  return (
    <main className="mx-auto max-w-[1920px] bg-[#FBFCFE]">
      <PageHeroSection
        title={hero.title}
        description={hero.description}
        image={hero.image}
        imageAlt={hero.imageAlt}
      />

      {filterBar}

      <Breadcrumbs
        items={breadcrumbs}
        baseUrl={baseUrl}
        schemaId={breadcrumbSchemaId}
        schemaUrl={schemaUrl}
      />

      {children}

      {preContentCta}

      {!paginationSeo?.isSecondaryPage ? (
        <>
          {contentBlocks?.length ? (
            <CountrySeoContentSection contentBlocks={contentBlocks} />
          ) : seoContentHtml ? (
            <CountrySeoContentSection
              blocks={seoBlocks}
              htmlContent={seoContentHtml}
            />
          ) : (
            <CountrySeoContentSection blocks={seoBlocks} />
          )}

          {chartsSection}

          {faqs.length ? (
            <FAQSection
              faqs={faqs}
              schemaId={faqSchemaId}
              schemaUrl={schemaUrl}
            />
          ) : null}
        </>
      ) : (
        chartsSection
      )}

      <PropertyCommunitiesFooterSection
        data={propertyCommunitiesData}
        context={{
          countrySlug,
          citySlug,
          communitySlug,
          transactionType,
          categorySlug,
          locationName,
        }}
        enabled={showFooterCommunities}
      />
    </main>
  );
}
