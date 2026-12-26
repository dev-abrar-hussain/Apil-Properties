import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CountryPageTemplate from "@/components/ar_components/apil-ui/country/CountryPageTemplate";
import {
  fetchCountryPageSlugs,
  fetchCountryPageData,
  fetchMergedCountryPage,
} from "@/utils/countryPageFetch";
import {
  buildCanonicalUrl,
  buildLanguageAlternates,
  fetchCommonListingAvailability,
} from "@/utils/commonListingContent";
import { fetchVideoPreviewItems } from "@/utils/countryVideosPageFetch";
import { fetchQuestionPreviewItems } from "@/utils/questionsPageFetch";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";

export const dynamic = "force-dynamic";

interface CountryRouteProps {
  params: Promise<{
    country: string;
  }>;
}

function getArabicCountryMetadata(
  country: NonNullable<Awaited<ReturnType<typeof fetchMergedCountryPage>>>,
) {
  const countryName = country.shortName;

  return {
    title:
      country.seo.title ||
      `العقارات في ${countryName} | دليل العقارات والاستثمار`,
    description:
      country.seo.description ||
      `استكشف فرص العقارات في ${countryName} مع APIL Properties، بما يشمل العقارات السكنية وأسواق الاستثمار والخدمات العقارية.`,
    keywords:
      country.seo.keywords ||
      `عقارات ${countryName}, عقارات للبيع في ${countryName}, الاستثمار العقاري في ${countryName}`,
    imageAlt: country.hero.imageAlt || `عقارات ${countryName}`,
  };
}

export async function generateStaticParams() {
  return (await fetchCountryPageSlugs("ar")).map((country) => ({ country }));
}

export async function generateMetadata({
  params,
}: CountryRouteProps): Promise<Metadata> {
  const { country: countrySlug } = await params;
  const country = prefixArabicPageRoutes(
    await fetchMergedCountryPage(countrySlug, "ar"),
  );

  if (!country || country.apiContentBacked === false) {
    notFound();
  }

  const canonicalUrl = buildCanonicalUrl(country.route);
  const arabicMetadata = getArabicCountryMetadata(country);

  return {
    title: arabicMetadata.title,
    description: arabicMetadata.description,
    keywords: arabicMetadata.keywords,
    alternates: {
      canonical: canonicalUrl,
      languages: buildLanguageAlternates(country.route),
    },
    openGraph: {
      title: arabicMetadata.title,
      description: arabicMetadata.description,
      url: canonicalUrl,
      images: [
        {
          url: country.hero.image,
          alt: arabicMetadata.imageAlt,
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
    fetchCountryPageData(countrySlug, "ar"),
    fetchVideoPreviewItems({
      countrySlug,
      perPage: 1,
      locale: "ar",
    }).catch(() => []),
    fetchQuestionPreviewItems({
      countrySlug,
      perPage: 1,
      locale: "ar",
    }).catch(() => []),
    fetchCommonListingAvailability({
      countrySlug,
      hub: "services",
      locale: "ar",
    }).catch(() => false),
    fetchCommonListingAvailability({
      countrySlug,
      hub: "videos",
      locale: "ar",
    }).catch(() => false),
  ]);

  const arabicCountry = prefixArabicPageRoutes(country);

  if (!arabicCountry || arabicCountry.apiContentBacked === false) {
    notFound();
  }

  const servicesHubAvailable =
    servicesHubContentAvailable && Boolean(arabicCountry.services?.length);
  const videosHubAvailable =
    videosHubContentAvailable && previewVideos.length > 0;
  const questionsHubAvailable = previewQuestions.length > 0;

  return (
    <CountryPageTemplate
      country={arabicCountry}
      baseUrl={process.env.NEXT_PUBLIC_AR_BASE_URL}
      projects={projects}
      servicesHubAvailable={servicesHubAvailable}
      videosHubAvailable={videosHubAvailable}
      questionsHubAvailable={questionsHubAvailable}
    />
  );
}
