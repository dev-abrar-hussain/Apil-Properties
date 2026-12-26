import {
  getCountryPageSlugs,
  type CountryBreadcrumbItem,
  type CountryFAQItem,
} from "@/data/countries";
import { resolveChartSectionApiData } from "@/components/charts/chartSectionData";
import type { ChartSectionApiData } from "@/components/charts/types";
import type {
  IQuestion,
  IQuestionCategory,
  IQuestionCategoryDetail,
  IQuestionDetail,
} from "@/types/questions";
import type { IProperty } from "@/types/property";
import type { CountryServicePreviewItem } from "@/types/service";
import {
  applyCommonListingContent,
  fetchCommonListingContent,
} from "@/utils/commonListingContent";
import type { CommonListingContentBlock } from "@/utils/commonListingContent";
import { resolveCityPage } from "@/utils/cityPageFetch";
import {
  fetchServicePreviewItems,
  resolveCountryPage,
} from "@/utils/countryPageFetch";
import { CachedFetch, type ApiLocale } from "@/utils/fetch";
import {
  fetchRelatedProperties,
  getPropertyViewMoreUrl,
} from "@/utils/relatedListings";

type QuestionCategoryApiItem = {
  id: number;
  slug: string;
  name?: string | null;
  question_category_name?: string | null;
  image?: string | null;
  image_alt?: string | null;
  questions_count?: number;
};

interface QuestionCategoryListResponse {
  data?: QuestionCategoryApiItem[];
  categories?:
    | QuestionCategoryApiItem[]
    | {
        data?: QuestionCategoryApiItem[];
      };
}

interface QuestionListResponse {
  data?: IQuestion[];
  categories?: QuestionCategoryListResponse["categories"];
  meta?: {
    current_page?: number;
    last_page?: number;
    per_page?: number;
    total?: number;
    from?: number | null;
    to?: number | null;
  };
}

export interface QuestionPagination {
  currentPage: number;
  lastPage: number;
  perPage: number;
  total: number;
}

export interface QuestionsLocationPageData extends ChartSectionApiData {
  countrySlug: string;
  citySlug?: string;
  locationName: string;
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
  categories: IQuestionCategory[];
  questions: IQuestion[];
  pagination: QuestionPagination;
  seoContentHtml?: string;
  contentBlocks?: CommonListingContentBlock[];
  canonicalUrl?: string | null;
  apiContentBacked?: boolean;
  services?: CountryServicePreviewItem[];
  propertiesPreview?: IProperty[];
  servicesHref?: string;
  propertiesHref?: string;
}

export interface QuestionsCategoryPageData extends QuestionsLocationPageData {
  category: IQuestionCategoryDetail;
}

export interface SingleQuestionPageData extends QuestionsCategoryPageData {
  question: IQuestionDetail;
  relatedQuestions: IQuestion[];
}

function getCleanString(value?: unknown) {
  if (typeof value !== "string") return undefined;
  const cleanValue = value.trim();
  return cleanValue ? cleanValue : undefined;
}

function stripHtml(value?: string | null) {
  return (
    value
      ?.replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim() || undefined
  );
}

function buildQuestionMetaDescription(answer?: string | null) {
  const description = stripHtml(answer);

  if (!description) return "";
  if (description.length <= 170) return description;

  return `${description.slice(0, 170).trimEnd()}...`;
}

function getAssetUrl(path?: string | null) {
  const cleanPath = getCleanString(path);
  if (!cleanPath) return undefined;
  if (/^https?:\/\//i.test(cleanPath) || cleanPath.startsWith("/")) {
    return cleanPath;
  }

  const baseUrl = process.env.NEXT_PUBLIC_IMG_URL?.replace(/\/$/, "");
  return baseUrl ? `${baseUrl}/${cleanPath.replace(/^\//, "")}` : cleanPath;
}

function buildQuestionsEndpoint({
  countrySlug,
  citySlug,
  categorySlug,
  categoryId,
  perPage = 100,
  page = 1,
}: {
  countrySlug?: string;
  citySlug?: string;
  categorySlug?: string;
  categoryId?: number;
  perPage?: number;
  page?: number;
}) {
  const params = new URLSearchParams();
  if (countrySlug) params.set("filter[country_slug]", countrySlug);
  if (citySlug) params.set("filter[city_slug]", citySlug);
  if (categoryId) {
    params.set("filter[question_category_id]", String(categoryId));
  } else if (categorySlug) {
    params.set("filter[category_slug]", categorySlug);
  }
  params.set("per_page", String(perPage));
  params.set("page", String(page));

  return `questions?${params.toString()}`;
}

