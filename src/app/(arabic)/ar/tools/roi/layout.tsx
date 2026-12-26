import type { Metadata } from "next";
import {
  buildCanonicalUrl,
  buildLanguageAlternates,
} from "@/utils/commonListingContent";

export const metadata: Metadata = {
  alternates: {
    canonical: buildCanonicalUrl("/ar/tools/roi"),
    languages: buildLanguageAlternates("/ar/tools/roi"),
  },
};

export default function ArabicRoiToolLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
