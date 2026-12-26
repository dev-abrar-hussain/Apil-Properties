import type {
  QuestionsCategoryPageData,
  QuestionsLocationPageData,
} from "@/utils/questionsPageFetch";
import {
  getQuestionCategorySlug,
  getQuestionRoute,
} from "@/utils/questionsPageFetch";
import Breadcrumbs from "../seo/Breadcrumbs";
import CategoryServicesPropertiesTabs from "../shared/CategoryServicesPropertiesTabs";
import { ChartsSection } from "@/components/charts";
import PageHeroSection from "../shared/PageHeroSection";
import QuestionCategoryGrid from "./QuestionCategoryGrid";
import QuestionListSection from "./QuestionListSection";
import { CollectionPageSchema, ItemListSchema } from "../structured-data";
import {
  buildCanonicalUrl,
  formatItemListItems,
} from "@/utils/structured-data";
import {
  appendListingPaginationReference,
  type ListingPaginationSeoState,
} from "@/utils/listingPaginationSeo";
import { prefixArabicPath } from "@/utils/arabicRoutes";

interface QuestionsPageTemplateProps {
  page: QuestionsLocationPageData | QuestionsCategoryPageData;
  baseUrl?: string;
  paginationSeo?: ListingPaginationSeoState;
}

function isCategoryPage(
  page: QuestionsLocationPageData | QuestionsCategoryPageData,
): page is QuestionsCategoryPageData {
  return "category" in page;
}

function withTrailingSlash(url: string) {
  if (!url) return url;
  const [withoutHash, hash = ""] = url.split("#");
  const [withoutQuery, query = ""] = withoutHash.split("?");
  const cleanPath =
    withoutQuery !== "/" && withoutQuery !== "/ar" && withoutQuery.endsWith("/")
      ? withoutQuery.replace(/\/+$/, "")
      : withoutQuery;
  return `${cleanPath}${query ? `?${query}` : ""}${hash ? `#${hash}` : ""}`;
}

