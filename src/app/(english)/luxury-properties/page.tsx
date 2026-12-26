import Image from "next/image";
import ImageComponent from "@/en_components/ui/ImageComponent";
import Faq from "@/en_components/ui/faqs";
import PropertiesSection from "@/components/apil-ui/shared/PropertiesSection";
import { Fetch } from "@/utils/fetch";
import { ILuxuryResponse } from "@/types/luxury";
import Breadcrumbs, {
  type BreadcrumbItem,
} from "@/components/apil-ui/seo/Breadcrumbs";
import {
  ItemListSchema,
  WebPageSchema,
} from "@/components/apil-ui/structured-data";
import type { Metadata } from "next";
import SearchFilter from "@/en_components/search/SearchFilter";
import type { IPropertyResponse } from "@/types/property";
import ButtonCta from "@/en_components/inquiry/popups/ButtonCta";
import { resolvePropertyListingSearchParams } from "@/utils/relatedListings";
import { withDefaultPropertySort } from "@/utils/propertySort";
import { buildCanonicalUrl } from "@/utils/commonListingContent";
import {
  appendPropertyPaginationReference,
  buildPropertyPaginationRoute,
  getPropertyPaginationSeoState,
} from "@/utils/propertyPaginationSeo";
import { getPropertyPaginationSchemaState } from "@/utils/structured-data";

interface Props {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}
// Function to generate metadata dynamically for the Luxury Property page
export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const resolvedSearchParams = await searchParams;
  const resLuxury = await Fetch<ILuxuryResponse>("luxury-property");
  const LuxuryProperty = resLuxury.data[0];
  const paginationSeo = getPropertyPaginationSeoState({
    route: "/luxury-properties",
    searchParams: resolvedSearchParams,
    locale: "en",
  });
  const title = LuxuryProperty?.seo_data?.meta_title ?? "Default Title ";
  const description =
    LuxuryProperty?.seo_data?.meta_description ??
    "Default discription ! Apil Properties Real Estate Company in Dubai";
  const canonicalUrl = buildCanonicalUrl(paginationSeo.canonicalRoute);
  const arabicUrl = buildCanonicalUrl(
    buildPropertyPaginationRoute("/ar/luxury-properties", paginationSeo.page),
  );

  return {
    ...(paginationSeo.shouldNoIndex
      ? { robots: { index: false, follow: true } }
      : {}),
    title: appendPropertyPaginationReference(title, paginationSeo.page, "en"),
    description: appendPropertyPaginationReference(
      description,
      paginationSeo.page,
      "en",
    ),
    keywords: LuxuryProperty?.seo_data?.meta_keyword ?? "luxury property",
    alternates: {
      canonical: canonicalUrl,
      languages: {
        en: canonicalUrl,
        ar: arabicUrl,
        "x-default": canonicalUrl,
      },
    },
  };
}

