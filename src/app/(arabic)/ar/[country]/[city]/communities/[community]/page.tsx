import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CommunityDetailPageTemplate from "@/components/ar_components/apil-ui/community/CommunityDetailPageTemplate";
import {
  buildCommunityDetailPage,
  getCommunityDetailStaticParams,
} from "@/data/ar/communityDetails";
import {
  fetchCommunityCommonListing,
  fetchCommunityDetail,
} from "@/utils/communityDetailFetch";
import {
  buildCanonicalUrl,
  buildLanguageAlternates,
  filterTransactionIntentsByCommonListing,
} from "@/utils/commonListingContent";
import { fetchRelatedProjects } from "@/utils/relatedListings";
import { resolveCountryPage } from "@/utils/countryPageFetch";
import { resolveCityPage } from "@/utils/cityPageFetch";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";

export const revalidate = 0;

interface RouteProps {
  params: Promise<{
    country: string;
    city: string;
    community: string;
  }>;
}

export function generateStaticParams() {
  return getCommunityDetailStaticParams();
}

export async function generateMetadata({
  params,
}: RouteProps): Promise<Metadata> {
  const { country, city, community } = await params;
  const [communityData, countryPage, cityPage] = await Promise.all([
    fetchCommunityDetail(community, "ar"),
    resolveCountryPage(country, "ar"),
    resolveCityPage(country, city, "ar"),
  ]);

  if (!communityData || !countryPage || !cityPage) {
    notFound();
  }

  const page = prefixArabicPageRoutes(
    buildCommunityDetailPage(country, city, communityData, {
      country: countryPage,
      city: cityPage,
    }),
  );

  if (!page) {
    notFound();
  }

  const commonListing = prefixArabicPageRoutes(
    await fetchCommunityCommonListing(country, city, communityData.slug, "ar"),
  );

  if (commonListing?.apiContentBacked === false) {
    notFound();
  }

  const canonicalUrl = buildCanonicalUrl(page.route);
  const seoTitle = commonListing?.seo?.title || page.seo.title;
  const seoDescription =
    commonListing?.seo?.description || page.seo.description;
  const seoKeywords = commonListing?.seo?.keywords || page.seo.keywords;
  const heroImage = commonListing?.hero?.image || page.hero.image;
  const heroImageAlt = commonListing?.hero?.imageAlt || page.hero.imageAlt;

  return {
    title: seoTitle,
    description: seoDescription,
    keywords: seoKeywords,
    alternates: {
      canonical: canonicalUrl,
      languages: buildLanguageAlternates(page.route),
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

export default async function CommunityDetailPage({ params }: RouteProps) {
  const { country, city, community } = await params;
  const [communityData, countryPage, cityPage] = await Promise.all([
    fetchCommunityDetail(community, "ar"),
    resolveCountryPage(country, "ar"),
    resolveCityPage(country, city, "ar"),
  ]);

  if (!communityData || !countryPage || !cityPage) {
    notFound();
  }

  const page = prefixArabicPageRoutes(
    buildCommunityDetailPage(country, city, communityData, {
      country: countryPage,
      city: cityPage,
    }),
  );

  if (!page) {
    notFound();
  }

  const [{ projects }, commonListing] = await Promise.all([
    fetchRelatedProjects({
      countrySlug: country,
      citySlug: city,
      communitySlug: communityData.slug,
      communityId: communityData.id,
      perPage: 4,
      locale: "ar",
    }),
    fetchCommunityCommonListing(country, city, communityData.slug, "ar"),
  ]);
  const prefixedCommonListing = prefixArabicPageRoutes(commonListing);

  if (prefixedCommonListing?.apiContentBacked === false) {
    notFound();
  }

  const filteredIntents = await filterTransactionIntentsByCommonListing(
    page.intents,
    {
      countrySlug: country,
      citySlug: city,
      communitySlug: communityData.slug,
      locale: "ar",
    },
  );
  const filteredPage = {
    ...page,
    intents: prefixArabicPageRoutes(filteredIntents),
  };

  return (
    <CommunityDetailPageTemplate
      page={filteredPage}
      baseUrl={process.env.NEXT_PUBLIC_AR_BASE_URL}
      projects={projects}
      commonListing={prefixedCommonListing}
    />
  );
}
