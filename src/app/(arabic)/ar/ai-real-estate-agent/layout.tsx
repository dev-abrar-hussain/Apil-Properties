import type { Metadata } from "next";
import {
  buildCanonicalUrl,
  buildLanguageAlternates,
} from "@/utils/commonListingContent";

export const metadata: Metadata = {
  alternates: {
    canonical: buildCanonicalUrl("/ar/ai-real-estate-agent"),
    languages: buildLanguageAlternates("/ar/ai-real-estate-agent"),
  },
};

export default function ArabicAiRealEstateAgentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
