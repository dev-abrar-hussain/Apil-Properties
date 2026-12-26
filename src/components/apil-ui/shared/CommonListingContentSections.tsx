import ChartsSection from "@/components/charts/ChartsSection";
import CountrySeoContentSection from "@/components/apil-ui/country/CountrySeoContentSection";
import ArabicCountrySeoContentSection from "@/components/ar_components/apil-ui/country/CountrySeoContentSection";
import FAQSection from "@/components/apil-ui/seo/FAQSection";
import ArabicFAQSection from "@/components/ar_components/apil-ui/seo/FAQSection";
import type { NormalizedCommonListingContent } from "@/utils/commonListingContent";

interface CommonListingContentSectionsProps {
  content: NormalizedCommonListingContent;
  locale?: "en" | "ar";
  schemaId: string;
  schemaUrl: string;
}

export default function CommonListingContentSections({
  content,
  locale = "en",
  schemaId,
  schemaUrl,
}: CommonListingContentSectionsProps) {
  if (!content.apiContentBacked) return null;

  const isArabic = locale === "ar";
  const ContentSection = isArabic
    ? ArabicCountrySeoContentSection
    : CountrySeoContentSection;
  const FaqSection = isArabic ? ArabicFAQSection : FAQSection;
  const hasEmbeddedCharts = content.contentBlocks.some((block) =>
    Boolean(block.chartMaster),
  );

  return (
    <>
      {content.contentBlocks.length ? (
        <ContentSection contentBlocks={content.contentBlocks} />
      ) : content.seoContentHtml ? (
        <ContentSection htmlContent={content.seoContentHtml} />
      ) : null}

      {!hasEmbeddedCharts ? (
        <div className="custom-container px-4">
          <ChartsSection
            id={`${schemaId}-charts`}
            chartMasterData={content.chart_master_data}
            charts={content.chart_masters}
            locale={locale}
          />
        </div>
      ) : null}

      {content.faqs.length ? (
        <FaqSection
          faqs={content.faqs}
          schemaId={`${schemaId}-faq-schema`}
          schemaUrl={schemaUrl}
        />
      ) : null}
    </>
  );
}
