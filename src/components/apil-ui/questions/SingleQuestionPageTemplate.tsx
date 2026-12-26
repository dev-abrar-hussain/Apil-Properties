import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import type { SingleQuestionPageData } from "@/utils/questionsPageFetch";
import { ChartsSection } from "@/components/charts";
import {
  getQuestionCategorySlug,
  getQuestionRoute,
} from "@/utils/questionsPageFetch";
import Breadcrumbs from "../seo/Breadcrumbs";
import FAQSection from "../seo/FAQSection";
import PageHeroSection from "../shared/PageHeroSection";
import PropertiesSection from "../shared/PropertiesSection";
import QuestionListSection from "./QuestionListSection";
import { ItemListSchema } from "../structured-data";
import {
  buildCanonicalUrl,
  formatItemListItems,
} from "@/utils/structured-data";
import { decodeHtmlEntities } from "@/utils/htmlEntities";

interface SingleQuestionPageTemplateProps {
  page: SingleQuestionPageData;
  baseUrl?: string;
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

export default function SingleQuestionPageTemplate({
  page,
  baseUrl,
}: SingleQuestionPageTemplateProps) {
  const answer = page.question.answer?.trim();
  const pageUrl = withTrailingSlash(buildCanonicalUrl(page.route));
  const relatedQuestionItems = formatItemListItems(
    page.relatedQuestions.slice(0, 4).map((question) => {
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
  const takeaways = (page.question.key_takeaways || []).filter(
    (takeaway): takeaway is string =>
      typeof takeaway === "string" && Boolean(takeaway.trim()),
  );
  const highlights = (page.question.highlights || []).filter(
    (highlight): highlight is { label: string; value: string } =>
      Boolean(highlight?.value?.trim()),
  );

  return (
    <main className="mx-auto max-w-[1920px] bg-[#FBFCFE]">
      <PageHeroSection
        title={page.question.question}
        description={page.hero.description}
        image={page.hero.image}
        imageAlt={page.hero.imageAlt}
      />

      <Breadcrumbs
        items={page.breadcrumbs}
        baseUrl={baseUrl}
        schemaId={`${page.countrySlug}-${page.citySlug || "country"}-${page.question.slug}-question-breadcrumb`}
        schemaUrl={pageUrl}
      />

      {answer ? (
        <FAQSection
          title="Answer"
          faqs={[
            {
              id: page.question.id,
              question: page.question.question,
              answer,
            },
          ]}
          schemaId={`${page.question.slug}-question-answer-schema`}
          schemaUrl={pageUrl}
        />
      ) : null}

      <ItemListSchema
        id={`${page.question.slug}-related-questions-schema`}
        schemaId={`${pageUrl}#related-questions`}
        name="Related Questions"
        description="Browse related real estate questions and answers from APIL Properties."
        items={relatedQuestionItems}
        itemType="question"
      />

      {highlights.length ? (
        <section className="custom-container px-4 py-7 md:py-10">
          <div className="grid gap-4 md:grid-cols-3">
            {highlights.map((highlight, index) => (
              <div
                key={`${highlight.label}-${index}`}
                className="rounded-[14px] border border-[#DFDFDF] bg-white p-5 shadow-[0px_8px_18px_#0000000F]"
              >
                <p className="text-[24px] font-bold text-secondary">
                  {decodeHtmlEntities(highlight.value)}
                </p>
                {highlight.label ? (
                  <p className="mt-1 text-sm font-semibold text-text/65">
                    {decodeHtmlEntities(highlight.label)}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {takeaways.length ? (
        <section className="custom-container px-4 py-7 md:py-10">
          <div className="rounded-[14px] border border-[#DFDFDF] bg-white p-5 shadow-[0px_8px_18px_#0000000F] md:p-7">
            <h2 className="text-[28px] font-bold text-secondary">
              Key Takeaways
            </h2>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {takeaways.map((takeaway, index) => (
                <div key={index} className="flex gap-3">
                  <CheckCircle2 className="mt-1 h-5 w-5 flex-shrink-0 text-primary" />
                  <p className="text-[15px] leading-[26px] text-text/75">
                    {decodeHtmlEntities(takeaway)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <div className="custom-container px-4">
        <ChartsSection
          id={`${page.countrySlug}-${page.citySlug || "country"}-${page.question.slug}-chart-section`}
          eyebrow="Answer Data"
          chartMasterData={page.chart_master_data}
          charts={page.chart_masters}
        />
      </div>

      <QuestionListSection
        title="Related Questions"
        questions={page.relatedQuestions.slice(0, 8)}
        countrySlug={page.countrySlug}
        citySlug={page.citySlug}
        emptyText=""
      />

      <PropertiesSection
        title={`Properties in ${decodeHtmlEntities(page.locationName)}`}
        actionLabel={`View all properties in ${decodeHtmlEntities(page.locationName)}`}
        actionHref={
          page.propertiesHref ||
          `/properties?filter%5Bcountry_slug%5D=${page.countrySlug}`
        }
        properties={page.propertiesPreview || []}
      />

      <section className="custom-container px-4 pb-10 md:pb-14">
        <div className="rounded-[14px] bg-secondary p-6 text-center text-white shadow-[0px_8px_18px_#0000001F] md:p-8">
          <h2 className="text-[24px] font-bold md:text-[30px]">
            Explore More Questions
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-[15px] leading-[25px] text-white/80">
            Continue browsing real estate answers for{" "}
            {decodeHtmlEntities(page.locationName)}.
          </p>
          <Link
            href={
              page.citySlug
                ? `/${page.countrySlug}/${page.citySlug}/questions`
                : `/${page.countrySlug}/questions`
            }
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-bold text-white transition hover:bg-primary/90"
          >
            View all questions in {decodeHtmlEntities(page.locationName)}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