function buildLocationQuestionsEndpoint({
  countrySlug,
  citySlug,
  perPage = 500,
  page = 1,
}: {
  countrySlug: string;
  citySlug?: string;
  perPage?: number;
  page?: number;
}) {
  const params = new URLSearchParams();

  params.set("filter[country_slug]", countrySlug);
  if (citySlug) params.set("filter[city_slug]", citySlug);
  params.set("per_page", String(perPage));
  params.set("page", String(page));

  return `questions?${params.toString()}`;
}

function buildQuestionCategoriesEndpoint({
  countrySlug,
  citySlug,
}: {
  countrySlug: string;
  citySlug?: string;
}) {
  const params = new URLSearchParams();
  params.set("filter[country_slug]", countrySlug);
  if (citySlug) params.set("filter[city_slug]", citySlug);
  params.set("categories", "true");

  return `questions?${params.toString()}`;
}

function buildQuestionCategoryDetailEndpoint({
  categorySlug,
  countrySlug,
  citySlug,
}: {
  categorySlug: string;
  countrySlug?: string;
  citySlug?: string;
}) {
  const params = new URLSearchParams();
  if (countrySlug) params.set("filter[country_slug]", countrySlug);
  if (citySlug) params.set("filter[city_slug]", citySlug);
  const query = params.toString();

  return `question-categories/${encodeURIComponent(categorySlug)}${
    query ? `?${query}` : ""
  }`;
}

function mapCategoryList(response: QuestionCategoryListResponse | null) {
  const categoryFacet = response?.categories;
  const source = Array.isArray(categoryFacet)
    ? categoryFacet
    : categoryFacet?.data?.length
      ? categoryFacet.data
      : response?.data || [];

  return source.reduce<IQuestionCategory[]>((items, item) => {
    const slug = getCleanString(item.slug);
    const name =
      getCleanString(item.question_category_name) || getCleanString(item.name);

    if (!slug || !name) return items;

    items.push({
      id: item.id,
      slug,
      question_category_name: name,
      image: getAssetUrl(item.image),
      image_alt: getCleanString(item.image_alt),
      questions_count: item.questions_count,
    });

    return items;
  }, []);
}

function filterCountedCategories(categories: IQuestionCategory[]) {
  return categories.filter((category) => Number(category.questions_count) > 0);
}

function getPagination(
  meta?: QuestionListResponse["meta"],
): QuestionPagination {
  const currentPage = Number(meta?.current_page) || 1;
  const lastPage = Number(meta?.last_page) || 1;
  const perPage = Number(meta?.per_page) || 12;
  const total = Number(meta?.total) || 0;

  return {
    currentPage,
    lastPage: Math.max(lastPage, 1),
    perPage,
    total,
  };
}

export function getQuestionPageNumber(value?: string | string[]) {
  const rawValue = Array.isArray(value) ? value[0] : value;
  const page = Number(rawValue);
  return Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
}

function emptyQuestionResult(page = 1, perPage = 12) {
  return {
    questions: [] as IQuestion[],
    pagination: {
      currentPage: page,
      lastPage: 1,
      perPage,
      total: 0,
    },
  };
}

function paginateQuestions(
  questions: IQuestion[],
  page = 1,
  perPage = 12,
) {
  const currentPage = Math.max(page, 1);
  const lastPage = Math.max(Math.ceil(questions.length / perPage), 1);
  const start = (currentPage - 1) * perPage;

  return {
    questions: questions.slice(start, start + perPage),
    pagination: {
      currentPage,
      lastPage,
      perPage,
      total: questions.length,
    },
  };
}

function questionMatchesLocation({
  question,
  countrySlug,
  citySlug,
}: {
  question: IQuestion | IQuestionDetail;
  countrySlug: string;
  citySlug?: string;
}) {
  const questionCountrySlug = getCleanString(question.country?.slug);
  const questionCitySlug = getCleanString(question.city?.slug);
  const hasCityScope =
    Boolean(questionCitySlug) ||
    Boolean(question.city?.id) ||
    Boolean(getCleanString(question.city?.name));

  if (questionCountrySlug && questionCountrySlug !== countrySlug) {
    return false;
  }

  if (citySlug) {
    return questionCitySlug === citySlug;
  }

  return questionCountrySlug === countrySlug && !hasCityScope;
}

function isMissingQuestionsResponse(error: unknown) {
  return (
    error instanceof Error &&
    /Request failed with status 404/.test(error.message)
  );
}

