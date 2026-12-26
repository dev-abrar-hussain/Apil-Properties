import React from "react";
import VideoCard from "@/en_components/VideoCard";
import ImageComponent from "@/en_components/ui/ImageComponent";
import Image from "next/image";
import Breadcrumbs, {
  type BreadcrumbItem,
} from "@/components/apil-ui/seo/Breadcrumbs";
import { Fetch } from "@/utils/fetch";
import BasicConsultationForm from "@/en_components/inquiry/BasicConsultationForm";
import type { Metadata } from "next";
// import Head from "next/head";
import { IAboutData, IaboutPageApiResponse } from "@/types/about";
import VideoSchema from "../schema/Video";
// import Link from "next/link";
// import LeadForm from "@/en_components/inquiry/LeadForm";
import ButtonCta from "@/en_components/inquiry/popups/ButtonCta";
import { WebPageSchema } from "@/components/apil-ui/structured-data";

export async function generateMetadata(): Promise<Metadata> {
  const { data } =
    await Fetch<IaboutPageApiResponse<IAboutData[]>>("about-apil");
  const about: IAboutData = data[0];

  //
  return {
    title: about?.seo_data?.meta_title || "Default Meta Title",
    description:
      about?.seo_data?.meta_description || "Default Meta Description",
    keywords: about?.seo_data?.meta_keyword || "Default Meta Keywords",
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/about`,
      languages: {
        en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/about`,
        ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/about`,
        "x-default": `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/about`,
      },
    },
  };
}

const page: React.FC = async () => {
  const { data } =
    await Fetch<IaboutPageApiResponse<IAboutData[]>>("about-apil");

  const about: IAboutData = data[0];

  // If no about data available, return loading screen or handle it accordingly
  if (!about || !about.seo_data) {
    return <div>Loading...</div>;
  }

  const breadcrumbItems: BreadcrumbItem[] = [
    {
      label: "Home",
      href: "/",
    },
    {
      label: "About",
      href: "/about",
    },
  ];

  return (
    <>
      <main className="flex flex-col space-y-4">
        {/* schema start */}
        <Breadcrumbs
          items={breadcrumbItems}
          schemaId="about-breadcrumb-schema"
        />
        <WebPageSchema
          id="about-page-schema"
          schemaType="AboutPage"
          schemaId="https://www.apilproperties.com/about#webpage"
          url="https://www.apilproperties.com/about"
          name="About APIL Properties"
          description="Learn about APIL Properties, a Dubai real estate brokerage specialising in residential sales, off-plan properties, resale properties and property advisory services."
          mainEntity={{
            "@id": "https://www.apilproperties.com/#organization",
          }}
          isPartOf={{ "@id": "https://www.apilproperties.com/#website" }}
          breadcrumb={{
            "@id": "https://www.apilproperties.com/about#breadcrumb",
          }}
          publisher={{ "@id": "https://www.apilproperties.com/#organization" }}
        />
        <VideoSchema
          name="Chairman APIL Properties"
          description="Chairman APIL Properties"
          thumbnailUrl="https://img.youtube.com/vi/TIB7_2yJdTs/hqdefault.jpg"
          uploadDate="2025-04-22"
          duration="PT1M52S"
          embedUrl="https://www.youtube.com/embed/TIB7_2yJdTs?si=8D7LztTNq8LL3tk9"
          preserveEmbedUrl
        />
        {/* schema end */}

        <div className="px-4 custom-container h-fit">
          <VideoCard
            imageUrl={about?.video.video_image}
            alt={about?.video.video_img_alt}
            videoId={about?.video.video_id}
          />
        </div>

        <div className="px-4 custom-container">
          {/* Apil Properties Details */}
          <h1 className="text-neutral-900 font-bold leading-tight text-3xl md:text-5xl pt-10">
            {about.apil_properties_detail.property_title}
          </h1>
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-20 pb-8 md:pb-20 pt-4">
            <div>
              <div
                className="rich-editor-content font-semibold text-neutral-800 pb-10"
                dangerouslySetInnerHTML={{
                  __html:
                    about.apil_properties_detail.property_first_description,
                }}
              />

              {/* <LeadForm
                btn_text="Contact Us Now"
                btn_class="bg-primary text-white px-4 py-4 rounded-md hover:bg-secondary transition"
              /> */}
              <ButtonCta
                btn_text="Contact Us Now"
                form_title={`Get expert investment advice for free`}
                source={"About us"}
              />
            </div>
            <div>
              <div
                className="rich-editor-content font-normal text-neutral-800 pt-6 md:pt-0"
                dangerouslySetInnerHTML={{
                  __html:
                    about.apil_properties_detail.property_second_description,
                }}
              />
            </div>
          </div>
        </div>

        <Image
          src={"/assets/images/Repeat Grid 154.png"}
          width={1500}
          height={100}
          alt="Image"
          loading="lazy"
        />

        {/* Why Choose Us */}
        <div className="flex flex-col items-center w-full px-4 custom-container bg-gradient-to-b from-white to-[#EFF5FF] opacity-100 py-8 md:py-20">
          <h1 className="text-neutral-900 font-bold leading-tight text-3xl md:text-4xl lg:text-5xl text-center mb-6 w-full">
            {about.why_choose_us.choose_title}
          </h1>
          <div
            className="rich-editor-content font-normal text-neutral-800 max-w-2xl text-center mb-8"
            dangerouslySetInnerHTML={{
              __html: about.why_choose_us.choose_description,
            }}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
            {about?.why_choose_us?.choose_detail_lists?.map((item, index) => (
              <div
                key={index}
                className="border border-gray-200 p-6 rounded-lg shadow-md bg-white flex flex-col items-start text-left hover:shadow-lg transition-shadow"
              >
                {item.existing_image && (
                  <ImageComponent
                    src={item.image_name}
                    alt={item.img_alt || "Image"}
                    width={100}
                    height={100}
                    className="mb-4"
                  />
                )}
                <h2 className="text-xl font-bold text-neutral-900 mb-2">
                  {item.title}
                </h2>
                <div
                  className="rich-editor-content font-normal text-neutral-800 text-sm"
                  dangerouslySetInnerHTML={{ __html: item.description }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Our Commitment Details */}
        <div className="flex flex-col md:flex-row gap-20 w-full py-8 md:py-20 px-8 custom-container">
          {/* Image Section */}
          <div className="w-full md:w-1/2 flex justify-center">
            <ImageComponent
              src={about?.our_commitment?.commitment_first_image}
              alt={
                about?.our_commitment?.commitment_first_img_alt ||
                "our commitment"
              }
              width={800}
              height={800}
              className="object-contain"
            />
          </div>

          {/* Text Section */}
          <div className="w-full md:w-1/2 flex flex-col items-center md:items-start">
            <h1 className="text-neutral-900 font-bold leading-tight text-3xl md:text-4xl lg:text-5xl text-center md:text-left">
              {about?.our_commitment?.commitment_title}
            </h1>
            <div
              className="rich-editor-content font-normal text-neutral-800 text-center md:text-left mt-4"
              dangerouslySetInnerHTML={{
                __html: about?.our_commitment?.commitment_description,
              }}
            />
          </div>
        </div>

        {/* Leave Your Information */}
        <div className="px-8 custom-container pb-20">
          <BasicConsultationForm
            imageUrl="/assets/images/Form BG.png"
            source="about page"
          />
        </div>
      </main>
    </>
  );
};

export default page;
