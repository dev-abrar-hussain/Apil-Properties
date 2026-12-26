// import Link from "next/link";
// import DistritCard from "./DistrictCard";
import { Fetch } from "@/utils/fetch";
import type { Metadata } from "next";
import Breadcrumbs from "../../schema/Breadcrumb";
import type { SeoMetaResponse } from "@/types/common";
import DestrictSearch from "./DistrictSearch";

// generate metadata for the District Detail page
export async function generateMetadata(): Promise<Metadata> {
  const seo_meta_response = await Fetch<SeoMetaResponse>(
    "seo/explore-community_district",
  );
  const seo_meta = seo_meta_response.data;

  return {
    title: seo_meta?.title ?? "District List",
    description:
      seo_meta?.description ??
      "About Apil Properties Real Estate Company in Dubai",
    keywords: seo_meta?.keyword ?? "Apil Properties, Real Estate",
    alternates: {
      canonical:
        `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/explore-communities/district`,
      languages: {
        en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/explore-communities/district`,
        ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/explore-communities/district`,
        'x-default': `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/explore-communities/district`,
      },
    },
  };
}

const DistrictDetail = async () => {
  // const seo_meta_response = await Fetch<SeoMetaResponse>(
  //   "seo/explore-community_district"
  // );

  // const seo_meta = seo_meta_response.data;

  // schema code
  const breadcrumbItems = [
    {
      position: 1,
      id: process.env.NEXT_PUBLIC_DOMAIN_BASE_URL || "",
      name: "Home",
    },
    {
      position: 2,
      id: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/explore-communities/district`,
      name: "District",
    },
  ];

  return (
    <div>
      <Breadcrumbs items={breadcrumbItems} />
      <DestrictSearch />
    </div>
  );
};
export default DistrictDetail;