async function fetchQuestionCategories({
  countrySlug,
  citySlug,
  locale,
}: {
  countrySlug: string;
  citySlug?: string;
  locale?: ApiLocale;
}) {
  try {
    const [response, scopedQuestions] = await Promise.all([
      CachedFetch<QuestionCategoryListResponse>(
        buildQuestionCategoriesEndpoint({ countrySlug, citySlug }),
        0,
        locale,
      ),
      fetchAllLocationQuestions({ countrySlug, citySlug, locale }),
    ]);
    const apiCategories = mapCategoryList(response);
    const apiCategoryBySlug = new Map(
      apiCategories.map((category) => [category.slug, category]),
    );
    const enrichedQuestions = await enrichQuestionsWithCategory(
      scopedQuestions,
      locale,
    );
    const categoryCountBySlug = new Map<string, number>();

    enrichedQuestions.forEach((question) => {
      const categorySlug = getQuestionCategorySlug(question);
      if (!categorySlug) return;

      categoryCountBySlug.set(
        categorySlug,
        (categoryCountBySlug.get(categorySlug) || 0) + 1,
      );
    });

    return filterCountedCategories(
      Array.from(categoryCountBySlug.entries()).reduce<IQuestionCategory[]>(
        (items, [slug, count]) => {
          const apiCategory = apiCategoryBySlug.get(slug);
          const matchedQuestion = enrichedQuestions.find(
            (question) => getQuestionCategorySlug(question) === slug,
          );
          const questionCategory = matchedQuestion
            ? getQuestionCategory(matchedQuestion)
            : null;
          const name =
            apiCategory?.question_category_name ||
            questionCategory?.question_category_name;

          if (!name) return items;

          items.push({
            ...apiCategory,
            id: questionCategory?.id || apiCategory?.id || 0,
            slug,
            question_category_name: name,
            questions_count: count,
          });

          return items;
        },
        [],
      ),
    );
  } catch (error) {
    if (isMissingQuestionsResponse(error)) {
      return [];
    }

    console.error("Error fetching question categories:", error);
    return [];
  }
}

async function fetchQuestions({
  countrySlug,
  citySlug,
  categorySlug,
  categoryId,
  perPage = 12,
  page = 1,
  locale,
  scopeByLocation = true,
}: {
  countrySlug: string;
  citySlug?: string;
  categorySlug?: string;
  categoryId?: number;
  perPage?: number;
  page?: number;
  locale?: ApiLocale;
  scopeByLocation?: boolean;
}) {
  if (categoryId) {
    return fetchCategoryQuestions({
      countrySlug,
      citySlug,
      categorySlug,
      categoryId,
      perPage,
      page,
      locale,
    });
  }

  if (!categorySlug) {
    return fetchLocationQuestions({
      countrySlug,
      citySlug,
      perPage,
      page,
      locale,
    });
  }

  try {
    const response = await CachedFetch<QuestionListResponse>(
      buildQuestionsEndpoint({
        countrySlug: scopeByLocation ? countrySlug : undefined,
        citySlug: scopeByLocation ? citySlug : undefined,
        categorySlug,
        perPage,
        page,
      }),
      undefined,
      locale,
    );
    const questions = await enrichQuestionsWithCategory(
      response.data || [],
      locale,
    );
    const pagination = getPagination(response.meta);

    if (categorySlug) {
      return {
        questions: scopeByLocation
          ? questions.filter((question) =>
              questionMatchesLocation({
                question,
                countrySlug,
                citySlug,
              }),
            )
          : questions,
        pagination,
      };
    }

    return {
      questions: questions.filter((question) =>
        getQuestionCategorySlug(question),
      ),
      pagination,
    };
  } catch (error) {
    if (isMissingQuestionsResponse(error)) {
      return emptyQuestionResult(page, perPage);
    }

    console.error("Error fetching questions:", error);
    return emptyQuestionResult(page, perPage);
  }
}

async function fetchAllLocationQuestions({
  countrySlug,
  citySlug,
  locale,
}: {
  countrySlug: string;
  citySlug?: string;
  locale?: ApiLocale;
}) {
  const questions: IQuestion[] = [];
  let apiPage = 1;
  let lastPage = 1;

  try {
    do {
      const response = await CachedFetch<QuestionListResponse>(
        buildLocationQuestionsEndpoint({
          countrySlug,
          citySlug,
          perPage: 500,
          page: apiPage,
        }),
        undefined,
        locale,
      );

      if (!response.data?.length) break;

      questions.push(...response.data);
      lastPage = response.meta?.last_page || apiPage;
      apiPage += 1;
    } while (apiPage <= lastPage);
  } catch (error) {
    console.error(
      `fetchAllLocationQuestions failed for ${countrySlug}/${citySlug}:`,
      error,
    );
    return [];
  }

  return questions.filter((question) =>
    questionMatchesLocation({
      question,
      countrySlug,
      citySlug,
    }),
  );
}

