import Image from "@/ar_components/ui/ImageComponent";
import Calculator from "./Calculator";
// import Link from "next/link";
import FAQ from "@/ar_components/ui/faqs";
import type { Metadata } from "next";
import { CachedFetchAr } from "@/utils/fetchAr";
import { cache } from "react";

import { MortgageData } from "@/types/mortgage";
import BasicConsultationForm from "@/ar_components/inquiry/BasicConsultationForm";
import Breadcrumbs, {
  type BreadcrumbItem,
} from "@/ar_components/apil-ui/seo/Breadcrumbs";
import { WebPageSchema } from "@/components/ar_components/apil-ui/structured-data";
// import LeadForm from "@/ar_components/inquiry/LeadForm";
import ButtonCta from "@/ar_components/inquiry/popups/ButtonCta";
import t from "@/utils/translate";

export const revalidate = 0;

const getMortgageData = cache(async () => {
  return CachedFetchAr<MortgageData>("mortgage?");
});

// Function to generate metadata dynamically for the Mortgage Page
export async function generateMetadata(): Promise<Metadata> {
  // Fetch mortgage data
  const { data } = await getMortgageData();
  const mortgageInfo = data[0];

  // Return metadata with SEO data or default values if unavailable
  return {
    title:
      mortgageInfo?.seo_data?.meta_title ?? "حاسبة الرهن العقاري أبيل العقارية",
    description:
      mortgageInfo?.seo_data?.meta_description ??
      "حاسبة الرهن العقاري من شركة أبيل العقارية في دبي",
    keywords: mortgageInfo?.seo_data?.meta_keyword ?? "حاسبة الرهن العقاري",
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/mortgage`,
      languages: {
        ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/mortgage`,
        en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/mortgage`,
        "x-default": `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/mortgage`,
      },
    },
  };
}

export default async function MortgagePage() {
  const { data } = await getMortgageData();
  if (!data || data.length === 0) {
    return (
      <p className="text-center text-red-500">
        Error: No mortgage data available.
      </p>
    );
  }

  const mortgageInfo = data[0];
  const { header, need, sure, faqs } = mortgageInfo;
  const firstBox = need.needs.find((item) => !item.description);
  const otherBoxes = need.needs.filter((item) => item.description);

  // //meta data
  // metadata.title = mortgageInfo.seo_data.meta_title;
  // metadata.description = mortgageInfo.seo_data?.meta_description;
  // metadata.keywords = mortgageInfo.seo_data.meta_keyword;
  // metadata.alternates = metadata.alternates || {};
  // metadata.alternates.canonical = mortgageInfo.seo_data?.permalink;

  // schema code
  const breadcrumbItems: BreadcrumbItem[] = [
    { label: t("mortgage.breadcrumb_home"), href: "/ar" },
    { label: "الإمارات العربية المتحدة", href: "/ar/uae" },
    { label: t("mortgage.breadcrumb_mortgage"), href: "/ar/mortgage" },
  ];

  return (
    <div>
      <WebPageSchema
        id="ar-mortgage-page-schema"
        schemaId={`${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/mortgage#webpage`}
        url={`${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/mortgage`}
        name="حاسبة الرهن العقاري"
        description="احسب دفعات الرهن العقاري واستكشف معلومات التمويل لشراء عقار في الإمارات العربية المتحدة."
        inLanguage="ar-AE"
        isPartOf={{
          "@id": `${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/#website`,
        }}
        breadcrumb={{
          "@id": `${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/mortgage#breadcrumb`,
        }}
        publisher={{ "@id": "https://www.apilproperties.com/#organization" }}
      />
      <Breadcrumbs
        items={breadcrumbItems}
        schemaId="ar-mortgage-breadcrumb-schema"
        schemaUrl={`${process.env.NEXT_PUBLIC_AR_BASE_URL || ""}/mortgage`}
      />
      <div
        className="h-[300px] flex flex-col items-center justify-start bg-cover bg-center pt-12"
        style={{
          backgroundImage: `url(${process.env.NEXT_PUBLIC_IMG_URL}/${
            header?.header_image || process.env.NEXT_PUBLIC_DEFAULT_IMG_URL
          })`,
        }}
      >
        <h1 className="text-[24px] sm:text-[30px] md:text-[50px] text-white leading-[30px] sm:leading-[40px] md:leading-[64px] font-bold text-center px-4">
          {header.header_title || t("mortgage.page_title")}
        </h1>
        <div
          className="rich-editor-content text-xl !text-white text-center"
          dangerouslySetInnerHTML={{
            __html: header.header_description || t("mortgage.page_description"),
          }}
        ></div>
      </div>
      <div className="relative px-6 md:px-[86px] pt-[850px] md:pt-[430px] bg-gradient-to-b from-[#F2FBFF] to-[#FDFEFF] border-b-[8px] border-[#E3F7FF]">
        <div className="absolute top-[-130px] inset-0 px-6 md:px-[86px] ">
          <Calculator purchasePrice={10000000} status={"Ready"} />
        </div>
        <div className="py-20">
          <h2 className="text-[24px] sm:text-[28px] md:text-[40px] text-black leading-[30px] sm:leading-[36px] md:leading-[48px] font-bold text-right w-full md:w-[75%]">
            {need.heading}
          </h2>
          <div className="flex flex-col md:flex-row justify-between gap-5 pt-[30px]">
            {firstBox && (
              <div className=" w-full md:w-[33%] shadow-md bg-white p-[30px] rounded-2xl flex flex-col justify-between gap-10">
                <div>
                  <Image
                    src={`${firstBox.image}`}
                    alt={firstBox.img_alt_text || "صورة الرهن العقاري"}
                    width={124}
                    height={44}
                  />
                </div>
                <div className="z-[500]">
                  <h3 className=" text-[24px] sm:text-[28px] pb-8 md:text-[36px] text-black leading-[30px] sm:leading-[36px] md:leading-[44px] font-bold text-right">
                    {firstBox.title}
                  </h3>

                  {/* <LeadForm
                    btn_text={t("mortgage.get_mortgage_quote")}
                    btn_class=" py-3 md:py-[15px] w-fit px-6 md:px-20 bg-primary text-white text-base rounded-md"
                  /> */}
                  <ButtonCta
                    btn_text={t("mortgage.get_mortgage_quote")}
                    form_title="احصل على الأسعار الحالية والتوافر الآن"
                    source={"mortgage"}
                  />
                </div>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full md:w-[65%]">
              {otherBoxes.map((item, index) => (
                <div
                  key={index}
                  className="bg-white rounded-2xl shadow-md px-[25px] py-4 flex flex-col gap-2 w-full h-[170px]"
                >
                  <Image
                    src={item.image}
                    alt={item.img_alt_text || "صورة الرهن العقاري"}
                    width={50}
                    height={50}
                    className="pb-[14px]"
                  />
                  <h3 className="text-black text-[22px] leading-[26px] font-bold">
                    {item.title}
                  </h3>
                  <div
                    className="rich-editor-content text-sm text-black"
                    dangerouslySetInnerHTML={{ __html: item.description ?? "" }}
                  ></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* section  3 */}
      <div className="py-10 md:pt-20 px-6 md:px-[86px]">
        <div className="bg-[#EFF5FF] rounded-[30px] p-5 md:p-[60px] flex flex-col md:flex-row justify-between gap-10 md:gap-20">
          <div className="w-full md:w-1/2">
            <h2 className="text-[24px] sm:text-[28px] md:text-[36px] text-black leading-[30px] sm:leading-[36px] md:leading-[44px] font-bold text-right">
              {sure.sure_title}
            </h2>
            <div
              className="rich-editor-content text-lg text-black pb-9"
              dangerouslySetInnerHTML={{ __html: sure.sure_description }}
            ></div>

            {/* <LeadForm
              btn_text={t("mortgage.explore_rent_or_buy")}
              btn_class="py-3 md:py-[15px] px-4 md:px-7  bg-primary text-white text-base rounded-md"
            /> */}
            <ButtonCta
              btn_text={t("mortgage.explore_rent_or_buy")}
              form_title="احصل على الأسعار الحالية والتوافر الآن"
              source={"mortgage"}
            />
          </div>
          <div className="w-full md:w-1/2 mt-10 md:mt-0">
            <Image
              src={sure.sure_image}
              alt={sure.sure_img_alt_text || "صورة معلومات الرهن العقاري"}
              width={260}
              height={240}
              className="mx-auto md:float-left"
            />
          </div>
        </div>
      </div>

      {/* Faqs */}
      <FAQ
        faqDataList={faqs}
        schemaId={`${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/mortgage#faq`}
      />
      {/* Contact */}
      <div className="px-6 md:px-[86px] pb-8 md:pb-20">
        <BasicConsultationForm
          source={t("mortgage.contact_form_source")}
          imageUrl="/assets/images/form-bg.png"
        />
      </div>
    </div>
  );
}
