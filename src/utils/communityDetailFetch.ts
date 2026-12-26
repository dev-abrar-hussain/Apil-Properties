import { CachedFetch, Fetch, type ApiLocale } from "@/utils/fetch";
import { collectCommonListingCharts } from "@/utils/commonListingContent";
import {
  normalizeChartSectionApiData,
  type ChartMasterApiItem,
  type ChartSectionApiData,
  type ChartSectionApiPayload,
} from "@/components/charts";

export interface CommunityVideoData {
  video_id?: string;
  video_title?: string;
  video_description?: string;
  video_image?: string | null;
  video_img_alt?: string | null;
}

export interface CommunityDetailData {
  id: number;
  slug: string;
  name: string;
  details?: string | null;
  city?: string | null;
  video?: CommunityVideoData | null;
  explore_more_property?: {
    explore_more_property_image?: string | null;
    explore_more_property_title?: string | null;
    explore_more_property_description?: string | null;
  } | null;
  faq?: {
    id?: number;
    question: string;
    answer: string;
  }[];
  seo_data?: {
    meta_title?: string | null;
    meta_description?: string | null;
    meta_keyword?: string | null;
    canonical_url?: string | null;
  } | null;
  is_new_theme?: boolean;
  theme_hero?: {
    title?: string | null;
    description?: string | null;
    image?: string | null;
    image_alt?: string | null;
  } | null;
  theme_stats?: {
    value: string;
    title: string;
  }[];
  theme_community_overview?: {
    title?: string | null;
    description?: string | null;
    at_a_glance?: {
      label?: string | null;
      value?: string | null;
    }[];
  } | null;
  theme_faq?: {
    items?: {
      question: string;
      answer: string;
    }[];
  } | null;
  theme_seo?: {
    meta_title?: string | null;
    meta_description?: string | null;
    meta_keyword?: string | null;
    canonical_url?: string | null;
  } | null;
}

interface CommunityDetailResponse {
  data?: CommunityDetailData;
}

interface ProjectsResponse {
  data?: any[];
}

// ─── Common Listing Types for Community ──────────────────────────────────────

export interface CommunityContentBlock {
  content: string;
  image?: string;
  imageAlt?: string;
}

type CommonListingContentValue =
  | string
  | {
      content?: string | null;
    }
  | null;

type CommonListingContentBlockValue =
  | string
  | {
      content?: string | null;
      image?: string | null;
      img_alt?: string | null;
      chart_master?: ChartMasterApiItem | null;
    };

interface CommonListingApiItem extends ChartSectionApiPayload {
  id?: number;
  content?: CommonListingContentValue;
  hero?: {
    title?: string | null;
    description?: string | null;
    image?: string | null;
    img_alt?: string | null;
  } | null;
  contents?: CommonListingContentBlockValue[] | CommonListingContentBlockValue | null;
  seo_data?: {
    meta_title?: string | null;
    meta_keyword?: string | null;
    meta_description?: string | null;
    canonical_url?: string | null;
  } | null;
  faqs?: {
    id?: number | string;
    question?: string | null;
    answer?: string | null;
  }[];
  recommended_searches?: boolean | number | string | null;
}

interface CommonListingApiResponse {
  data?: CommonListingApiItem[];
}

