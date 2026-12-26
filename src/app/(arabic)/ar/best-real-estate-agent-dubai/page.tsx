import type { Metadata } from "next";
import BestRealEstateAgentContent from "../../../(english)/best-real-estate-agent-dubai/BestRealEstateAgentContent";
import { FetchAr } from "@/utils/fetchAr";
import type {
  BestRealEstateAgentApiResponse,
  BestRealEstateAgentPageData,
} from "@/types/bestRealEstateAgent";
import type { IFaq } from "@/types/common";
import Breadcrumbs, {
  type BreadcrumbItem,
} from "@/ar_components/apil-ui/seo/Breadcrumbs";
import { WebPageSchema } from "@/components/ar_components/apil-ui/structured-data";
import {
  decodeHtmlContentEntities,
  stripHtmlToText,
} from "@/utils/htmlEntities";

const ENDPOINT = "best-real-estate-agent-page";
const NOT_AVAILABLE = "غير متوفر";

const rawValueOrNA = (value?: string | null) => {
  if (typeof value !== "string") {
    return NOT_AVAILABLE;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : NOT_AVAILABLE;
};

const valueOrNA = (value?: string | null) => {
  const normalized = rawValueOrNA(value);

  if (normalized === NOT_AVAILABLE) {
    return NOT_AVAILABLE;
  }

  return stripHtmlToText(normalized) || NOT_AVAILABLE;
};

const htmlOrNA = (value?: string | null) => {
  const normalized = rawValueOrNA(value);

  if (normalized === NOT_AVAILABLE) {
    return NOT_AVAILABLE;
  }

  return decodeHtmlContentEntities(normalized);
};

const normalizeFaqs = (faqs?: BestRealEstateAgentPageData["faqs"]): IFaq[] => {
  if (!Array.isArray(faqs) || faqs.length === 0) {
    return [{ id: 1, question: NOT_AVAILABLE, answer: NOT_AVAILABLE }];
  }

  return faqs.map((faq, index) => ({
    id: faq?.id ?? index + 1,
    question: valueOrNA(faq?.question),
    answer: htmlOrNA(faq?.answer),
  }));
};

const getPageData = async (): Promise<BestRealEstateAgentPageData | null> => {
  const response =
    await FetchAr<
      BestRealEstateAgentApiResponse<BestRealEstateAgentPageData[]>
    >(ENDPOINT);

  return response?.data?.[0] ?? null;
};

export async function generateMetadata(): Promise<Metadata> {
  const pageData = await getPageData();

  return {
    title: valueOrNA(pageData?.seo_data?.meta_title),
    description: valueOrNA(pageData?.seo_data?.meta_description),
    keywords: valueOrNA(pageData?.seo_data?.meta_keyword),
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/best-real-estate-agent-dubai`,
      languages: {
        ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/best-real-estate-agent-dubai`,
        en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/best-real-estate-agent-dubai`,
        "x-default": `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/best-real-estate-agent-dubai`,
      },
    },
  };
}

export default async function BestRealEstateAgentArabicPage() {
  const pageData = await getPageData();
  const faqData = normalizeFaqs(pageData?.faqs);
  const breadcrumbItems: BreadcrumbItem[] = [
    { label: "الرئيسية", href: "/ar" },
    {
      label: "أفضل وكيل عقاري في دبي",
      href: "/ar/best-real-estate-agent-dubai",
    },
  ];

  return (
    <>
      <WebPageSchema
        id="ar-best-real-estate-agent-dubai-page-schema"
        schemaId={`${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/best-real-estate-agent-dubai#webpage`}
        url={`${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/best-real-estate-agent-dubai`}
        name={valueOrNA(pageData?.seo_data?.meta_title)}
        description={valueOrNA(pageData?.seo_data?.meta_description)}
        inLanguage="ar-AE"
        isPartOf={{
          "@id": `${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/#website`,
        }}
        mainEntity={{ "@id": "https://www.apilproperties.com/#organization" }}
        breadcrumb={{
          "@id": `${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/best-real-estate-agent-dubai#breadcrumb`,
        }}
        publisher={{ "@id": "https://www.apilproperties.com/#organization" }}
      />
      <Breadcrumbs
        items={breadcrumbItems}
        schemaId="ar-best-real-estate-agent-dubai-breadcrumb-schema"
      />
      <BestRealEstateAgentContent
        pageData={pageData}
        faqData={faqData}
        locale="ar"
      />
    </>
  );
}
