import Link from "next/link";
import NextImage from "next/image";
import Image from "@/ar_components/ui/ImageComponent";
import FAQ from "@/ar_components/ui/faqs";
import { CachedFetchAr } from "@/utils/fetchAr";

import type { Metadata } from "next";
import type { IFaq, ISeoData } from "@/types/common";
import Broker from "@/ar_components/Broker";
// import LeadForm from "@/ar_components/inquiry/LeadForm";
import Breadcrumbs, {
  type BreadcrumbItem,
} from "@/ar_components/apil-ui/seo/Breadcrumbs";
import { WebPageSchema } from "@/components/ar_components/apil-ui/structured-data";
import t from "@/utils/translate";
import ButtonCta from "@/ar_components/inquiry/popups/ButtonCta";

interface DutyList {
  title: string;
  description: string;
  existing_image: string;
  img_alt: string;
  list_name: string[];
}

interface PropertyData {
  your_property: {
    your_title: string;
    your_description: string;
    your_image: string;
    your_img_alt: string;
  };
  duty_part: {
    duty_title: string;
    duty_lists: DutyList[];
  };
  rest_leave_us: {
    rest_title: string;
    rest_small_title: string;
    rest_description: string;
    rest_image: string;
    rest_img_alt: string;
  };
  why_should_apil: {
    why_should_title: string;
    why_should_detail_lists: WhyShouldDetail[];
  };
  how_sell_property: {
    sell_title: string;
    sell_description: string;
    sell_list_title: string;
    sell_lists: ListName[];
    sell_description_title: string;
    sell_description_lists: sellDescriptionList[];
  };
  why_apil: {
    why_apil_title: string;
    why_apil_description: string;
    why_apil_image: string;
    why_apil_img_alt: string;
  };
  faqs: IFaq[];
  seo_data: ISeoData;
}
interface ListName {
  list_name: string;
}
interface sellDescriptionList {
  list_name: string;
}
interface WhyShouldDetail {
  title: string;
  description: string;
}

interface ApiResponse {
  data: PropertyData[];
}

