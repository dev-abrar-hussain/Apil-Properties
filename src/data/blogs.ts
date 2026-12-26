import type { BlogPageData, IBlogResponse } from "@/types/blog";
import type { ChartSectionApiData } from "@/components/charts";
import { normalizeChartSectionApiData } from "@/components/charts/chartSectionData";
import type { IPaginationMeta } from "@/types/common";
import type {
  CountryBreadcrumbItem,
  CountryFAQItem,
  CountryPageData,
} from "./countries";
import { getCountryPageSlugs } from "./countries";
import { CachedFetch, type ApiLocale } from "@/utils/fetch";
import { resolveCountryPage } from "@/utils/countryPageFetch";
import type { CommonListingContentBlock } from "@/utils/commonListingContent";
import {
  applyCommonListingContent,
  fetchCommonListingContent,
} from "@/utils/commonListingContent";

interface BlogDetailResponse {
  data?: BlogPageData;
}

interface FetchBlogsOptions {
  perPage?: number;
  page?: number;
  countrySlug?: string;
  citySlug?: string;
  locale?: ApiLocale;
}

export interface CountryBlogsPageData extends ChartSectionApiData {
  countrySlug: string;
  countryName: string;
  shortCountryName: string;
  route: string;
  hero: {
    title: string;
    description: string;
    image: string;
    imageAlt: string;
  };
  seo: {
    title: string;
    description: string;
    keywords: string;
  };
  breadcrumbs: CountryBreadcrumbItem[];
  faqs: CountryFAQItem[];
  blogs: BlogPageData[];
  total?: number;
  pagination?: IPaginationMeta;
  seoContentHtml?: string;
  contentBlocks?: CommonListingContentBlock[];
  canonicalUrl?: string | null;
  apiContentBacked?: boolean;
}

export interface CountryBlogDetailPageData {
  countrySlug: string;
  countryName: string;
  shortCountryName: string;
  route: string;
  blog: BlogPageData;
  latestBlogs: BlogPageData[];
  allBlogs: BlogPageData[];
  breadcrumbs: CountryBreadcrumbItem[];
  seo: {
    title: string;
    description: string;
    keywords: string;
  };
}

export function stripBlogHtml(value?: string | null) {
  if (!value) return "";

  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function truncateBlogText(value: string, limit = 150) {
  if (value.length <= limit) return value;

  return `${value.slice(0, limit).trim()}...`;
}

export function getBlogImageUrl(path?: string | null) {
  if (!path) {
    return `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/assets/images/Group 43213.png`;
  }

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  if (path.startsWith("/")) {
    return `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}${path}`;
  }

  return `${process.env.NEXT_PUBLIC_IMG_URL}/${path}`;
}

function buildBlogsEndpoint({
  perPage = 9,
  page,
  countrySlug,
  citySlug,
}: FetchBlogsOptions = {}) {
  const params = new URLSearchParams();
  params.set("per_page", String(perPage));
  if (page) params.set("page", String(page));
  if (countrySlug) params.set("filter[country.slug]", countrySlug);
  if (citySlug) params.set("filter[city.slug]", citySlug);

  return `blog?${params.toString()}`;
}

async function fetchBlogs(options: number | FetchBlogsOptions = 9) {
  const fetchOptions =
    typeof options === "number" ? { perPage: options } : options;

  try {
    const response = await CachedFetch<IBlogResponse>(
      buildBlogsEndpoint(fetchOptions),
      0,
      fetchOptions.locale,
    );

    return {
      blogs: response.data || [],
      total: response.meta?.total,
      meta: response.meta,
    };
  } catch (error) {
    console.error("Error fetching blogs:", error);
    return { blogs: [], total: undefined, meta: undefined };
  }
}

async function fetchBlogBySlug(slug: string, locale?: ApiLocale) {
  try {
    const response = await CachedFetch<BlogDetailResponse>(
      `blog/${slug}`,
      0,
      locale,
    );

    return response.data
      ? {
          ...response.data,
          ...normalizeChartSectionApiData(response.data),
        }
      : null;
  } catch (error) {
    console.error("Error fetching blog detail:", error);
    return null;
  }
}

function buildCountryBlogsPage(
  country: CountryPageData,
  blogs: BlogPageData[],
  total?: number,
  pagination?: IPaginationMeta,
): CountryBlogsPageData {
  const route = `${country.route}/blog`;

  return {
    countrySlug: country.slug,
    countryName: country.countryName,
    shortCountryName: country.shortName,
    route,
    hero: {
      title: `${country.shortName} Real Estate Blog`,
      description: `Read APIL Properties insights on ${country.shortName} real estate, investments, communities, projects and property market updates.`,
      image: country.hero.image,
      imageAlt: `${country.shortName} real estate blog`,
    },
    seo: {
      title: `${country.shortName} Real Estate Blog | APIL Properties`,
      description: `Explore real estate guides, market insights and property investment articles for ${country.shortName}.`,
      keywords: `${country.shortName} real estate blog, property blog ${country.shortName}, APIL Properties blog`,
    },
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: country.shortName, href: country.route },
      { label: "Blog", href: route },
    ],
    faqs: [],
    blogs,
    total,
    pagination,
  };
}

