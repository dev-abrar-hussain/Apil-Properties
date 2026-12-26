import type { Metadata } from "next";
import AIRealEstateAgentClient from "./AIRealEstateAgentClient";
import {
  buildCanonicalUrl,
  buildLanguageAlternates,
} from "@/utils/commonListingContent";

export const metadata: Metadata = {
  title: "AI Real Estate Agent UAE | APIL Properties",
  description:
    "Use the AI real estate agent from APIL Properties to find apartments, villas and off-plan properties across the UAE with personalized property recommendations.",
  keywords:
    "AI real estate agent UAE, AI property finder UAE, AI real estate assistant, AI property search UAE, property finder UAE, Dubai AI real estate agent",
  alternates: {
    canonical: buildCanonicalUrl("/ai-real-estate-agent"),
    languages: buildLanguageAlternates("/ai-real-estate-agent"),
  },
};

export default function AIRealEstateAgentPage() {
  return <AIRealEstateAgentClient />;
}