export interface CommunityCommonListingData extends ChartSectionApiData {
  apiContentBacked?: boolean;
  hero?: {
    title?: string;
    description?: string;
    image?: string;
    imageAlt?: string;
  };
  seo?: {
    title?: string;
    description?: string;
    keywords?: string;
    canonicalUrl?: string;
  };
  seoContentHtml?: string;
  contentBlocks: CommunityContentBlock[];
  recommended_searches?: boolean;
  faqs: { id: number | string; question: string; answer: string }[];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getAssetUrl(path?: string | null) {
  if (!path) return undefined;
  const cleanPath = path.trim();
  if (!cleanPath) return undefined;
  if (cleanPath.startsWith("http://") || cleanPath.startsWith("https://")) return cleanPath;
  if (cleanPath.startsWith("/")) return cleanPath;
  const baseUrl = process.env.NEXT_PUBLIC_IMG_URL?.replace(/\/$/, "");
  return baseUrl ? `${baseUrl}/${cleanPath}` : undefined;
}

function stripHtmlTags(value?: string | null) {
  if (!value) return undefined;
  return value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() || undefined;
}

function sanitizeHtml(value?: string | null) {
  if (!value?.trim()) return undefined;

  return value
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .replace(/<p\b[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>/gi, "")
    .replace(/(?:<br\s*\/?>\s*){3,}/gi, "<br><br>")
    // Some CMS entries contain an escaped, malformed duplicate such as
    // `&lt; a href="..."&gt;` immediately before the real anchor. Remove only
    // that duplicate and keep the valid link which follows it.
    .replace(
      /&lt;\s*a\b(?:(?!&gt;)[\s\S])*?\bhref=(["'])([^"']+)\1(?:(?!&gt;)[\s\S])*?&gt;\s*(?=<a\b[^>]*\bhref=\1\2\1)/gi,
      "",
    )
    .trim();
}

function getContentHtml(content?: CommonListingContentValue) {
  if (typeof content === "string") {
    return content;
  }

  return content?.content || undefined;
}

function getContentBlockHtml(block: CommonListingContentBlockValue) {
  if (typeof block === "string") {
    return block;
  }

  return block.content || undefined;
}

function mapCommonListingContentBlocks(
  contents?: CommonListingApiItem["contents"],
) {
  const blocks = Array.isArray(contents)
    ? contents
    : contents
      ? [contents]
      : [];

  return blocks.reduce<CommunityContentBlock[]>((items, block) => {
    const content = sanitizeHtml(getContentBlockHtml(block));

    if (!content) return items;

    items.push({
      content,
      image: typeof block === "string" ? undefined : getAssetUrl(block.image),
      imageAlt:
        typeof block === "string" ? undefined : block.img_alt?.trim() || undefined,
    });

    return items;
  }, []);
}

function buildCommunityCommonListingUrl(countrySlug: string, citySlug: string, communitySlug: string) {
  const params = new URLSearchParams();
  params.set("filter[country_slug]", countrySlug);
  params.set("filter[city_slug]", citySlug);
  params.set("filter[community_area_slug]", communitySlug);
  return `common-listing?${params.toString()}`;
}

function mapCommonListingResponse(response?: CommonListingApiResponse | null): CommunityCommonListingData | null {
  const item = response?.data?.[0];
  if (!item) {
    return {
      apiContentBacked: false,
      contentBlocks: [],
      faqs: [],
    };
  }

  const hero = item.hero;
  const seo = item.seo_data;
  const rawContentBlocks = Array.isArray(item.contents)
    ? item.contents
    : item.contents
      ? [item.contents]
      : [];
  const chartSection = normalizeChartSectionApiData(item);
  const charts = collectCommonListingCharts({
    chart_master_data: item.chart_master_data,
    chart_masters: item.chart_masters,
    contents: rawContentBlocks.reduce<
      { chart_master?: ChartMasterApiItem | null }[]
    >((blocks, block) => {
      if (typeof block !== "string" && block.chart_master) {
        blocks.push({ chart_master: block.chart_master });
      }
      return blocks;
    }, []),
  });
  const contentBlocks = mapCommonListingContentBlocks(item.contents);

  const faqs = (item.faqs || []).reduce<{ id: number | string; question: string; answer: string }[]>((items, faq, index) => {
    const question = faq.question?.trim();
    const answer = faq.answer?.trim();
    if (!question || !answer) return items;
    items.push({ id: faq.id ?? `cl-community-faq-${index}`, question, answer });
    return items;
  }, []);

  return {
    apiContentBacked: true,
    hero: {
      title: hero?.title?.trim() || undefined,
      description: stripHtmlTags(hero?.description),
      image: getAssetUrl(hero?.image),
      imageAlt: hero?.img_alt?.trim() || undefined,
    },
    seo: {
      title: seo?.meta_title?.trim() || undefined,
      description: seo?.meta_description?.trim() || undefined,
      keywords: seo?.meta_keyword?.trim() || undefined,
    },
    seoContentHtml: sanitizeHtml(getContentHtml(item.content)),
    contentBlocks,
    faqs,
    recommended_searches: Boolean(item.recommended_searches),
    chart_master_data: chartSection.chart_master_data,
    chart_masters: charts.length ? charts : null,
  };
}

// ─── Public Functions ────────────────────────────────────────────────────────

// ─── Public Functions ────────────────────────────────────────────────────────

export async function fetchCommunityDetail(
  communitySlug: string,
  locale?: ApiLocale,
) {
  const response = await CachedFetch<CommunityDetailResponse>(
    `community-areas/${communitySlug}`,
    3600,
    locale,
  );

  return response.data ?? null;
}

export async function fetchCommunityProjects(
  communityName: string,
  locale?: ApiLocale,
) {
  const params = new URLSearchParams({
    per_page: "4",
    "filter[community_area_name]": communityName,
  });

  const response = await CachedFetch<ProjectsResponse>(
    `projects?${params.toString()}`,
    3600,
    locale,
  );

  return response.data ?? [];
}

export async function fetchCommunityCommonListing(
  countrySlug: string,
  citySlug: string,
  communitySlug: string,
  locale?: ApiLocale,
): Promise<CommunityCommonListingData | null> {
  try {
    const response = await Fetch<CommonListingApiResponse>(
      buildCommunityCommonListingUrl(countrySlug, citySlug, communitySlug),
      { showProgress: false, locale },
    );
    return mapCommonListingResponse(response);
  } catch (error) {
    console.error("Error fetching community common listing:", error);
    return null;
  }
}