export async function generateMetadata(): Promise<Metadata> {
  // Fetch property data
  const resListProperty = await CachedFetchAr<ApiResponse>("list-property?", 0);
  const listProperty = resListProperty.data[0];

  return {
    title: listProperty?.seo_data?.meta_title ?? "أبيل العقارية",
    description:
      listProperty?.seo_data?.meta_description ?? "شركة أبيل العقارية في دبي",
    keywords:
      listProperty?.seo_data?.meta_keyword ?? "أبيل العقارية, عقارات دبي",
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/list-your-property`,
      languages: {
        ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/list-your-property`,
        en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/list-your-property`,
        "x-default": `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/list-your-property`,
      },
    },
  };
}

const PropertyListing = async () => {
  const resListProperty = await CachedFetchAr<ApiResponse>("list-property?", 0);
  const listProperty = resListProperty.data[0];

  // breadcrubms schema data
  const breadcrumbItems: BreadcrumbItem[] = [
    { label: t("list_your_property.breadcrumb_home"), href: "/ar" },
    {
      label: t("list_your_property.breadcrumb_list_your_property"),
      href: "/ar/list-your-property",
    },
  ];

  return (
    <div>
      <WebPageSchema
        id="ar-list-your-property-page-schema"
        schemaId={`${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/list-your-property#webpage`}
        url={`${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/list-your-property`}
        name={
          listProperty?.seo_data?.meta_title ||
          "List Your Property for Sale or Rent"
        }
        description={
          listProperty?.seo_data?.meta_description ||
          "List your property with APIL Properties for sale or rent in Dubai and receive professional property marketing, valuation and transaction support."
        }
        inLanguage="ar-AE"
        isPartOf={{
          "@id": `${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/#website`,
        }}
        breadcrumb={{
          "@id": `${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/list-your-property#breadcrumb`,
        }}
        publisher={{ "@id": "https://www.apilproperties.com/#organization" }}
        mainEntity={{ "@id": "https://www.apilproperties.com/#organization" }}
      />
      <Breadcrumbs
        items={breadcrumbItems}
        schemaId="ar-list-your-property-breadcrumb-schema"
        schemaUrl={`${process.env.NEXT_PUBLIC_AR_BASE_URL || ""}/list-your-property`}
      />
      {/* Breadcrumbs */}
      <div className="w-full sm:w-auto py-5 sm:mb-0 custom-container">
        <ul className="flex flex-wrap gap-3 text-xs text-black">
          <li className="hover:text-primary cursor-pointer">
            <Link href={"/ar/sale"}>
              {t("list_your_property.back_to_search")}
            </Link>
          </li>
          <li className="truncate">
            <span className="text-[#999999]">
              {t("list_your_property.breadcrumb_home")} &nbsp; &gt; &nbsp;{" "}
              {t("list_your_property.breadcrumb_services")} &nbsp; &gt; &nbsp;
            </span>
            <span className="text-black">
              {t("list_your_property.breadcrumb_list_your_property")}
            </span>
          </li>
        </ul>
      </div>
      {/*List Your Property  */}
      <div className="custom-container pb-10 md:pb-20 flex flex-col md:flex-row justify-between items-center gap-10">
        <div className="w-full flex flex-col gap-5 pr-0 sm:pl-24">
          <h1 className="text-[32px] sm:text-[40px] md:text-[60px] leading-[36px] sm:leading-[48px] md:leading-[72px] text-black text-right font-bold">
            {listProperty?.your_property.your_title}
          </h1>
          <div
            className="rich-editor-content text-xl text-black"
            dangerouslySetInnerHTML={{
              __html: listProperty?.your_property.your_description || "",
            }}
          ></div>
          <ButtonCta
            btn_text="احجز استشارة مجانية"
            form_title="احجز استشارتك المجانية مع فريقنا"
            source="صفحة أدرج عقارك"
          />
        </div>
        <div className="w-full">
          <Image
            src={listProperty?.your_property?.your_image}
            width={684}
            height={465}
            alt={listProperty?.your_property?.your_img_alt}
            className="w-full md:w-[684px] h-auto"
          />
        </div>
      </div>
      {/* Why Should you list your property  */}

      <div className="bg-gradient-to-b from-[#F2FBFF] to-[#FDFEFF] py-10 md:py-20 custom-container flex flex-col items-center">
        <h2 className="max-w-3xl text-[28px] sm:text-[32px] md:text-[40px] leading-[36px] sm:leading-[38px] md:leading-[48px] text-black text-center font-bold">
          {listProperty?.why_should_apil.why_should_title}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 pt-6 sm:pt-10 gap-[20px] sm:gap-[30px]">
          {/* Box 1 */}
          {listProperty?.why_should_apil.why_should_detail_lists.map(
            (item, index) => (
              <div
                key={index}
                className="bg-white border border-[#DDDDDD] rounded-[20px] p-[20px] sm:p-[30px] shadow-md"
              >
                <h3 className="text-lg sm:text-xl text-black font-bold">
                  {item.title}
                </h3>
                <div
                  className="rich-editor-content text-[14px] sm:text-[15px] leading-[20px] sm:leading-[22px] text-black mt-3"
                  dangerouslySetInnerHTML={{ __html: item.description }}
                ></div>
              </div>
            ),
          )}
        </div>
        <div className="pt-10">
          <ButtonCta
            btn_text="احصل على تقييم مجاني للعقار"
            form_title="احصل على تقييم مجاني لعقارك من الخبراء"
            source="صفحة أدرج عقارك"
          />
        </div>
      </div>

      {/* How to sell a property in Dubai? */}
      <div className="relative py-10 md:py-20 custom-container">
        <div className="relative bg-secondary rounded-2xl md:rounded-[30px] md:rounded-tr-[90px] p-6 md:p-14 flex flex-col md:flex-row items-center justify-between space-y-6 md:space-y-0 md:space-x-5">
          {/* Column 1 start */}
          <div className="w-full md:w-1/2 space-y-6">
            <h2 className="text-3xl md:text-[40px] md:leading-[48px] text-white text-right font-semibold">
              {listProperty?.how_sell_property.sell_title ||
                t("list_your_property.how_to_sell_title")}
            </h2>
            <div
              className="rich-editor-content text-lg !text-white mt-3"
              dangerouslySetInnerHTML={{
                __html: listProperty?.how_sell_property.sell_list_title,
              }}
            ></div>
            <ul className="text-base text-white space-y-4">
              {listProperty?.how_sell_property.sell_lists.map((item, index) => (
                <li key={index} className="flex gap-3">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="18"
                    viewBox="0 0 20 18"
                  >
                    <path
                      id="Tick"
                      d="M38.515,69.031a.44.44,0,0,1-.378-.213c-1.639-2.743-6.008-8.58-6.052-8.638a.425.425,0,0,1,.045-.562l1.343-1.3a.445.445,0,0,1,.559-.047l4.392,3.011a53.678,53.678,0,0,1,7.416-7.722,27.439,27.439,0,0,1,3.323-2.465.445.445,0,0,1,.226-.061h2.172a.438.438,0,0,1,.41.278.425.425,0,0,1-.118.475,61.067,61.067,0,0,0-8.811,10.55c-2.437,3.542-4.129,6.451-4.146,6.48a.44.44,0,0,1-.378.217Z"
                      transform="translate(-32 -51.031)"
                      fill="#fff"
                    />
                  </svg>
                  {item.list_name}
                </li>
              ))}
            </ul>
            <ButtonCta
              btn_text={`ارفع تفاصيل العقار الآن`}
              form_title={`ارفع تفاصيل عقارك للبدء`}
              source={`List Your Property Page`}
            />
          </div>
          {/* Column 2 start */}
          <div className="w-full md:w-1/2 bg-white p-4 md:px-[30px] md:py-7 rounded-[20px]">
            <h3 className="text-lg md:text-[22px] md:leading-[28px] font-bold text-[#E7632B] pb-3">
              {listProperty?.how_sell_property?.sell_description_title ||
                t("list_your_property.how_to_sell_description_title")}
            </h3>
            <ul className="text-base text-black space-y-4">
              {listProperty?.how_sell_property.sell_description_lists.map(
                (item, index) => (
                  <li className="flex gap-3" key={index}>
                    {item.list_name}
                  </li>
                ),
              )}
            </ul>
          </div>
          <NextImage
            src={"/assets/images/upcp4.png"}
            width={196}
            height={153}
            alt="grid iamge"
            className="absolute top-0 right-0"
          />
        </div>
        <NextImage
          src={"/assets/images/h-grid.png"}
          width={1396}
          height={31}
          alt="grid iamge"
          className="absolute bottom-0 inset-x-0 hidden md:block"
        />
      </div>
      {/* Do Your Part of the Duty */}
      {listProperty?.duty_part.duty_lists[0] ? (
        <div className="bg-gradient-to-b from-[#F2FBFF] to-[#FDFEFF] py-10 md:py-20 custom-container flex flex-col items-center">
          <h2 className="text-[28px] sm:text-[32px] md:text-[40px] leading-[36px] sm:leading-[38px] md:leading-[48px] text-black text-center font-bold">
            {listProperty?.duty_part.duty_title ||
              t("list_your_property.duty_title")}
          </h2>

          {/* Row 1 Start */}
          {listProperty?.duty_part.duty_lists[0] ? (
            <div className="flex flex-col md:flex-row justify-between items-center gap-10 pt-6 pb-6 w-full">
              <div className="w-full md:w-1/2">
                <Image
                  src={
                    listProperty?.duty_part.duty_lists[0].existing_image ||
                    "images/property-dummy-img.jpeg"
                  }
                  alt={
                    listProperty?.duty_part.duty_lists[0]?.img_alt ||
                    "صورة العقار"
                  }
                  width={600}
                  height={400}
                  className="w-full h-auto"
                />
              </div>
              <div className="w-full md:w-1/2 space-y-4">
                <span className="mb-5 w-[60px] h-[60px] rounded-full bg-white shadow text-center text-secondary font-bold text-2xl py-3 px-[15px]">
                  {t("list_your_property.step_1")}
                </span>
                <h3 className="text-[28px] sm:text-[32px] md:text-[40px] leading-[36px] sm:leading-[40px] text-black font-bold">
                  {listProperty?.duty_part.duty_lists[0].title}
                </h3>
                <div
                  className="rich-editor-content text-base text-black"
                  dangerouslySetInnerHTML={{
                    __html: listProperty?.duty_part.duty_lists[0].description,
                  }}
                ></div>
                <ul className="flex flex-col gap-x-8 gap-y-5 pt-5 list-disc list-inside mt-2 text-sm text-black">
                  {listProperty?.duty_part.duty_lists[0]?.list_name?.map(
                    (item, index) => (
                      <li key={index} className="flex gap-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="20"
                          height="18"
                          viewBox="0 0 20 18"
                        >
                          <path
                            id="Tick"
                            d="M38.515,69.031a.44.44,0,0,1-.378-.213c-1.639-2.743-6.008-8.58-6.052-8.638a.425.425,0,0,1,.045-.562l1.343-1.3a.445.445,0,0,1,.559-.047l4.392,3.011a53.678,53.678,0,0,1,7.416-7.722,27.439,27.439,0,0,1,3.323-2.465.445.445,0,0,1,.226-.061h2.172a.438.438,0,0,1,.41.278.425.425,0,0,1-.118.475,61.067,61.067,0,0,0-8.811,10.55c-2.437,3.542-4.129,6.451-4.146,6.48a.44.44,0,0,1-.378.217Z"
                            transform="translate(-32 -51.031)"
                            fill="#0e69fe"
                          />
                        </svg>
                        {item}
                      </li>
                    ),
                  )}
                </ul>
              </div>
            </div>
          ) : (
            ""
          )}

          {/* Row 2 Start */}
          {listProperty?.duty_part.duty_lists[1] ? (
            <div className="flex flex-col md:flex-row justify-between items-center gap-10 pt-6 pb-6 w-full">
              <div className="w-full md:w-1/2 space-y-4">
                <span className="mb-5 w-[60px] h-[60px] rounded-full bg-white shadow text-center text-secondary font-bold text-2xl py-3 px-[15px]">
                  {t("list_your_property.step_2")}
                </span>
                <h3 className="text-[28px] sm:text-[32px] md:text-[40px] leading-[36px] sm:leading-[40px] text-black font-bold">
                  {listProperty?.duty_part.duty_lists[1].title}
                </h3>
                <div
                  className="rich-editor-content text-base text-black"
                  dangerouslySetInnerHTML={{
                    __html: listProperty?.duty_part.duty_lists[1].description,
                  }}
                ></div>
                <ul className="flex flex-col gap-x-8 gap-y-5 pt-5 list-disc list-inside mt-2 text-sm text-black">
                  {listProperty?.duty_part.duty_lists[1]?.list_name?.map(
                    (item, index) => (
                      <li key={index} className="flex gap-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="20"
                          height="18"
                          viewBox="0 0 20 18"
                        >
                          <path
                            id="Tick"
                            d="M38.515,69.031a.44.44,0,0,1-.378-.213c-1.639-2.743-6.008-8.58-6.052-8.638a.425.425,0,0,1,.045-.562l1.343-1.3a.445.445,0,0,1,.559-.047l4.392,3.011a53.678,53.678,0,0,1,7.416-7.722,27.439,27.439,0,0,1,3.323-2.465.445.445,0,0,1,.226-.061h2.172a.438.438,0,0,1,.41.278.425.425,0,0,1-.118.475,61.067,61.067,0,0,0-8.811,10.55c-2.437,3.542-4.129,6.451-4.146,6.48a.44.44,0,0,1-.378.217Z"
                            transform="translate(-32 -51.031)"
                            fill="#0e69fe"
                          />
                        </svg>
                        {item}
                      </li>
                    ),
                  )}
                </ul>
              </div>
              <div className="w-full md:w-1/2">
                <Image
                  src={
                    listProperty?.duty_part.duty_lists[1]?.existing_image ||
                    "images/property-dummy-img.jpeg"
                  }
                  alt={
                    listProperty?.duty_part.duty_lists[1]?.img_alt ||
                    "صورة العقار"
                  }
                  width={600}
                  height={400}
                  className="w-full h-auto"
                />
              </div>
            </div>
          ) : (
            ""
          )}

          {/* Row 3 Start */}
          {listProperty?.duty_part.duty_lists[2] ? (
            <div className="flex flex-col md:flex-row justify-between items-center gap-10 pt-6 pb-6 w-full">
              <div className="w-full md:w-1/2">
                <Image
                  src={
                    listProperty?.duty_part.duty_lists[2]?.existing_image ||
                    "images/property-dummy-img.jpeg"
                  }
                  alt={
                    listProperty?.duty_part.duty_lists[2]?.img_alt ||
                    "صورة العقار"
                  }
                  width={600}
                  height={400}
                  className="w-full h-auto"
                />
              </div>
              <div className="w-full md:w-1/2 space-y-4">
                <span className="mb-5 w-[60px] h-[60px] rounded-full bg-white shadow text-center text-secondary font-bold text-2xl py-3 px-[15px]">
                  {t("list_your_property.step_3")}
                </span>
                <h3 className="text-[28px] sm:text-[32px] md:text-[40px] leading-[36px] sm:leading-[40px] text-black font-bold">
                  {listProperty?.duty_part.duty_lists[2]?.title}
                </h3>
                <div
                  className="rich-editor-content text-base text-black"
                  dangerouslySetInnerHTML={{
                    __html:
                      listProperty?.duty_part.duty_lists[2]?.description ||
                      "null",
                  }}
                ></div>
              </div>
            </div>
          ) : (
            ""
          )}
        </div>
      ) : (
        ""
      )}

      {/* Rest Leave Us Details */}
      {listProperty?.rest_leave_us.rest_title ? (
        <div className="py-10 md:py-20 custom-container flex gap-8 md:gap-20 flex-col md:flex-row items-center justify-between">
          <div className="w-full md:w-1/2">
            <Image
              src={
                listProperty?.rest_leave_us?.rest_image ||
                "images/property-dummy-img.jpeg"
              }
              alt={listProperty?.rest_leave_us?.rest_img_alt || "صورة العقار"}
              width={500}
              height={520}
              className="w-full h-auto"
            />
          </div>
          <div className="w-full md:w-1/2 space-y-5">
            <h2 className="max-w-xl text-[28px] sm:text-[32px] md:text-[40px] leading-[36px] sm:leading-[40px] md:leading-[48px] text-black font-bold">
              {listProperty?.rest_leave_us.rest_title ||
                t("list_your_property.rest_leave_us_title")}
            </h2>
            <h3 className="text-[20px] sm:text-[22px] md:text-[24px] leading-6 text-black font-bold">
              {listProperty?.rest_leave_us.rest_small_title ||
                t("list_your_property.rest_leave_us_small_title")}
            </h3>
            <div
              className="rich-editor-content text-black text-base pb-6 sm:pb-10"
              dangerouslySetInnerHTML={{
                __html: listProperty?.rest_leave_us.rest_description,
              }}
            ></div>
          </div>
        </div>
      ) : (
        ""
      )}

      {/* Why Apil Properties Details */}
      {listProperty?.why_apil ? (
        <div className="custom-container">
          <div className="relative bg-[#0D183C] rounded-2xl md:rounded-[30px] md:rounded-tr-[90px] flex flex-wrap items-center justify-between space-y-6 md:space-y-0">
            {/* column 1 start */}
            <div className="w-full md:w-1/2 space-y-[22px] p-6 md:p-14 ">
              <h2 className="text-3xl md:text-[40px] md:leading-[48px] !text-white text-right font-semibold">
                {listProperty?.why_apil.why_apil_title ||
                  "لماذا أبيل العقارية؟"}
              </h2>
              <div
                className="rich-editor-content text-lg !text-white mt-3"
                dangerouslySetInnerHTML={{
                  __html: listProperty?.why_apil.why_apil_description || "",
                }}
              ></div>
              <ButtonCta
                btn_text="طلب مكالمة من الوسيط"
                form_title="اطلب مكالمة سريعة من وسيطنا"
                source="صفحة أدرج عقارك"
              />
            </div>
            {/* column 2 start */}
            <div className="w-full md:w-1/2 ">
              <Image
                src={
                  listProperty?.why_apil.why_apil_image ||
                  "images/property-dummy-img.jpeg"
                }
                width={513}
                height={465}
                alt={listProperty?.why_apil.why_apil_img_alt || "صورة العقار"}
                className="p-0 m-0"
              />
            </div>
            <div className="w-full md:w-1/2 ">
              <NextImage
                src={"/assets/images/upcp4.png"}
                width={196}
                height={153}
                alt="grid iamge"
                className="absolute top-0 right-0"
              />
            </div>
          </div>
        </div>
      ) : (
        ""
      )}
      {/* FAQs */}
      <div>
        <FAQ
          faqDataList={
            Array.isArray(listProperty?.faqs)
              ? listProperty?.faqs
              : [listProperty?.faqs]
          }
          schemaId={`${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/list-your-property#faq`}
        />
      </div>
      {/* Find Best Broker (agent) */}
      <div className="custom-container">
        <Broker />
      </div>
    </div>
  );
};
export default PropertyListing;