function buildCountryBlogDetailPage(
  country: CountryPageData,
  blog: BlogPageData,
  latestBlogs: BlogPageData[],
  allBlogs: BlogPageData[],
): CountryBlogDetailPageData {
  const blogRoute = `${country.route}/blog`;
  const route = `${blogRoute}/${blog.main_title_slug}`;
  const plainDescription = stripBlogHtml(blog.main_description);

  return {
    countrySlug: country.slug,
    countryName: country.countryName,
    shortCountryName: country.shortName,
    route,
    blog,
    latestBlogs,
    allBlogs,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: country.shortName, href: country.route },
      { label: "Blog", href: blogRoute },
      { label: blog.main_title || "Blog Post", href: route },
    ],
    seo: {
      title:
        blog.seo_data?.meta_title ||
        `${blog.main_title || "Real Estate Blog"} | APIL Properties`,
      description:
        blog.seo_data?.meta_description ||
        truncateBlogText(plainDescription, 165),
      keywords: blog.seo_data?.meta_keyword || "real estate blog, APIL Properties",
    },
  };
}

export async function fetchBlogPreviewItems(
  perPage = 4,
  locale?: ApiLocale,
) {
  const { blogs } = await fetchBlogs({ perPage, locale });

  return blogs;
}

export async function fetchCountryBlogPreviewItems(
  countrySlug: string,
  perPage = 4,
  locale?: ApiLocale,
) {
  const { blogs } = await fetchBlogs({ countrySlug, perPage, locale });

  return blogs;
}

export async function resolveCountryBlogsPage(
  countrySlug: string,
  page = 1,
  locale?: ApiLocale,
) {
  const country = await resolveCountryPage(countrySlug, locale);
  if (!country) return null;

  const [{ blogs, total, meta }, commonContent] = await Promise.all([
    fetchBlogs({
      countrySlug: country.slug,
      perPage: 9,
      page,
      locale,
    }),
    fetchCommonListingContent({
      countrySlug: country.slug,
      hub: "blogs",
      locale,
    }),
  ]);
  if (!blogs.length) return null;

  return applyCommonListingContent(
    buildCountryBlogsPage(country, blogs, total, meta),
    commonContent,
  );
}

export async function resolveCountryBlogDetailPage(
  countrySlug: string,
  blogSlug: string,
  locale?: ApiLocale,
) {
  const country = await resolveCountryPage(countrySlug, locale);
  const blog = await fetchBlogBySlug(blogSlug, locale);

  if (!country || !blog) return null;
  if (blog.country?.slug !== country.slug) return null;

  const { blogs } = await fetchBlogs({
    countrySlug: country.slug,
    perPage: 9,
    locale,
  });

  return buildCountryBlogDetailPage(
    country,
    blog,
    blogs.filter((item) => item.main_title_slug !== blog.main_title_slug).slice(0, 3),
    blogs,
  );
}

export function getCountryBlogStaticParams() {
  return getCountryPageSlugs().map((country) => ({ country }));
}

export async function getCountryBlogDetailStaticParams() {
  const { blogs } = await fetchBlogs(500);
  const supportedCountries = new Set(getCountryPageSlugs());

  return blogs.reduce<Array<{ country: string; blog: string }>>((params, blog) => {
    const countrySlug = blog.country?.slug;
    const blogSlug = blog.main_title_slug;

    if (!countrySlug || !blogSlug || !supportedCountries.has(countrySlug)) {
      return params;
    }

    params.push({
      country: countrySlug,
      blog: blogSlug,
    });

    return params;
  }, []);
}