async function fetchLocationQuestions({
  countrySlug,
  citySlug,
  perPage = 12,
  page = 1,
  locale,
}: {
  countrySlug: string;
  citySlug?: string;
  perPage?: number;
  page?: number;
  locale?: ApiLocale;
}) {
  try {
    const questions = await fetchAllLocationQuestions({
      countrySlug,
      citySlug,
      locale,
    });

    const categorizedQuestions = questions.filter(
      (question) => getQuestionCategorySlug(question),
    );

    return paginateQuestions(categorizedQuestions, page, perPage);
  } catch (error) {
    if (isMissingQuestionsResponse(error)) {
      return emptyQuestionResult(page, perPage);
    }

    console.error("Error fetching location questions:", error);
    return emptyQuestionResult(page, perPage);
  }
}

async function fetchCategoryQuestions({
  countrySlug,
  citySlug,
  categorySlug,
  categoryId,
  perPage = 12,
  page = 1,
  locale,
}: {
  countrySlug: string;
  citySlug?: string;
  categorySlug?: string;
  categoryId: number;
  perPage?: number;
  page?: number;
  locale?: ApiLocale;
}) {
  try {
    const questions: IQuestion[] = [];
    let apiPage = 1;
    let lastPage = 1;

    do {
      const response = await CachedFetch<QuestionListResponse>(
        buildQuestionsEndpoint({
          countrySlug,
          citySlug,
          categoryId,
          perPage: 500,
          page: apiPage,
        }),
        undefined,
        locale,
      );

      if (!response.data?.length) break;

      questions.push(...response.data);
      lastPage = response.meta?.last_page || apiPage;
      apiPage += 1;
    } while (apiPage <= lastPage);

    const enrichedQuestions = await enrichQuestionsWithCategory(
      questions,
      locale,
    );
    const filteredQuestions = enrichedQuestions.filter((question) => {
      const resolvedCategorySlug = getQuestionCategorySlug(question);

      if (categorySlug && resolvedCategorySlug !== categorySlug) {
        return false;
      }

      return questionMatchesLocation({
        question,
        countrySlug,
        citySlug,
      });
    });

    return paginateQuestions(filteredQuestions, page, perPage);
  } catch (error) {
    if (isMissingQuestionsResponse(error)) {
      return emptyQuestionResult(page, perPage);
    }

    console.error("Error fetching category questions:", error);
    return emptyQuestionResult(page, perPage);
  }
}

export async function fetchQuestionPreviewItems({
  countrySlug,
  citySlug,
  categorySlug,
  perPage = 4,
  locale,
  scopeByLocation = true,
}: {
  countrySlug: string;
  citySlug?: string;
  categorySlug?: string;
  perPage?: number;
  locale?: ApiLocale;
  scopeByLocation?: boolean;
}) {
  const normalizedCountrySlug = countrySlug.trim().toLowerCase();
  const resolvedCountrySlug = getCountryPageSlugs().find(
    (slug) => slug.toLowerCase() === normalizedCountrySlug,
  );

  if (!resolvedCountrySlug) {
    return [];
  }

  const result = await fetchQuestions({
    countrySlug: resolvedCountrySlug,
    citySlug,
    categorySlug,
    perPage,
    locale,
    scopeByLocation,
  });

  return result.questions;
}

export async function enrichQuestionsWithCategory(
  questions: IQuestion[],
  locale?: ApiLocale,
) {
  if (!questions || !questions.length) return questions;

  const questionsToEnrich = questions.filter(
    (question) => !getQuestionCategorySlug(question) || !question.city?.slug,
  );

  if (!questionsToEnrich.length) return questions;

  const details = await Promise.all(
    questionsToEnrich.map((question) =>
      fetchQuestionDetail(question.slug, locale).catch(() => null),
    ),
  );
  const detailBySlug = new Map(
    details
      .filter((detail): detail is IQuestionDetail => Boolean(detail))
      .map((detail) => [detail.slug, detail]),
  );

  return questions.map((question) => {
    const detail = detailBySlug.get(question.slug);
    const category =
      getQuestionCategory(question) ||
      (detail ? getQuestionCategory(detail) : null);
    const city = question.city?.slug ? question.city : detail?.city || null;
    const country = question.country?.slug
      ? question.country
      : detail?.country || null;

    return {
      ...question,
      ...(category ? { questionCategory: category } : {}),
      ...(city ? { city } : {}),
      ...(country ? { country } : {}),
    };
  });
}

