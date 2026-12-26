import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CityPageTemplate from "../../../../components/apil-ui/city/CityPageTemplate";
import { getCityPageStaticParams } from "@/data/cities";
import { fetchRelatedProjects } from "@/utils/relatedListings";
import { fetchServicePreviewItems } from "@/utils/countryPageFetch";
import {
  fetchCityCommunities,
  mapCityCommunitiesToCards,
} from "@/utils/cityCommunitiesFetch";
import { fetchCityApiPageData, resolveCityPage } from "@/utils/cityPageFetch";
import {
  buildCanonicalUrl,
  buildLanguageAlternates,
  fetchCommonListingContent,
  fetchCommonListingAvailability,
  filterTransactionIntentsByCommonListing,
} from "@/utils/commonListingContent";
import { fetchVideoPreviewItems } from "@/utils/countryVideosPageFetch";
import { fetchQuestionPreviewItems } from "@/utils/questionsPageFetch";

export const revalidate = 0;

interface CityRouteProps {
  params: Promise<{
    country: string;
    city: string;
  }>;
}

export function generateStaticParams() {
  return getCityPageStaticParams();
}

export async function generateMetadata({
  params,
}: CityRouteProps): Promise<Metadata> {
  const { country: countrySlug, city: citySlug } = await params;
  const city = await resolveCityPage(countrySlug, citySlug);

  if (!city) {
    notFound();
  }

  const [apiCity, content] = await Promise.all([
    fetchCityApiPageData(city),
    fetchCommonListingContent({
      countrySlug,
      citySlug,
    }),
  ]);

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
  const city = await resolveCityPage(countrySlug, citySlug);

  if (!city) {
    notFound();
  }

  const [
    apiCity,
    { projects },
    commonListing,
    services,
    previewVideos,
    previewQuestions,
    communitiesResult,
    communitiesHubAvailable,
    servicesHubContentAvailable,
    videosHubContentAvailable,
  ] =
    await Promise.all([
      fetchCityApiPageData(city),
      fetchRelatedProjects({
        countrySlug,
        citySlug: city.slug,
        perPage: 4,
      }),
      fetchCommonListingContent({ countrySlug, citySlug }),
      fetchServicePreviewItems({
        countrySlug,
        citySlug: city.slug,
        baseRoute: city.route,
      }),
      fetchVideoPreviewItems({
        countrySlug,
        citySlug: city.slug,
        perPage: 1,
      }).catch(() => []),
      fetchQuestionPreviewItems({
        countrySlug,
        citySlug: city.slug,
        perPage: 1,
      }).catch(() => []),
      fetchCityCommunities(city.slug, 1, 4, "", countrySlug),
      fetchCommonListingAvailability({
        countrySlug,
        citySlug: city.slug,
        hub: "communities",
      }),
      fetchCommonListingAvailability({
        countrySlug,
        citySlug: city.slug,
        hub: "services",
      }),
      fetchCommonListingAvailability({
        countrySlug,
        citySlug: city.slug,
        hub: "videos",
      }),
    ]);

  if (commonListing?.apiContentBacked === false) {
    notFound();
  }

  const communities = mapCityCommunitiesToCards(
    communitiesResult.communities,
    city.name,
    `${city.route}/communities`,
  );
  const filteredIntents = await filterTransactionIntentsByCommonListing(
    apiCity.intents,
    {
      countrySlug,
      citySlug: city.slug,
    },
  );
  const filteredCity = {
    ...apiCity,
    intents: filteredIntents,
  };
  const servicesHubAvailable = servicesHubContentAvailable && services.length > 0;
  const videosHubAvailable = videosHubContentAvailable && previewVideos.length > 0;
  const questionsHubAvailable = previewQuestions.length > 0;

  return (
    <CityPageTemplate
      city={filteredCity}
      baseUrl={process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}
      projects={projects}
      commonListing={commonListing}
      services={services}
      communities={communities}
      communitiesHubAvailable={communitiesHubAvailable}
      servicesHubAvailable={servicesHubAvailable}
      videosHubAvailable={videosHubAvailable}
      questionsHubAvailable={questionsHubAvailable}
    />
  );
}
