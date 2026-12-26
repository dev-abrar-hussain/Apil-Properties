import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CountrySingleVideoPageTemplate from "@/components/ar_components/apil-ui/videos/CountrySingleVideoPageTemplate";
import {
  buildCanonicalUrl,
  buildLanguageAlternates,
} from "@/utils/commonListingContent";
import { fetchCitySingleVideoPageData } from "@/utils/countryVideosPageFetch";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";

export const dynamic = "force-dynamic";

interface CitySingleVideoRouteProps {
  params: Promise<{
    country: string;
    city: string;
    "video-category": string;
    "video-slug": string;
  }>;
}

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: CitySingleVideoRouteProps): Promise<Metadata> {
  const {
    country,
    city,
    "video-category": categorySlug,
    "video-slug": videoSlug,
  } = await params;
  const page = prefixArabicPageRoutes(
    await fetchCitySingleVideoPageData({
      countrySlug: country,
      citySlug: city,
      categorySlug,
      videoSlug,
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
    openGraph: {
      title: page.seo.title,
      description: page.seo.description,
      url: canonicalUrl,
      images: [
        {
          url: page.video.thumbnail || page.hero.image,
          alt: page.video.thumbnail_alt || page.video.title,
        },
      ],
    },
  };
}

export default async function CitySingleVideoPage({
  params,
}: CitySingleVideoRouteProps) {
  const {
    country,
    city,
    "video-category": categorySlug,
    "video-slug": videoSlug,
  } = await params;
  const page = prefixArabicPageRoutes(
    await fetchCitySingleVideoPageData({
      countrySlug: country,
      citySlug: city,
      categorySlug,
      videoSlug,
      locale: "ar",
    }),
  );

  if (!page) {
    notFound();
  }

  return (
    <CountrySingleVideoPageTemplate
      page={page}
      baseUrl={process.env.NEXT_PUBLIC_AR_BASE_URL}
    />
  );
}