async function fetchQuestionCategory({
  categorySlug,
  countrySlug,
  citySlug,
  locale,
}: {
  categorySlug: string;
  countrySlug?: string;
  citySlug?: string;
  locale?: ApiLocale;
}) {
  try {
    const response = await CachedFetch<{ data?: IQuestionCategoryDetail }>(
      buildQuestionCategoryDetailEndpoint({
        categorySlug,
        countrySlug,
        citySlug,
      }),
      0,
      locale,
    );
    return response.data || null;
  } catch (error) {
    if (isMissingQuestionsResponse(error)) {
      return null;
    }

    console.error("Error fetching question category:", error);
    return null;
  }
}

async function fetchQuestionDetail(questionSlug: string, locale?: ApiLocale) {
  try {
    const response = await CachedFetch<{ data?: IQuestionDetail }>(
      `questions/${questionSlug}`,
      undefined,
      locale,
    );
    return response.data || null;
  } catch (error) {
    console.error("Error fetching question detail:", error);
    return null;
  }
}

export function getQuestionRoute({
  countrySlug,
  citySlug,
  categorySlug,
  questionSlug,
}: {
  countrySlug: string;
  citySlug?: string;
  categorySlug: string;
  questionSlug?: string;
}) {
  const baseRoute = citySlug
    ? `/${countrySlug}/${citySlug}/questions/${categorySlug}`
    : `/${countrySlug}/questions/${categorySlug}`;

  return questionSlug ? `${baseRoute}/${questionSlug}` : baseRoute;
}

export function getQuestionCategorySlug(
  question: IQuestion | IQuestionDetail,
) {
  return (
    getCleanString(question.questionCategory?.slug) ||
    getCleanString(question.question_category?.slug) ||
    getCleanString(
      (question as IQuestion & { category?: { slug?: string | null } }).category
        ?.slug,
    )
  );
}

function getQuestionCategory(question: IQuestion | IQuestionDetail) {
  const category = (question.questionCategory ||
    question.question_category ||
    (
      question as IQuestion & {
        category?: {
          id?: number;
          slug?: string | null;
          name?: string | null;
          question_category_name?: string | null;
        } | null;
      }
    ).category) as
    | {
        id?: number;
        slug?: string | null;
        name?: string | null;
        question_category_name?: string | null;
      }
    | null
    | undefined;

  const slug = getCleanString(category?.slug);
  const name =
    getCleanString(category?.question_category_name) ||
    getCleanString(category?.name);

  if (!slug || !name) return null;

  return {
    id: Number(category?.id) || 0,
    slug,
    question_category_name: name,
  };
}

export function mapQuestionsToLinks({
  questions,
  countrySlug,
  citySlug,
}: {
  questions: IQuestion[];
  countrySlug: string;
  citySlug?: string;
}) {
  return questions.map((question) => {
    const resolvedCountrySlug = question.country?.slug || countrySlug;
    const resolvedCitySlug = citySlug;
    const categorySlug = getQuestionCategorySlug(question);

    return {
      text: question.question,
      href: categorySlug
        ? getQuestionRoute({
            countrySlug: resolvedCountrySlug,
            citySlug: resolvedCitySlug,
            categorySlug,
            questionSlug: question.slug,
          })
        : "",
    };
  });
}

export async function fetchCountryQuestionsPageData(
  countrySlug: string,
  pageNumber = 1,
  locale?: ApiLocale,
): Promise<QuestionsLocationPageData | null> {
  const country = await resolveCountryPage(countrySlug, locale);
  if (!country) return null;

  const route = `${country.route}/questions`;
  const [categories, questionResult, commonContent, services, propertiesResult] =
    await Promise.all([
      fetchQuestionCategories({ countrySlug: country.slug, locale }),
      fetchQuestions({ countrySlug: country.slug, page: pageNumber, locale }),
      fetchCommonListingContent({
        countrySlug: country.slug,
        hub: "questions",
        locale,
      }),
      fetchServicePreviewItems({
        countrySlug: country.slug,
        baseRoute: country.route,
        locale,
      }),
      fetchRelatedProperties({
        countrySlug: country.slug,
        perPage: 3,
        locale,
        projectUnique: true,
      }),
    ]);

  const page: QuestionsLocationPageData = {
    countrySlug: country.slug,
    locationName: country.shortName,
    route,
    hero: {
      title:
        locale === "ar"
          ? `أسئلة عقارية في ${country.shortName}`
          : `${country.shortName} Real Estate Questions`,
      description: "",
      image: country.hero.image || "",
      imageAlt:
        locale === "ar"
          ? `أسئلة عقارية في ${country.shortName}`
          : `${country.shortName} real estate questions`,
    },
    seo: {
      title:
        locale === "ar"
          ? `أسئلة عقارية في ${country.shortName} | APIL Properties`
          : `${country.shortName} Real Estate Questions | APIL Properties`,
      description: "",
      keywords: country.shortName,
    },
    breadcrumbs: [
      {
        label: locale === "ar" ? "الرئيسية" : "Home",
        href: locale === "ar" ? "/ar" : "/",
      },
      {
        label: locale === "ar" ? country.shortName : country.shortName,
        href: country.route,
      },
      {
        label: locale === "ar" ? "الأسئلة الشائعة" : "Questions",
        href: route,
      },
    ],
    faqs: [],
    categories,
    questions: questionResult.questions,
    pagination: questionResult.pagination,
    services,
    propertiesPreview: propertiesResult.properties.slice(0, 3),
    servicesHref: `${country.route}/services`,
    propertiesHref: getPropertyViewMoreUrl({ countrySlug: country.slug }),
  };

  const appliedPage = applyCommonListingContent(page, commonContent);

  return questionResult.questions.length || categories.length
    ? { ...appliedPage, apiContentBacked: true }
    : null;
}

