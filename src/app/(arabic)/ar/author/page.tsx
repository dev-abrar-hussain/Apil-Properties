import type { Metadata } from "next";
import AuthorInfo from "@/ar_components/author/AuthorInfo";
import PersonSchema from "./../schema/Person";
import {
  buildCanonicalUrl,
  buildLanguageAlternates,
} from "@/utils/commonListingContent";

export const metadata: Metadata = {
  alternates: {
    canonical: buildCanonicalUrl("/ar/author"),
    languages: buildLanguageAlternates("/ar/author"),
  },
};

export default function Author() {
  return (
    <main>
      <PersonSchema />
      <AuthorInfo />
    </main>
  );
}
