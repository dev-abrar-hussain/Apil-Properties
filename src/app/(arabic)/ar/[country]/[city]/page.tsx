import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CityPageTemplate from "@/components/ar_components/apil-ui/city/CityPageTemplate";
import { fetchRelatedProjects } from "@/utils/relatedListings";
import { fetchServicePreviewItems } from "@/utils/countryPageFetch";
import {
  fetchCityCommunities,
  mapCityCommunitiesToCards,
} from "@/utils/cityCommunitiesFetch";
import {
  fetchCityApiPageData,
  fetchCityPageStaticParams,
  resolveCityPage,
} from "@/utils/cityPageFetch";
import {
  buildCanonicalUrl,
  buildLanguageAlternates,
  fetchCommonListingAvailability,
  fetchCommonListingContent,
  filterTransactionIntentsByCommonListing,
} from "@/utils/commonListingContent";
import { fetchVideoPreviewItems } from "@/utils/countryVideosPageFetch";
import { fetchQuestionPreviewItems } from "@/utils/questionsPageFetch";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";

export const revalidate = 0;

interface CityRouteProps {
  params: Promise<{
    country: string;
    city: string;
  }>;
}

export async function generateStaticParams() {
  return fetchCityPageStaticParams("ar");
}

export async function generateMetadata({
  params,
}: CityRouteProps): Promise<Metadata> {
  const { country: countrySlug, city: citySlug } = await params;
  const city = prefixArabicPageRoutes(
    await resolveCityPage(countrySlug, citySlug, "ar"),
  );

  if (!city) {
    notFound();
  }

  const [apiCityResult, content] = await Promise.all([
    fetchCityApiPageData(city, "ar"),
    fetchCommonListingContent({
      countrySlug,
      citySlug,
      locale: "ar",
    }),
  ]);
  const apiCity = prefixArabicPageRoutes(apiCityResult);

  if (content.apiContentBacked === false) {
    notFound();
  }

  const canonicalUrl = buildCanonicalUrl(apiCity.route);
  const seoTitle = content.seo.title || apiCity.seo.title;
  const seoDescription = content.seo.description || apiCity.seo.description;
  const seoKeywords = content.seo.keywords || apiCity.seo.keywords;
  const heroImage = content.heroImage || apiCity.hero.image;
  const heroImageAlt = content.heroImageAlt || apiCity.hero.imageAlt;

  return {
    title: seoTitle,
    description: seoDescription,
    keywords: seoKeywords,
    alternates: {
      canonical: canonicalUrl,
      languages: buildLanguageAlternates(apiCity.route),
    },
    openGraph: {
      title: seoTitle,
      description: seoDescription,
      url: canonicalUrl,
      images: [
        {
          url: heroImage,
          alt: heroImageAlt,
        },
      ],
    },
  };
}

export default async function CityPage({ params }: CityRouteProps) {
  const { country: countrySlug, city: citySlug } = await params;
  const city = prefixArabicPageRoutes(
    await resolveCityPage(countrySlug, citySlug, "ar"),
  );

  if (!city) {
    notFound();
  }

  const [
    apiCityResult,
    { projects },
    commonListing,
    services,
    previewVideos,
    previewQuestions,
    communitiesResult,
    communitiesHubAvailable,
    servicesHubContentAvailable,
    videosHubContentAvailable,
  ] = await Promise.all([
    fetchCityApiPageData(city, "ar"),
    fetchRelatedProjects({
      countrySlug,
      citySlug: city.slug,
      perPage: 4,
      locale: "ar",
    }),
    fetchCommonListingContent({
      countrySlug,
      citySlug,
      locale: "ar",
    }),
    fetchServicePreviewItems({
      countrySlug,
      citySlug: city.slug,
      baseRoute: city.route,
      locale: "ar",
    }),
    fetchVideoPreviewItems({
      countrySlug,
      citySlug: city.slug,
      perPage: 1,
      locale: "ar",
    }).catch(() => []),
    fetchQuestionPreviewItems({
      countrySlug,
      citySlug: city.slug,
      perPage: 1,
      locale: "ar",
    }).catch(() => []),
    fetchCityCommunities(city.slug, 1, 4, "", countrySlug, {
      locale: "ar",
    }),
    fetchCommonListingAvailability({
      countrySlug,
      citySlug: city.slug,
      hub: "communities",
      locale: "ar",
    }),
    fetchCommonListingAvailability({
      countrySlug,
      citySlug: city.slug,
      hub: "services",
      locale: "ar",
    }),
    fetchCommonListingAvailability({
      countrySlug,
      citySlug: city.slug,
      hub: "videos",
      locale: "ar",
    }),
  ]);
  const apiCity = prefixArabicPageRoutes(apiCityResult);
  const prefixedCommonListing = prefixArabicPageRoutes(commonListing);

  if (prefixedCommonListing?.apiContentBacked === false) {
    notFound();
  }

  const communities = prefixArabicPageRoutes(
    mapCityCommunitiesToCards(
      communitiesResult.communities,
      city.name,
      `${city.route}/communities`,
      undefined,
      { locale: "ar" },
    ),
  );
  const filteredIntents = await filterTransactionIntentsByCommonListing(
    apiCity.intents,
    {
      countrySlug,
      citySlug: city.slug,
      locale: "ar",
    },
  );
  const filteredCity = {
    ...apiCity,
    intents: prefixArabicPageRoutes(filteredIntents),
  };
  const servicesHubAvailable =
    servicesHubContentAvailable && services.length > 0;
  const videosHubAvailable =
    videosHubContentAvailable && previewVideos.length > 0;
  const questionsHubAvailable = previewQuestions.length > 0;

  return (
    <CityPageTemplate
      city={filteredCity}
      baseUrl={process.env.NEXT_PUBLIC_AR_BASE_URL}
      projects={projects}
      commonListing={prefixedCommonListing}
      services={prefixArabicPageRoutes(services)}
      communities={communities}
      communitiesHubAvailable={communitiesHubAvailable}
      servicesHubAvailable={servicesHubAvailable}
      videosHubAvailable={videosHubAvailable}
      questionsHubAvailable={questionsHubAvailable}
    />
  );
}