export async function fetchCityQuestionsPageData({
  countrySlug,
  citySlug,
  pageNumber = 1,
  locale,
}: {
  countrySlug: string;
  citySlug: string;
  pageNumber?: number;
  locale?: ApiLocale;
}): Promise<QuestionsLocationPageData | null> {
  const country = await resolveCountryPage(countrySlug, locale);
  const city = await resolveCityPage(countrySlug, citySlug, locale);
  if (!country || !city) return null;

  const route = `${city.route}/questions`;
  const [categories, questionResult, commonContent, services, propertiesResult] =
    await Promise.all([
      fetchQuestionCategories({
        countrySlug: country.slug,
        citySlug: city.slug,
        locale,
      }),
      fetchQuestions({
        countrySlug: country.slug,
        citySlug: city.slug,
        page: pageNumber,
        locale,
      }),
      fetchCommonListingContent({
        countrySlug: country.slug,
        citySlug: city.slug,
        hub: "questions",
        locale,
      }),
      fetchServicePreviewItems({
        countrySlug: country.slug,
        baseRoute: country.route,
        locale,
      }),
      fetchRelatedProperties({
        countrySlug: country.slug,
        citySlug: city.slug,
        perPage: 3,
        locale,
        projectUnique: true,
      }),
    ]);

  const page: QuestionsLocationPageData = {
    countrySlug: country.slug,
    citySlug: city.slug,
    locationName: city.name,
    route,
    hero: {
      title:
        locale === "ar"
          ? `أسئلة عقارية في ${city.name}`
          : `${city.name} Real Estate Questions`,
      description: "",
      image: city.hero.image || country.hero.image || "",
      imageAlt:
        locale === "ar"
          ? `أسئلة عقارية في ${city.name}`
          : `${city.name} real estate questions`,
    },
    seo: {
      title:
        locale === "ar"
          ? `أسئلة عقارية في ${city.name} | APIL Properties`
          : `${city.name} Real Estate Questions | APIL Properties`,
      description: "",
      keywords: city.name,
    },
    breadcrumbs: [
      {
        label: locale === "ar" ? "الرئيسية" : "Home",
        href: locale === "ar" ? "/ar" : "/",
      },
      {
        label: locale === "ar" ? country.shortName : country.shortName,
        href: country.route,
      },
      {
        label: locale === "ar" ? city.name : city.name,
        href: city.route,
      },
      {
        label: locale === "ar" ? "الأسئلة الشائعة" : "Questions",
        href: route,
      },
    ],
    faqs: [],
    categories,
    questions: questionResult.questions,
    pagination: questionResult.pagination,
    services,
    propertiesPreview: propertiesResult.properties.slice(0, 3),
    servicesHref: `${country.route}/services`,
    propertiesHref: getPropertyViewMoreUrl({
      countrySlug: country.slug,
      citySlug: city.slug,
    }),
  };

  const appliedPage = applyCommonListingContent(page, commonContent);

  return questionResult.questions.length || categories.length
    ? { ...appliedPage, apiContentBacked: true }
    : null;
}

