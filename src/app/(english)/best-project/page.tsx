import type { Metadata } from "next";
import BestProjectContent from "./BestProjectContent";

export const metadata: Metadata = {
  title: "Best Investment Projects | APIL Properties",
  description:
    "Find your best Dubai investment projects based on your goals with match score insights and detailed project metrics.",
  alternates: {
    canonical: `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/best-project`,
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
