import type { Metadata } from "next";
import BestRealEstateAgentContent from "./BestRealEstateAgentContent";
import { Fetch } from "@/utils/fetch";
import type {
  BestRealEstateAgentApiResponse,
  BestRealEstateAgentPageData,
} from "@/types/bestRealEstateAgent";
import type { IFaq } from "@/types/common";
import Breadcrumbs, {
  type BreadcrumbItem,
} from "@/components/apil-ui/seo/Breadcrumbs";
import { WebPageSchema } from "@/components/apil-ui/structured-data";
import {
  decodeHtmlContentEntities,
  stripHtmlToText,
} from "@/utils/htmlEntities";

const ENDPOINT = "best-real-estate-agent-page";

const rawValueOrNA = (value?: string | null) => {
  if (typeof value !== "string") {
    return "N/A";
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : "N/A";
};

const valueOrNA = (value?: string | null) => {
  const normalized = rawValueOrNA(value);

  if (normalized === "N/A") {
    return "N/A";
  }

  return stripHtmlToText(normalized) || "N/A";
};

const htmlOrNA = (value?: string | null) => {
  const normalized = rawValueOrNA(value);

  if (normalized === "N/A") {
    return "N/A";
  }

  return decodeHtmlContentEntities(normalized);
};

const normalizeFaqs = (faqs?: BestRealEstateAgentPageData["faqs"]): IFaq[] => {
  if (!Array.isArray(faqs) || faqs.length === 0) {
    return [{ id: 1, question: "N/A", answer: "N/A" }];
  }

  return faqs.map((faq, index) => ({
    id: faq?.id ?? index + 1,
    question: valueOrNA(faq?.question),
    answer: htmlOrNA(faq?.answer),
  }));
};

const getPageData = async (): Promise<BestRealEstateAgentPageData | null> => {
  const response =
    await Fetch<BestRealEstateAgentApiResponse<BestRealEstateAgentPageData[]>>(
      ENDPOINT,
    );

  return response?.data?.[0] ?? null;
};

export async function generateMetadata(): Promise<Metadata> {
  const pageData = await getPageData();

  return {
    title: valueOrNA(pageData?.seo_data?.meta_title),
    description: valueOrNA(pageData?.seo_data?.meta_description),
    keywords: valueOrNA(pageData?.seo_data?.meta_keyword),
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/best-real-estate-agent-dubai`,
      languages: {
        en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/best-real-estate-agent-dubai`,
        ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/best-real-estate-agent-dubai`,
        "x-default": `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/best-real-estate-agent-dubai`,
      },
    },
  };
}

export default async function BestRealEstateAgentPage() {
  const pageData = await getPageData();
  const faqData = normalizeFaqs(pageData?.faqs);
  const breadcrumbItems: BreadcrumbItem[] = [
    {
      label: "Home",
      href: "/",
    },
    {
      label: "Best Real Estate Agent Dubai",
      href: "/best-real-estate-agent-dubai",
    },
  ];

  return (
    <>
      <WebPageSchema
        id="best-real-estate-agent-dubai-page-schema"
        schemaId="https://www.apilproperties.com/best-real-estate-agent-dubai#webpage"
        url="https://www.apilproperties.com/best-real-estate-agent-dubai"
        name="Best Real Estate Agent in Dubai"
        description="Find professional real estate guidance in Dubai with APIL Properties for buying, selling and investing in residential properties."
        inLanguage="en-AE"
        isPartOf={{ "@id": "https://www.apilproperties.com/#website" }}
        mainEntity={{ "@id": "https://www.apilproperties.com/#organization" }}
        breadcrumb={{
          "@id":
            "https://www.apilproperties.com/best-real-estate-agent-dubai#breadcrumb",
        }}
        publisher={{ "@id": "https://www.apilproperties.com/#organization" }}
      />
      <Breadcrumbs
        items={breadcrumbItems}
        schemaId="best-real-estate-agent-dubai-breadcrumb-schema"
      />
      <BestRealEstateAgentContent pageData={pageData} faqData={faqData} />
    </>
  );
}
