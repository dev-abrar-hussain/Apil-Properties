import type {
  QuestionsCategoryPageData,
  QuestionsLocationPageData,
} from "@/utils/questionsPageFetch";
import { ChartsSection } from "@/components/charts";
import {
  getQuestionCategorySlug,
  getQuestionRoute,
} from "@/utils/questionsPageFetch";
import Breadcrumbs from "../seo/Breadcrumbs";
import CategoryServicesPropertiesTabs from "../shared/CategoryServicesPropertiesTabs";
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
  const collectionName = appendListingPaginationReference(
    page.hero.title || page.seo.title,
    schemaPage,
    "en",
  );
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
            ? `${category.questions_count} Questions`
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
          ? getQuestionRoute({
              countrySlug: question.country?.slug || page.countrySlug,
              citySlug: page.citySlug,
              categorySlug,
              questionSlug: question.slug,
            })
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
            description={heroDescription || page.seo.description}
            url={pageUrl}
            websiteId={websiteId}
            publisher={{ "@id": `${siteUrl}#organization` }}
            mainEntity={{ "@id": `${pageUrl}#questions` }}
          />
          <ItemListSchema
            id={`${schemaKey}-categories-schema`}
            schemaId={`${pageUrl}#questioncategories`}
            name={`Question Categories in ${page.locationName}`}
            description="Start with a topic, then browse focused real estate answers."
            items={categoryItems}
            itemType="intent"
            itemShape="flat"
            itemListOrder="https://schema.org/ItemListOrderAscending"
          />
          <ItemListSchema
            id={`${schemaKey}-questions-schema`}
            schemaId={`${pageUrl}#questions`}
            name={appendListingPaginationReference(
              `Latest Questions in ${page.locationName}`,
              schemaPage,
              "en",
            )}
            description="Browse the latest real estate questions and answers from APIL Properties."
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
            description={heroDescription || page.seo.description}
            url={pageUrl}
            websiteId={websiteId}
            publisher={{ "@id": `${siteUrl}#organization` }}
            mainEntity={{ "@id": `${pageUrl}#questions` }}
          />
          <ItemListSchema
            id={`${schemaKey}-questions-schema`}
            schemaId={`${pageUrl}#questions`}
            name={appendListingPaginationReference(
              `${page.category.question_category_name} Questions in ${page.locationName}`,
              schemaPage,
              "en",
            )}
            description={`Browse answers for ${page.category.question_category_name.toLowerCase()} in ${page.locationName}.`}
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
          title={`Question Categories in ${page.locationName}`}
          description="Start with a topic, then browse focused real estate answers."
          categories={page.categories}
          baseRoute={page.route}
        />
      ) : null}

      <QuestionListSection
        title={
          categoryPage
            ? `${page.category.question_category_name} Questions`
            : `Latest Questions in ${page.locationName}`
        }
        description={
          categoryPage
            ? `Browse answers for ${page.category.question_category_name.toLowerCase()} in ${page.locationName}.`
            : "Browse the latest real estate questions and answers from APIL Properties."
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
          id={`${schemaKey}-chart-section`}
          eyebrow={categoryPage ? "Question Category Data" : "Question Data"}
          chartMasterData={page.chart_master_data}
          charts={page.chart_masters}
        />
      </div>
    </main>
  );
}
