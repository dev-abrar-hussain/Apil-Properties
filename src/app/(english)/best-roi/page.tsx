import { CachedFetch } from "@/utils/fetch";
import BestRoiListings from "./BestRoiListings";
import { IPropertyResponse } from "@/types/property";
import { Metadata } from "next";
import { cache } from "react";
import Image from "next/image";
import FAQ from "@/en_components/ui/faqs";
import type { IFaq } from "@/types/common";
import ButtonCta from "@/en_components/inquiry/popups/ButtonCta";

export const revalidate = 0;

interface BestRoiSeoData {
  id: number;
  page_name?: string | null;
  page_slug?: string | null;
  title?: string | null;
  description?: string | null;
  keyword?: string | null;
  canonical_url?: string | null;
  content?: string | null;
  faqs?: IFaq[] | null;
}

interface BestRoiSeoResponse {
  data: BestRoiSeoData;
}

const FALLBACK_TITLE = "Best ROI | Dubai Properties";
const FALLBACK_DESCRIPTION =
  "Explore Dubai properties with the Best ROI. Filter by property type and bedrooms to find your ideal home.";
const FALLBACK_KEYWORDS =
  "Best ROI, Dubai Properties, Dubai Real Estate, Payment Plans, Villas, Apartments";
const PAGE_PATH = "/best-roi";
const SEO_ENDPOINT = "seo/best-roi";

const getBestRoiSeo = cache(async () => {
  return CachedFetch<BestRoiSeoResponse>(SEO_ENDPOINT);
});

const cleanText = (value?: string | null) => {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim();
};

const normalizeFaqs = (faqs?: IFaq[] | null): IFaq[] => {
  if (!Array.isArray(faqs)) {
    return [];
  }

  return faqs
    .filter((faq) => cleanText(faq?.question) && cleanText(faq?.answer))
    .map((faq, index) => ({
      id: faq.id ?? index + 1,
      question: cleanText(faq.question),
      answer: cleanText(faq.answer),
    }));
};

const stripFaqContent = (content: string) => {
  return content.replace(/<h1>\s*FAQs\s*<\/h1>[\s\S]*$/i, "").trim();
};

export async function generateMetadata(): Promise<Metadata> {
  const seoResponse = await getBestRoiSeo();
  const seo = seoResponse?.data;
  const canonical =
    cleanText(seo?.canonical_url) ||
    `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}${PAGE_PATH}`;

  return {
    title: cleanText(seo?.title) || FALLBACK_TITLE,
    description: cleanText(seo?.description) || FALLBACK_DESCRIPTION,
    keywords: cleanText(seo?.keyword) || FALLBACK_KEYWORDS,
    alternates: {
      canonical,
      languages: {
        en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}${PAGE_PATH}`,
        ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}${PAGE_PATH}`,
        "x-default": `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}${PAGE_PATH}`,
      },
    },
  };
}

export default async function BestRoiPage() {
  const [propertiesData, seoResponse] = await Promise.all([
    CachedFetch<IPropertyResponse>(
      "properties?filter[best_roi]=true&per_page=6",
    ),
    getBestRoiSeo(),
  ]);
  const seo = seoResponse?.data;
  const faqData = normalizeFaqs(seo?.faqs);
  const pageContent = stripFaqContent(cleanText(seo?.content));

  return (
    <div>
      <div className="bg-white shadow-md overflow-hidden">
        <div className="h-[350px] relative">
          <Image
            src="/assets/images/Group 43213.png"
            alt="Banner Background"
            className="absolute inset-0 w-full h-full object-cover"
            width={1400}
            height={350}
            priority
            fetchPriority="high"
            sizes="100vw"
            quality={65}
          />
          <div className="absolute inset-0 bg-black/30"></div>
          <div className="custom-container relative flex h-full items-start justify-center pt-[60px] md:pt-[80px] z-10">
            <div className="text-center">
              <h1 className="font-bold text-[32px] leading-[40px] md:text-[48px] md:leading-[56px] text-white">
                Best ROI
              </h1>
              <p className="py-[15px] text-white/95 text-[15px] md:text-[18px] leading-[24px] max-w-2xl mx-auto drop-shadow-sm">
                {cleanText(seo?.description) ||
                  "Discover exclusive properties offering high return opportunities tailored to your investment goals."}
              </p>
            </div>
          </div>
        </div>
      </div>
      <BestRoiListings
        initialProperties={propertiesData.data}
        showMoreBtn={propertiesData.meta.last_page > 1 ? true : false}
      />
      {pageContent && (
        <section className="custom-container py-8 md:py-16">
          <div className="grid gap-8 lg:grid-cols-[minmax(220px,340px)_1fr] lg:gap-12">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <span className="text-[13px] font-semibold uppercase tracking-[0.18em] text-primary">
                ROI Investment Guide
              </span>
              <h2 className="mt-3 max-w-sm text-[30px] font-bold leading-[38px] text-black md:text-[36px] md:leading-[48px]">
                Find Dubai properties built for stronger returns
              </h2>
              <p className="mt-4 text-[16px] leading-[26px] text-gray-600">
                Review high-yield property types, top-performing areas, and the
                factors that shape long-term Dubai real estate ROI.
              </p>
              <div className="mt-10 rounded-[20px] border border-[#E8D39B] bg-[#FFF9EA] p-5 shadow-sm">
                <h3 className="text-[20px] font-bold leading-[28px] text-black">
                  Want higher ROI options?
                </h3>
                <p className="mt-2 text-[14px] leading-[22px] text-gray-600">
                  Tell us your investment goal and get high-yield Dubai property
                  recommendations from our advisors.
                </p>
                <div className="mt-5">
                  <ButtonCta
                    btn_text="Get ROI Investment Advice"
                    btn_class="flex w-full justify-center gap-2 items-center shadow-md text-[14px] bg-primary text-white backdrop-blur-md isolation-auto border-gray-50 before:absolute before:w-full before:transition-all before:duration-700 before:hover:w-full before:-left-full before:hover:left-0 before:rounded-md before:bg-secondary hover:text-gray-50 before:-z-10 before:aspect-square before:hover:scale-150 before:hover:duration-700 relative z-10 px-5 py-3 overflow-hidden border-2 rounded-lg group font-semibold"
                    form_title="Get expert advice on high ROI Dubai properties"
                    source="Best ROI sidebar CTA"
                  />
                </div>
              </div>
            </div>
            <div
              className="rich-editor-content rounded-[24px] border border-gray-100 bg-[#FBFBFB] p-5 text-[16px] leading-[28px] text-gray-700 shadow-sm md:p-8 [&_h1]:mt-8 [&_h1:first-child]:mt-0 [&_h1]:text-[28px] [&_h1]:leading-[36px] [&_h2]:mt-7 [&_h2]:text-[24px] [&_h2]:leading-[32px] [&_h3]:mt-5 [&_h3]:text-[20px] [&_h3]:leading-[28px] [&_li]:pl-1 [&_p]:mb-4 [&_ul]:mb-5 [&_ul]:grid [&_ul]:gap-1"
              dangerouslySetInnerHTML={{ __html: pageContent }}
            />
          </div>
        </section>
      )}
      {faqData.length > 0 && (
        <div className="custom-container">
          <FAQ
            faqDataList={faqData}
            schemaId="https://www.apilproperties.com/best-roi#faq"
          />
        </div>
      )}
    </div>
  );
}
