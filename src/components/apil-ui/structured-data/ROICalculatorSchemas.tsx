import SchemaScript from "./SchemaScript";
import WebPageSchema from "./WebPageSchema";

interface ROICalculatorSchemasProps {
  locale?: "en" | "ar";
}

export default function ROICalculatorSchemas({
  locale = "en",
}: ROICalculatorSchemasProps) {
  const isArabic = locale === "ar";
  const baseUrl = (
    isArabic
      ? process.env.NEXT_PUBLIC_AR_BASE_URL ||
        "https://www.apilproperties.com/ar"
      : "https://www.apilproperties.com"
  ).replace(/\/+$/, "");
  const pageUrl = `${baseUrl}/roi-calculator`;
  const organizationId = "https://www.apilproperties.com/#organization";
  const websiteId = `${baseUrl}/#website`;

  return (
    <>
      <WebPageSchema
        id={
          isArabic
            ? "ar-roi-calculator-page-schema"
            : "roi-calculator-page-schema"
        }
        schemaId={`${pageUrl}#webpage`}
        url={pageUrl}
        name={
          isArabic ? "حاسبة العائد والتدفق النقدي" : "ROI & Cash-Flow Simulator"
        }
        description={
          isArabic
            ? "احسب عوائد الاستثمار العقاري والتدفق النقدي والعائد الإيجاري والتوقعات المحتملة باستخدام حاسبة APIL Properties."
            : "Calculate property investment returns, cash flow, rental yield and potential projections with APIL Properties ROI calculator."
        }
        inLanguage={isArabic ? "ar-AE" : "en-AE"}
        isPartOf={{ "@id": websiteId }}
        mainEntity={{ "@id": `${pageUrl}#calculator` }}
        breadcrumb={{ "@id": `${pageUrl}#breadcrumb` }}
        publisher={{ "@id": organizationId }}
      />
      <SchemaScript
        id={
          isArabic
            ? "ar-roi-calculator-app-schema"
            : "roi-calculator-app-schema"
        }
        schema={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          "@id": `${pageUrl}#calculator`,
          name: isArabic
            ? "حاسبة العائد والتدفق النقدي"
            : "ROI & Cash-Flow Simulator",
          applicationCategory: "FinanceApplication",
          operatingSystem: "Web",
          description: isArabic
            ? "حاسبة عائد عقاري عبر الإنترنت تساعد المستثمرين على تقدير التدفق النقدي والعائد الإيجاري والعوائد والتوقعات طويلة الأجل."
            : "An online property ROI calculator that helps investors estimate cash flow, rental yield, returns and long-term investment projections.",
          provider: { "@id": organizationId },
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "AED",
          },
        }}
      />
    </>
  );
}