function buildQuestionCategoryPageData({
  page,
  category,
  route,
  questionResult,
}: {
  page: QuestionsLocationPageData;
  category: IQuestionCategoryDetail;
  route: string;
  questionResult: {
    questions: IQuestion[];
    pagination: QuestionPagination;
  };
}): QuestionsCategoryPageData {
  const categoryName =
    getCleanString(category.question_category_name) ||
    getCleanString((category as any).name) ||
    "";
  const heroImage =
    getAssetUrl(category.hero?.image) || getAssetUrl(category.image);
  const heroImageAlt =
    getCleanString(category.hero?.img_alt) ||
    getCleanString(category.image_alt) ||
    "";
  const seoData = category.seo_data;
  const isAr = page.breadcrumbs[0]?.href === "/ar";
  const locName = page.locationName;

  const defaultTitle = isAr
    ? categoryName
      ? `أسئلة ${categoryName} في ${locName}`
      : `أسئلة عقارية في ${locName}`
    : categoryName
      ? `${categoryName} Questions in ${page.locationName}`
      : `${page.locationName} Real Estate Questions`;

  return {
    ...page,
    ...resolveChartSectionApiData(category),
    route,
    category: {
      ...category,
      question_category_name: categoryName,
    },
    hero: {
      ...page.hero,
      title: getCleanString(category.hero?.title) || defaultTitle,
      description:
        stripHtml(category.hero?.description) ||
        stripHtml(category.ai_answer) ||
        "",
      ...(heroImage ? { image: heroImage } : {}),
      imageAlt: heroImageAlt || page.hero.imageAlt,
    },
    seo: {
      title:
        getCleanString(seoData?.meta_title) || `${defaultTitle} | APIL Properties`,
      description: getCleanString(seoData?.meta_description) || "",
      keywords: getCleanString(seoData?.meta_keyword) || "",
    },
    canonicalUrl: getCleanString(seoData?.canonical_url) || null,
    breadcrumbs: [
      ...page.breadcrumbs,
      { label: categoryName, href: route },
    ],
    questions: questionResult.questions,
    pagination: questionResult.pagination,
  };
}

export async function fetchCountryQuestionCategoryPageData({
  countrySlug,
  categorySlug,
  pageNumber = 1,
  locale,
}: {
  countrySlug: string;
  categorySlug: string;
  pageNumber?: number;
  locale?: ApiLocale;
}): Promise<QuestionsCategoryPageData | null> {
  const page = await fetchCountryQuestionsPageData(
    countrySlug,
    pageNumber,
    locale,
  );
  if (!page) return null;

  const category = await fetchQuestionCategory({
    categorySlug,
    countrySlug: page.countrySlug,
    locale,
  });
  if (!category) return null;
  const selectedCategory = page.categories.find(
    (item) => item.slug === categorySlug,
  );
  if (!selectedCategory) return null;

  const questionResult = await fetchQuestions({
    countrySlug: page.countrySlug,
    categorySlug,
    categoryId: selectedCategory.id,
    page: pageNumber,
    locale,
  });
  const route = getQuestionRoute({
    countrySlug: page.countrySlug,
    categorySlug,
  });
  const [services, propertiesResult] = await Promise.all([
    fetchServicePreviewItems({
      countrySlug: page.countrySlug,
      baseRoute: page.breadcrumbs[1]?.href || `/${page.countrySlug}`,
      locale,
    }),
    fetchRelatedProperties({
      countrySlug: page.countrySlug,
      perPage: 3,
      locale,
      projectUnique: true,
    }),
  ]);

  return {
    ...buildQuestionCategoryPageData({
      page,
      route,
      category,
      questionResult,
    }),
    services,
    propertiesPreview: propertiesResult.properties.slice(0, 3),
    servicesHref: `${page.breadcrumbs[1]?.href || `/${page.countrySlug}`}/services`,
    propertiesHref: getPropertyViewMoreUrl({ countrySlug: page.countrySlug }),
  };
}

