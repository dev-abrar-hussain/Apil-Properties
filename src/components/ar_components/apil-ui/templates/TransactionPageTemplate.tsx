import type { ReactNode } from "react";
import type {
  CountryBreadcrumbItem,
  CountryFAQItem,
  CountrySeoBlock,
} from "@/data/ar/countries";
import type { CommonListingContentBlock } from "@/utils/commonListingContent";
import Breadcrumbs from "../seo/Breadcrumbs";
import FAQSection from "../seo/FAQSection";
import CountrySeoContentSection from "../country/CountrySeoContentSection";
import PageHeroSection from "../shared/PageHeroSection";
import PropertyCommunitiesFooterSection from "@/components/ar_components/apil-ui/shared/PropertyCommunitiesFooterSection";
import { fetchArabicPropertyCommunitiesData } from "@/utils/propertyCommunitiesFetch";
import type { PropertyPaginationSeoState } from "@/utils/propertyPaginationSeo";

interface TransactionPageTemplateProps {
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
    ? await fetchArabicPropertyCommunitiesData({
        countrySlug,
        citySlug,
        communitySlug,
        transactionType,
        categorySlug,
        locationName,
      })
    : null;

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

          {faqs.length ? (
            <FAQSection
              faqs={faqs}
              schemaId={faqSchemaId}
              schemaUrl={schemaUrl}
            />
          ) : null}
        </>
      ) : null}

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
        locale="ar"
      />
    </main>
  );
}
