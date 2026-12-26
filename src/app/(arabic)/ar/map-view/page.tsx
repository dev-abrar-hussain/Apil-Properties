import MapData from "./MapData";
import type { Metadata } from "next";
import {
  BreadcrumbListSchema,
  WebPageSchema,
} from "@/components/ar_components/apil-ui/structured-data";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "خريطة عقارات دبي | ابحث عن العقارات حسب الموقع",
    description:
      "ابحث عن عقارات دبي باستخدام عرض الخريطة للحصول على نتائج دقيقة حسب الموقع. استكشف بسهولة المنازل والشقق وفرص الاستثمار في أفضل أحياء دبي.",
    keywords:
      "خريطة عقارات دبي، خريطة دبي العقارية، عرض خريطة عقارات دبي حسب الموقع، خريطة عقارات دبي حسب الحي",
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/map-view`,
      languages: {
        en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/map-view`,
        ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/map-view`,
        "x-default": `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/map-view`,
      },
    },
  };
}

export default function MapView() {
  return (
    <>
      <WebPageSchema
        id="ar-property-map-page-schema"
        schemaId={`${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/map#webpage`}
        url={`${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/map`}
        name="البحث عن العقارات على الخريطة"
        description="استكشف العقارات في دبي والإمارات باستخدام خريطة العقارات التفاعلية من APIL Properties."
        inLanguage="ar-AE"
        isPartOf={{
          "@id": `${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/#website`,
        }}
        breadcrumb={{
          "@id": `${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/map#breadcrumb`,
        }}
        publisher={{ "@id": "https://www.apilproperties.com/#organization" }}
      />
      <BreadcrumbListSchema
        id="ar-property-map-breadcrumb-schema"
        schemaId={`${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/map#breadcrumb`}
        items={[
          {
            name: "الرئيسية",
            url:
              process.env.NEXT_PUBLIC_AR_BASE_URL ||
              "https://www.apilproperties.com/ar",
          },
          {
            name: "خريطة العقارات",
            url: `${process.env.NEXT_PUBLIC_AR_BASE_URL || "https://www.apilproperties.com/ar"}/map`,
          },
        ]}
      />
      <MapData />
    </>
  );
}