export default function QuestionsPageTemplate({
  page,
  baseUrl,
  paginationSeo,
}: QuestionsPageTemplateProps) {
  const categoryPage = isCategoryPage(page);
  const questionsPage = !categoryPage;
  const questionCategoryPage = categoryPage;
  const pageUrl = withTrailingSlash(
    buildCanonicalUrl(
      paginationSeo?.canonicalRoute || page.canonicalUrl || page.route,
    ),
  );
  const siteUrl = buildCanonicalUrl("/");
  const websiteId = `${siteUrl}#website`;
  const schemaPage = paginationSeo?.page || 1;
  const heroDescription = page.hero.description;
  const locationName = page.locationName;
  const collectionBaseName = categoryPage
    ? `الأسئلة الشائعة حول ${page.category.question_category_name}`
    : `الأسئلة الشائعة حول العقارات في ${locationName}`;
  const collectionName = appendListingPaginationReference(
    collectionBaseName,
    schemaPage,
    "ar",
  );
  const collectionDescription = categoryPage
    ? `اعثر على إجابات واضحة عن الأسئلة الشائعة حول ${page.category.question_category_name} في ${locationName}.`
    : `احصل على إجابات خبراء عن الأسئلة العقارية الشائعة في ${locationName} حول الشراء والبيع والاستثمار والتمويل وتملك العقارات.`;
  const schemaKey = [
    page.countrySlug,
    page.citySlug,
    categoryPage ? page.category.slug : undefined,
    "questions",
  ]
    .filter(Boolean)
    .join("-");
  const categoryItems = formatItemListItems(
    page.categories
      .filter((category) => Number(category.questions_count) > 0)
      .map((category) => ({
        name: category.question_category_name,
        url: `${page.route}/${category.slug}`,
        description:
          typeof category.questions_count === "number"
            ? `${category.questions_count} أسئلة`
            : undefined,
      })),
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
  }));
  const questionItems = formatItemListItems(
    page.questions.map((question) => {
      const categorySlug = getQuestionCategorySlug(question);
      const questionUrl =
        categorySlug && question.slug
          ? prefixArabicPath(
              getQuestionRoute({
                countrySlug: question.country?.slug || page.countrySlug,
                citySlug: page.citySlug,
                categorySlug,
                questionSlug: question.slug,
              }),
            )
          : "";

      return {
        name: question.question,
        url: questionUrl,
      };
    }),
  ).map((item) => ({
    ...item,
    url: withTrailingSlash(item.url),
  }));

  return (
    <main className="mx-auto max-w-[1920px] bg-[#FBFCFE]">
      {questionsPage ? (
        <>
          <CollectionPageSchema
            id={`${schemaKey}-collectionpage-schema`}
            schemaId={`${pageUrl}#collectionpage`}
            name={collectionName}
            description={collectionDescription}
            url={pageUrl}
            websiteId={websiteId}
            publisher={{ "@id": `${siteUrl}#organization` }}
            mainEntity={{ "@id": `${pageUrl}#questions` }}
          />
          <ItemListSchema
            id={`${schemaKey}-categories-schema`}
            schemaId={`${pageUrl}#questioncategories`}
            name={`فئات الأسئلة في ${locationName}`}
            description="ابدأ بموضوع، ثم تصفح إجابات عقارية متخصصة."
            items={categoryItems}
            itemType="intent"
            itemShape="flat"
            itemListOrder="https://schema.org/ItemListOrderAscending"
          />
          <ItemListSchema
            id={`${schemaKey}-questions-schema`}
            schemaId={`${pageUrl}#questions`}
            name={appendListingPaginationReference(
              `أحدث الأسئلة في ${locationName}`,
              schemaPage,
              "ar",
            )}
            description="تصفح أحدث الأسئلة والإجابات العقارية من APIL Properties."
            items={questionItems}
            itemType="question"
          />
        </>
      ) : null}
      {questionCategoryPage ? (
        <>
          <CollectionPageSchema
            id={`${schemaKey}-collectionpage-schema`}
            schemaId={`${pageUrl}#collectionpage`}
            name={collectionName}
            description={collectionDescription}
            url={pageUrl}
            websiteId={websiteId}
            publisher={{ "@id": `${siteUrl}#organization` }}
            mainEntity={{ "@id": `${pageUrl}#questions` }}
          />
          <ItemListSchema
            id={`${schemaKey}-questions-schema`}
            schemaId={`${pageUrl}#questions`}
            name={appendListingPaginationReference(
              `أسئلة ${page.category.question_category_name} في ${locationName}`,
              schemaPage,
              "ar",
            )}
            description={`تصفح إجابات ${page.category.question_category_name.toLowerCase()} في ${locationName}.`}
            items={questionItems}
            itemType="question"
          />
        </>
      ) : null}
      <PageHeroSection
        title={page.hero.title}
        description={heroDescription}
        image={page.hero.image}
        imageAlt={page.hero.imageAlt}
      />

      <Breadcrumbs
        items={page.breadcrumbs}
        baseUrl={baseUrl}
        schemaId={`${page.countrySlug}-${page.citySlug || "country"}-questions-breadcrumb`}
        schemaUrl={pageUrl}
      />

      {!categoryPage ? (
        <QuestionCategoryGrid
          title={`فئات الأسئلة في ${locationName}`}
          description="ابدأ بموضوع، ثم تصفح إجابات عقارية متخصصة."
          categories={page.categories}
          baseRoute={page.route}
        />
      ) : null}

      <QuestionListSection
        title={
          categoryPage
            ? `أسئلة ${page.category.question_category_name}`
            : `أحدث الأسئلة في ${locationName}`
        }
        description={
          categoryPage
            ? `تصفح إجابات ${page.category.question_category_name.toLowerCase()} في ${locationName}.`
            : "تصفح أحدث الأسئلة والإجابات العقارية من APIL Properties."
        }
        questions={page.questions}
        countrySlug={page.countrySlug}
        citySlug={page.citySlug}
        pagination={page.pagination}
        basePath={page.route}
        paginationNavigationMode="document"
      />

      <CategoryServicesPropertiesTabs
        locationName={page.locationName}
        servicesLocationName={page.breadcrumbs[1]?.label || page.locationName}
        propertiesLocationName={page.locationName}
        services={page.services || []}
        properties={page.propertiesPreview || []}
        servicesHref={page.servicesHref || `/${page.countrySlug}/services`}
        propertiesHref={
          page.propertiesHref ||
          `/properties?filter%5Bcountry_slug%5D=${page.countrySlug}`
        }
      />

      <div className="custom-container px-4">
        <ChartsSection
          locale="ar-AE-u-nu-arab"
          id={`${schemaKey}-questions-chart-section`}
          eyebrow="بيانات الأسئلة"
          chartMasterData={(page as any).chart_master_data}
          charts={(page as any).chart_masters}
        />
      </div>
    </main>
  );
}
