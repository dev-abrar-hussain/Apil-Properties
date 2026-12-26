import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CountryPageTemplate from "../../../components/apil-ui/country/CountryPageTemplate";
import { getCountryPageSlugs } from "../../../data/countries";
import {
  fetchCountryPageData,
  fetchMergedCountryPage,
} from "../../../utils/countryPageFetch";
import {
  buildCanonicalUrl,
  buildLanguageAlternates,
  fetchCommonListingAvailability,
} from "@/utils/commonListingContent";
import { fetchVideoPreviewItems } from "@/utils/countryVideosPageFetch";
import { fetchQuestionPreviewItems } from "@/utils/questionsPageFetch";

export const dynamic = "force-dynamic";

interface CountryRouteProps {
  params: Promise<{
    country: string;
  }>;
}

export function generateStaticParams() {
  return getCountryPageSlugs().map((country) => ({ country }));
}

export async function generateMetadata({
  params,
}: CountryRouteProps): Promise<Metadata> {
  const { country: countrySlug } = await params;
  const country = await fetchMergedCountryPage(countrySlug);

  if (!country || country.apiContentBacked === false) {
    notFound();
  }

  const canonicalUrl = buildCanonicalUrl(country.route);

  return {
    title: country.seo.title,
    description: country.seo.description,
    keywords: country.seo.keywords,
    alternates: {
      canonical: canonicalUrl,
      languages: buildLanguageAlternates(country.route),
    },
    openGraph: {
      title: country.seo.title,
      description: country.seo.description,
      url: canonicalUrl,
      images: [
        {
          url: country.hero.image,
          alt: country.hero.imageAlt,
        },
      ],
    },
  };
}

export default async function CountryPage({ params }: CountryRouteProps) {
  const { country: countrySlug } = await params;
  const [
    { country, projects },
    previewVideos,
    previewQuestions,
    servicesHubContentAvailable,
    videosHubContentAvailable,
  ] = await Promise.all([
    fetchCountryPageData(countrySlug),
    fetchVideoPreviewItems({
      countrySlug,
      perPage: 1,
    }).catch(() => []),
    fetchQuestionPreviewItems({
      countrySlug,
      perPage: 1,
    }).catch(() => []),
    fetchCommonListingAvailability({
      countrySlug,
      hub: "services",
    }).catch(() => false),
    fetchCommonListingAvailability({
      countrySlug,
      hub: "videos",
    }).catch(() => false),
  ]);

  if (!country || country.apiContentBacked === false) {
    notFound();
  }

  const servicesHubAvailable = servicesHubContentAvailable && Boolean(country.services?.length);
  const videosHubAvailable = videosHubContentAvailable && previewVideos.length > 0;
  const questionsHubAvailable = previewQuestions.length > 0;

  return (
    <CountryPageTemplate
      country={country}
      baseUrl={process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}
      projects={projects}
      servicesHubAvailable={servicesHubAvailable}
      videosHubAvailable={videosHubAvailable}
      questionsHubAvailable={questionsHubAvailable}
    />
  );
}
