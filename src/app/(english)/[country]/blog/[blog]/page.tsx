import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CountryBlogDetailPageTemplate from "@/components/apil-ui/blogs/CountryBlogDetailPageTemplate";
import {
  getCountryBlogDetailStaticParams,
  getBlogImageUrl,
  resolveCountryBlogDetailPage,
} from "@/data/blogs";
import {
  buildCanonicalUrl,
  buildLanguageAlternates,
} from "@/utils/commonListingContent";

export const revalidate = 0;

interface CountryBlogDetailRouteProps {
  params: Promise<{
    country: string;
    blog: string;
  }>;
}

export async function generateStaticParams() {
  return getCountryBlogDetailStaticParams();
}

export async function generateMetadata({
  params,
}: CountryBlogDetailRouteProps): Promise<Metadata> {
  const { country, blog } = await params;
  const page = await resolveCountryBlogDetailPage(country, blog);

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
      images: page.blog.main_image
        ? [
            {
              url: getBlogImageUrl(page.blog.main_image),
              alt: page.blog.main_img_alt || page.blog.main_title || "APIL Properties blog",
            },
          ]
        : undefined,
    },
  };
}

export default async function CountryBlogDetailPage({
  params,
}: CountryBlogDetailRouteProps) {
  const { country, blog } = await params;
  const page = await resolveCountryBlogDetailPage(country, blog);

  if (!page) {
    notFound();
  }

  return (
    <CountryBlogDetailPageTemplate
      page={page}
      baseUrl={process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}
    />
  );
}
