// import Link from "next/link";
// import DistritCard from "./DistrictCard";
// import { Fetch } from "@/utils/fetch";
import { FetchAr } from "@/utils/fetchAr";
import type { Metadata } from "next";
import Breadcrumbs from "../../schema/Breadcrumb";
import type { SeoMetaResponse } from "@/types/common";
import DestrictSearch from "./DistrictSearch";
import t from "@/utils/translate";

// generate metadata for the District Detail page
export async function generateMetadata(): Promise<Metadata> {
  const seo_meta_response = await FetchAr<SeoMetaResponse>(
    "seo/explore-community_district?",
  );
  const seo_meta = seo_meta_response.data;

  return {
    title: seo_meta?.title ?? "قائمة المناطق",
    description:
      seo_meta?.description ??
      "حول شركة أبيل العقارية في دبي",
    keywords: seo_meta?.keyword ?? "أبيل العقارية، عقارات",
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/explore-communities/district`,
      languages: {
        ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/explore-communities/district`,
        en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/explore-communities/district`,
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
      id: process.env.NEXT_PUBLIC_AR_BASE_URL || "",
      name: t("explore_communities_district.breadcrumb_home"),
    },
    {
      position: 2,
      id: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/explore-communities/district`,
      name: t("explore_communities_district.breadcrumb_district"),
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
