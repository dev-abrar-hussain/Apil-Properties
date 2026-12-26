import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CountryBlogDetailPageTemplate from "@/components/ar_components/apil-ui/blogs/CountryBlogDetailPageTemplate";
import {
  getBlogImageUrl,
  getCountryBlogDetailStaticParams,
  resolveCountryBlogDetailPage,
} from "@/data/ar/blogs";
import {
  buildCanonicalUrl,
  buildLanguageAlternates,
} from "@/utils/commonListingContent";
import { prefixArabicPageRoutes } from "@/utils/arabicRoutes";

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
  const page = prefixArabicPageRoutes(
    await resolveCountryBlogDetailPage(country, blog, "ar"),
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
      images: page.blog.main_image
        ? [
            {
              url: getBlogImageUrl(page.blog.main_image),
              alt:
                page.blog.main_img_alt ||
                page.blog.main_title ||
                "مدونة APIL Properties",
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
  const page = prefixArabicPageRoutes(
    await resolveCountryBlogDetailPage(country, blog, "ar"),
  );

  if (!page) {
    notFound();
  }

  return (
    <CountryBlogDetailPageTemplate
      page={page}
      baseUrl={process.env.NEXT_PUBLIC_AR_BASE_URL}
    />
  );
}
