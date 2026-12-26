import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CountrySingleVideoPageTemplate from "@/components/ar_components/apil-ui/videos/CountrySingleVideoPageTemplate";
import {
  buildCanonicalUrl,
  buildLanguageAlternates,
} from "@/utils/commonListingContent";
import { fetchCountrySingleVideoPageData } from "@/utils/countryVideosPageFetch";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";

export const dynamic = "force-dynamic";

interface CountrySingleVideoRouteProps {
  params: Promise<{
    country: string;
    "video-category": string;
    "video-slug": string;
  }>;
}

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: CountrySingleVideoRouteProps): Promise<Metadata> {
  const {
    country,
    "video-category": categorySlug,
    "video-slug": videoSlug,
  } = await params;
  const page = prefixArabicPageRoutes(
    await fetchCountrySingleVideoPageData({
      countrySlug: country,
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

export default async function CountrySingleVideoPage({
  params,
}: CountrySingleVideoRouteProps) {
  const {
    country,
    "video-category": categorySlug,
    "video-slug": videoSlug,
  } = await params;
  const page = prefixArabicPageRoutes(
    await fetchCountrySingleVideoPageData({
      countrySlug: country,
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