export async function fetchCityQuestionCategoryPageData({
  countrySlug,
  citySlug,
  categorySlug,
  pageNumber = 1,
  locale,
}: {
  countrySlug: string;
  citySlug: string;
  categorySlug: string;
  pageNumber?: number;
  locale?: ApiLocale;
}): Promise<QuestionsCategoryPageData | null> {
  const page = await fetchCityQuestionsPageData({
    countrySlug,
    citySlug,
    pageNumber,
    locale,
  });
  if (!page) return null;

  const category = await fetchQuestionCategory({
    categorySlug,
    countrySlug: page.countrySlug,
    citySlug: page.citySlug,
    locale,
  });
  if (!category) return null;
  const selectedCategory = page.categories.find(
    (item) => item.slug === categorySlug,
  );
  if (!selectedCategory) return null;

  const questionResult = await fetchQuestions({
    countrySlug: page.countrySlug,
    citySlug: page.citySlug,
    categorySlug,
    categoryId: selectedCategory.id,
    page: pageNumber,
    locale,
  });
  const route = getQuestionRoute({
    countrySlug: page.countrySlug,
    citySlug: page.citySlug,
    categorySlug,
  });
  const countryRoute = page.breadcrumbs[1]?.href || `/${page.countrySlug}`;
  const [services, propertiesResult] = await Promise.all([
    fetchServicePreviewItems({
      countrySlug: page.countrySlug,
      baseRoute: countryRoute,
      locale,
    }),
    fetchRelatedProperties({
      countrySlug: page.countrySlug,
      citySlug: page.citySlug,
      perPage: 3,
      locale,
      projectUnique: true,
    }),
  ]);

  return {
    ...buildQuestionCategoryPageData({
      page,
      route,
      category,
      questionResult,
    }),
    services,
    propertiesPreview: propertiesResult.properties.slice(0, 3),
    servicesHref: `${countryRoute}/services`,
    propertiesHref: getPropertyViewMoreUrl({
      countrySlug: page.countrySlug,
      citySlug: page.citySlug,
    }),
  };
}

export async function fetchCountrySingleQuestionPageData({
  countrySlug,
  categorySlug,
  questionSlug,
  locale,
}: {
  countrySlug: string;
  categorySlug: string;
  questionSlug: string;
  locale?: ApiLocale;
}): Promise<SingleQuestionPageData | null> {
  const categoryPage = await fetchCountryQuestionCategoryPageData({
    countrySlug,
    categorySlug,
    locale,
  });
  if (!categoryPage) return null;

  const question = await fetchQuestionDetail(questionSlug, locale);
  if (!question) return null;
  if (
    !questionMatchesLocation({
      question,
      countrySlug: categoryPage.countrySlug,
    })
  ) {
    return null;
  }

  const resolvedCategorySlug = getQuestionCategorySlug(question);
  if (!resolvedCategorySlug) return null;
  if (resolvedCategorySlug !== categorySlug) return null;

  const route = getQuestionRoute({
    countrySlug: categoryPage.countrySlug,
    categorySlug: resolvedCategorySlug,
    questionSlug: question.slug,
  });
  const relatedQuestions = categoryPage.questions.filter(
    (item) => item.slug !== question.slug,
  );

  return {
    ...categoryPage,
    ...resolveChartSectionApiData(question),
    route,
    question,
    relatedQuestions,
    hero: {
      ...categoryPage.hero,
      title: question.question,
      description: "",
    },
    seo: {
      title: question.question,
      description: buildQuestionMetaDescription(question.answer),
      keywords: question.seo_data?.meta_keyword || "",
    },
    breadcrumbs: [
      ...categoryPage.breadcrumbs,
      { label: question.question, href: route },
    ],
  };
}

export async function fetchCitySingleQuestionPageData({
  countrySlug,
  citySlug,
  categorySlug,
  questionSlug,
  locale,
}: {
  countrySlug: string;
  citySlug: string;
  categorySlug: string;
  questionSlug: string;
  locale?: ApiLocale;
}): Promise<SingleQuestionPageData | null> {
  const categoryPage = await fetchCityQuestionCategoryPageData({
    countrySlug,
    citySlug,
    categorySlug,
    locale,
  });
  if (!categoryPage) return null;

  const question = await fetchQuestionDetail(questionSlug, locale);
  if (!question) return null;
  if (
    !questionMatchesLocation({
      question,
      countrySlug: categoryPage.countrySlug,
      citySlug: categoryPage.citySlug,
    })
  ) {
    return null;
  }

  const resolvedCategorySlug = getQuestionCategorySlug(question);
  if (!resolvedCategorySlug) return null;
  if (resolvedCategorySlug !== categorySlug) return null;

  const route = getQuestionRoute({
    countrySlug: categoryPage.countrySlug,
    citySlug: categoryPage.citySlug,
    categorySlug: resolvedCategorySlug,
    questionSlug: question.slug,
  });
  const relatedQuestions = categoryPage.questions.filter(
    (item) => item.slug !== question.slug,
  );

  return {
    ...categoryPage,
    ...resolveChartSectionApiData(question),
    route,
    question,
    relatedQuestions,
    hero: {
      ...categoryPage.hero,
      title: question.question,
      description: "",
    },
    seo: {
      title: question.question,
      description: buildQuestionMetaDescription(question.answer),
      keywords: question.seo_data?.meta_keyword || "",
    },
    breadcrumbs: [
      ...categoryPage.breadcrumbs,
      { label: question.question, href: route },
    ],
  };
}