export default async function LuxuryPropertyPage({ searchParams }: Props) {
  const resolvedSearchParams = await searchParams;
  const paginationSeo = getPropertyPaginationSeoState({
    route: "/luxury-properties",
    searchParams: resolvedSearchParams,
    locale: "en",
  });
  const paginationSchema = getPropertyPaginationSchemaState({
    route: "/luxury-properties",
    paginationSeo,
  });
  const apiSearchParams =
    await resolvePropertyListingSearchParams(resolvedSearchParams);
  const normalizedSearchQuery = Object.fromEntries(apiSearchParams.entries());
  const resLuxury = await Fetch<ILuxuryResponse>("luxury-property");
  const LuxuryProperty = resLuxury.data[0];
  const propertySearchParams = withDefaultPropertySort(apiSearchParams);
  propertySearchParams.set("per_page", "6");
  propertySearchParams.set("filter[luxury]", "1");
  const response = await Fetch<IPropertyResponse>(
    `properties?${propertySearchParams.toString()}`,
  );
  const data = response.data;

  const breadcrumbItems: BreadcrumbItem[] = [
    {
      label: "Home",
      href: "/",
    },
    {
      label: "Luxury Properties",
      href: "/luxury-properties",
    },
  ];
  const schemaName = appendPropertyPaginationReference(
    "Luxury Properties in Dubai",
    paginationSeo.page,
    "en",
  );
  const schemaDescription =
    paginationSeo.isSecondaryPage && paginationSeo.heroDescription
      ? paginationSeo.heroDescription
      : "Explore luxury properties in Dubai including villas, apartments, penthouses and townhouses with available listings, prices, sizes and property details.";
  const propertyListId = `${paginationSchema.pageUrl}#propertylist`;
  const itemlist = data.map((property) => {
    const url = buildCanonicalUrl(`/property-detail/${property.slug}`);

    return {
      name: property.name,
      url,
      itemId: `${url}#property`,
      schemaType: `${property.category || ""} ${property.property_type || ""}`,
      price: property.price,
      priceCurrency: "AED",
      numberOfBedrooms: property.bedroom ?? undefined,
      numberOfBathroomsTotal: property.no_of_bathroom ?? undefined,
    };
  });

  return (
    <div>
      <WebPageSchema
        id="luxury-properties-webpage-schema"
        schemaId={`${paginationSchema.pageUrl}#webpage`}
        url={paginationSchema.pageUrl}
        name={schemaName}
        description={schemaDescription}
        isPartOf={{ "@id": `${buildCanonicalUrl("/")}#website` }}
        mainEntity={{ "@id": propertyListId }}
        publisher={{ "@id": `${buildCanonicalUrl("/")}#organization` }}
      />
      {itemlist.length ? (
        <ItemListSchema
          id="luxury-properties-itemlist-schema"
          schemaId={propertyListId}
          name={schemaName}
          items={itemlist}
          itemType="property"
          inferBedroomsFromUrl
        />
      ) : null}
      <div className="">
        <div className="custom-container pb-10">
          <div className="relative overflow-visible rounded-2xl flex flex-col justify-center py-10">
            <Image
              src={`https://d2vz8s9a2x55ru.cloudfront.net/${LuxuryProperty.banner_image}`}
              alt={
                LuxuryProperty?.luxury_property_name ||
                "Luxury Properties banner"
              }
              fill
              priority
              fetchPriority="high"
              sizes="100vw"
              quality={65}
              className="rounded-2xl object-cover"
            />
            <div className="absolute inset-0 rounded-2xl bg-black/10" />
            <h1 className="relative z-10 text-[30px] leading-10 px-5 md:px-0 md:text-[50px] md:leading-[60px] font-semibold text-center text-white">
              {LuxuryProperty?.luxury_property_name || "Default Heading"}
            </h1>
            {paginationSeo.isSecondaryPage &&
            LuxuryProperty?.seo_data?.meta_description ? (
              <p className="relative z-10 mx-auto mt-4 max-w-3xl px-5 text-center text-base leading-7 text-white md:px-0">
                {LuxuryProperty.seo_data.meta_description}
              </p>
            ) : null}
            <div className="relative z-10 px-5 md:px-28 mt-10 z-[710]">
              <SearchFilter searchParams={resolvedSearchParams} />
            </div>
          </div>
        </div>
        <Breadcrumbs
          items={breadcrumbItems}
          schemaId="luxury-properties-breadcrumb-schema"
          schemaUrl={paginationSchema.pageUrl}
        />
        <PropertiesSection
          title="Luxury Properties"
          properties={data}
          pagination={{
            currentPage: response.meta.current_page,
            lastPage: response.meta.last_page,
            basePath: "/luxury-properties",
            queryParams: normalizedSearchQuery,
          }}
        />
        {!paginationSeo.isSecondaryPage ? (
          <>
            {/* Best Luxury Properties  */}
            <div className="py-10 md:py-20 custom-container flex flex-col md:flex-row gap-10 md:gap-20 items-center">
              <div className="w-full md:w-1/2">
                <ImageComponent
                  src={
                    LuxuryProperty?.best_luxury?.best_luxury_image ||
                    "/assets/images/Group 43113.png"
                  }
                  alt="alt text"
                  width={540}
                  height={480}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  quality={70}
                  className="mx-auto"
                />
              </div>

              {/* Right Text Section */}
              <div className="w-full md:w-1/2 text-center md:text-left">
                <h2 className="text-[32px] md:text-[40px] leading-[38px] md:leading-[48px] text-black font-bold">
                  {LuxuryProperty?.best_luxury?.best_luxury_title}
                </h2>
                <div
                  className="rich-editor-content text-sm md:text-base text-black pt-3"
                  dangerouslySetInnerHTML={{
                    __html:
                      LuxuryProperty?.best_luxury?.best_luxury_description ||
                      "",
                  }}
                />
                <h3 className="text-[22px] md:text-[28px] leading-[30px] md:leading-[38px] text-[#E7632B] pl-5 mt-10 font-light relative">
                  <span className="absolute left-[-10px] top-0 h-full w-[6px] bg-[#E7632B] rounded-lg"></span>
                  <i>{LuxuryProperty?.best_luxury?.best_luxury_tagline}</i>
                </h3>
              </div>
            </div>

            {/* Assembly */}
            <div className="py-10 md:py-20 custom-container flex flex-col-reverse md:flex-row pb-20 gap-10 md:gap-20 items-center">
              {/* Left Text Section */}
              <div className="w-full md:w-1/2 text-center md:text-left">
                <h2 className="text-[32px] md:text-[40px] leading-[38px] md:leading-[48px] text-black font-bold">
                  {LuxuryProperty?.assembly?.assembly_title || "Default Title"}
                </h2>
                <div
                  className="rich-editor-content text-sm md:text-base text-black pt-3"
                  dangerouslySetInnerHTML={{
                    __html:
                      LuxuryProperty?.assembly?.assembly_description || " ",
                  }}
                />

                <h3 className="text-[22px] md:text-[28px] leading-[30px] md:leading-[38px] text-[#E7632B] pl-5  mt-10 font-light relative">
                  <span className="absolute left-0 top-0 h-full w-[6px] bg-[#E7632B] rounded-lg mr-3"></span>
                  <i className="">
                    {LuxuryProperty?.assembly?.assembly_tagline ||
                      "Default Tagline"}
                  </i>
                </h3>
              </div>

              {/* Right Image Section */}
              <div className="w-full md:w-1/2">
                <ImageComponent
                  src={
                    LuxuryProperty?.assembly?.assembly_image ||
                    "/assets/images/Group 43113.png"
                  }
                  alt="alt text"
                  width={540}
                  height={480}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  quality={70}
                  className="mx-auto"
                />
              </div>
            </div>

            {/* Type */}
            <div className="pt-10  custom-container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {LuxuryProperty?.type.map((item, index) => (
                <div
                  key={index}
                  className="border border-[#ECECEC] shadow-md rounded-[20px] p-[25px]"
                >
                  <ImageComponent
                    src={item.image || "/assets/images/Group 43125.svg"}
                    alt={item.title || "Default title"}
                    width={60}
                    height={60}
                    className="mx-auto"
                  />
                  <h3 className="text-[18px] md:text-[22px] leading-[24px] md:leading-[28px] text-black font-bold pt-5 text-center">
                    {item.title || "Default Title"}
                  </h3>
                  <div
                    className="rich-editor-content text-[14px] md:text-[15px] leading-[20px] md:leading-[22px] text-black pt-3 text-center"
                    dangerouslySetInnerHTML={{ __html: item.description || "" }}
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-center md:pb-20 py-10">
              <ButtonCta
                btn_text={`See Available Luxury Listings`}
                form_title={`Explore Our Exclusive Luxury Property Listings`}
                source={`List Your Property Page`}
              />
            </div>
          </>
        ) : null}
      </div>
      {!paginationSeo.isSecondaryPage ? (
        <>
          {/* invest */}
          <div className="bg-[#F4FCFF] py-20 custom-container">
            {/* Main Title */}
            <h2 className="text-[28px] lg:text-[40px] text-black leading-[36px] lg:leading-[48px] text-center font-bold">
              Buy Or Invest In Luxury Real Estate Property
              <br /> with APIL Properties
            </h2>

            {/* Content Wrapper */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5 pt-10">
              {/* Large Box */}
              <div className="w-full lg:w-[50%] rounded-2xl shadow-xl p-7 bg-white">
                <div className="flex items-center gap-5">
                  <div className="bg-[#FFF3CF] rounded-full w-[60px] h-[60px] flex items-center justify-center">
                    <ImageComponent
                      src={
                        LuxuryProperty?.investment[0]?.image ||
                        "/assets/images/default-image.png"
                      }
                      alt={
                        LuxuryProperty?.investment[0]?.title || "Default Title"
                      }
                      width={35}
                      height={35}
                      className=""
                    />
                  </div>
                  <h3 className="text-[22px] leading-[28px] font-bold text-black">
                    {LuxuryProperty?.investment[0]?.title || "Default Title"}
                  </h3>
                </div>
                <div
                  className="rich-editor-content text-base text-black pt-5"
                  dangerouslySetInnerHTML={{
                    __html: LuxuryProperty?.investment[0]?.description || "",
                  }}
                />
              </div>

              {/* Small Boxes */}
              <div className="flex flex-wrap lg:flex-nowrap items-start justify-center lg:justify-between gap-5 lg:h-[258px]">
                {LuxuryProperty?.investment
                  ?.filter((item) => !item.description)
                  .map((item, index) => (
                    <div
                      key={index}
                      className="w-full lg:w-auto rounded-2xl shadow-xl p-7 bg-white flex flex-col justify-start h-full"
                    >
                      <div className="bg-[#FFF3CF] rounded-full w-[40px] h-[40px] flex items-center justify-center">
                        <ImageComponent
                          src={item.image || "/assets/images/default-image.png"}
                          alt={item.title || "Default Title"}
                          width={25}
                          height={25}
                          className=""
                        />
                      </div>
                      <h3 className="text-[18px] leading-[24px] font-bold text-black pt-5">
                        {item.title || "Default Title"}
                      </h3>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Help */}
          <div className="px-5 custom-container py-20">
            <div className="bg-[#EFF5FF] rounded-[30px] p-8 md:p-14 flex flex-col md:flex-row gap-10 md:gap-14 relative">
              {/* Left Text Section */}
              <div className="w-full md:w-[50%]">
                <h2 className="text-[28px] md:text-[40px] leading-[36px] md:leading-[48px] text-black font-bold">
                  {LuxuryProperty?.help?.help_title || "Default Title"}
                </h2>
                <div
                  className="rich-editor-content text-[16px] md:text-[18px] leading-[24px] md:leading-[26px] text-black pt-3"
                  dangerouslySetInnerHTML={{
                    __html: LuxuryProperty?.help?.help_description || "",
                  }}
                />
                <div className="pt-10">
                  <ButtonCta
                    btn_text={`Request Private Viewing`}
                    form_title={`Book your private viewing with our experts now`}
                    source={`List Your Property Page`}
                  />
                </div>
              </div>

              {/* Right Highlights Section */}
              <div className="w-full md:w-[50%]">
                <ul className="space-y-5">
                  {LuxuryProperty?.help?.help_highlights?.map((item, index) => (
                    <li
                      key={index}
                      className="text-[14px] md:text-[16px] leading-[20px] md:leading-[22px] text-black flex gap-4 items-center"
                    >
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
                      {item.highlight}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Background Image */}
              <Image
                src={"/assets/images/helpv.png"}
                alt="help section"
                width={258}
                height={142}
                className="hidden sm:block absolute left-[20px] md:left-[60px] bottom-0"
              />
            </div>
          </div>

          {/* Community */}
          <div className="custom-container pb-20 bg-gradient-to-b from-white to-[#EFF5FF]">
            <h2 className="text-[32px] md:text-[40px] leading-[38px] md:leading-[48px] text-black font-bold text-center">
              APIL Properties&apos; broad range of luxury properties in Dubai
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 py-9">
              {/* Box 1 */}

              {LuxuryProperty?.broad_range.map((item) => (
                <div
                  key={item.title}
                  className="border border-[#ECECEC] rounded-[20px] p-0 bg-white"
                >
                  <div className="relative overflow-hidden w-full h-[200px] rounded-t-[20px] px-7 flex flex-row justify-start items-end">
                    <Image
                      src={`https://d2vz8s9a2x55ru.cloudfront.net/${item.image}`}
                      alt={item.title || "Luxury property category"}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      quality={65}
                      className="object-cover"
                    />
                    <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent"></div>
                    <h3 className="text-3xl text-white z-10">{item.title}</h3>
                  </div>
                  <div className="p-9">
                    <div
                      className="rich-editor-content text-[15px] leading-[22px] text-black"
                      dangerouslySetInnerHTML={{
                        __html: item.description || " ",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-center">
              <ButtonCta
                btn_text={`Get Price & Investment Analysis`}
                form_title={`Get price insights and full investment analysis`}
                source={`List Your Property Page`}
              />
            </div>
          </div>
          <Faq
            faqDataList={LuxuryProperty?.faqs || []}
            schemaId={`${paginationSchema.pageUrl}#faq`}
          />
        </>
      ) : null}
    </div>
  );
}
