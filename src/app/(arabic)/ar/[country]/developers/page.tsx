import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CountryDevelopersPageTemplate from "@/components/ar_components/apil-ui/developers/CountryDevelopersPageTemplate";
import { resolveCountryDevelopersPage } from "@/data/ar/developers";
import {
  buildCanonicalUrl,
  buildLanguageAlternates,
} from "@/utils/commonListingContent";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";

export const revalidate = 0;
export const dynamic = "force-dynamic";
export const dynamicParams = true;

interface CountryDevelopersRouteProps {
  params: Promise<{
    country: string;
  }>;
}

export async function generateMetadata({
  params,
}: CountryDevelopersRouteProps): Promise<Metadata> {
  const { country } = await params;
  const page = prefixArabicPageRoutes(
    await resolveCountryDevelopersPage(country, "ar"),
  );

  if (!page) {
    notFound();
  }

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
          url: page.hero.image,
          alt: page.hero.imageAlt,
        },
      ],
    },
  };
}

export default async function CountryDevelopersPage({
  params,
}: CountryDevelopersRouteProps) {
  const { country } = await params;
  const page = prefixArabicPageRoutes(
    await resolveCountryDevelopersPage(country, "ar"),
  );

  if (!page) {
    notFound();
  }

  return (
    <CountryDevelopersPageTemplate
      page={page}
      baseUrl={process.env.NEXT_PUBLIC_AR_BASE_URL}
    />
  );
}
