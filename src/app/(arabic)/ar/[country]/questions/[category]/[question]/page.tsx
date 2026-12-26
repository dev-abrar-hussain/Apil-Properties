import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SingleQuestionPageTemplate from "@/components/ar_components/apil-ui/questions/SingleQuestionPageTemplate";
import {
  buildCanonicalUrl,
  buildLanguageAlternates,
} from "@/utils/commonListingContent";
import { fetchCountrySingleQuestionPageData } from "@/utils/questionsPageFetch";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";

export const revalidate = 0;

interface RouteProps {
  params: Promise<{
    country: string;
    category: string;
    question: string;
  }>;
}

export async function generateMetadata({
  params,
}: RouteProps): Promise<Metadata> {
  const { country, category, question } = await params;
  const page = prefixArabicPageRoutes(
    await fetchCountrySingleQuestionPageData({
      countrySlug: country,
      categorySlug: category,
      questionSlug: question,
      locale: "ar",
    }),
  );

  if (!page) notFound();

  const canonicalUrl = buildCanonicalUrl(page.route);

  return {
    title: page.seo.title,
    description: page.seo.description,
    keywords: page.seo.keywords,
    alternates: {
      canonical: canonicalUrl,
      languages: buildLanguageAlternates(page.route),
    },
  };
}

export default async function CountrySingleQuestionPage({
  params,
}: RouteProps) {
  const { country, category, question } = await params;
  const page = prefixArabicPageRoutes(
    await fetchCountrySingleQuestionPageData({
      countrySlug: country,
      categorySlug: category,
      questionSlug: question,
      locale: "ar",
    }),
  );

  if (!page) {
    notFound();
  }

  return (
    <SingleQuestionPageTemplate
      page={page}
      baseUrl={process.env.NEXT_PUBLIC_AR_BASE_URL}
    />
  );
}
