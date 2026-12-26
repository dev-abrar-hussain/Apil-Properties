import type { Metadata } from "next";
import BestProjectContent from "./BestProjectContent";

export const metadata: Metadata = {
  title: "أفضل المشاريع الاستثمارية | APIL Properties",
  description:
    "اعثر على أفضل المشاريع الاستثمارية في دبي بناءً على أهدافك مع مؤشرات المطابقة وتحليل بيانات المشروع.",
  alternates: {
    canonical: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/best-project`,
    languages: {
      en: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/best-project`,
      ar: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/best-project`,
      "x-default": `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/best-project`,
    },
  },
};

export default function BestProjectPage() {
  return <BestProjectContent />;
}
