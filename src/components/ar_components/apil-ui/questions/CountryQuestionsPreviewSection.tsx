import Link from "next/link";
import { ArrowRight, HelpCircle } from "lucide-react";
import type { IQuestion } from "@/types/questions";
import {
  getQuestionCategorySlug,
  getQuestionRoute,
} from "@/utils/questionsPageFetch";
import SectionHeader from "../shared/SectionHeader";

function toArabicHref(href: string) {
  if (!href || href === "#" || href.startsWith("/ar/")) return href;
  return href.startsWith("/") ? `/ar${href}` : `/ar/${href}`;
}

interface CountryQuestionsPreviewSectionProps {
  locationName: string;
  href: string;
  showAction?: boolean;
  countrySlug: string;
  citySlug?: string;
  questions?: IQuestion[];
}

export default function CountryQuestionsPreviewSection({
  locationName,
  href,
  showAction = true,
  countrySlug,
  citySlug,
  questions = [],
}: CountryQuestionsPreviewSectionProps) {
  if (!questions.length) return null;

  return (
    <section className="custom-container px-4 py-7 md:py-10">
      <SectionHeader
        title={`أسئلة عقارية في ${locationName}`}
        actionLabel={
          showAction ? `عرض كل الأسئلة في ${locationName}` : undefined
        }
        actionHref={showAction ? href : undefined}
      />

      <div className="rounded-[16px] border border-[#E6EAF0] bg-white p-4 shadow-[0px_8px_24px_#0000000D] md:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {questions.slice(0, 4).map((question) => {
            const resolvedCountrySlug = question.country?.slug || countrySlug;
            const resolvedCitySlug = question.city?.slug || citySlug;
            const categorySlug = getQuestionCategorySlug(question);
            const questionHref = toArabicHref(
              categorySlug
                ? getQuestionRoute({
                    countrySlug: resolvedCountrySlug,
                    citySlug: resolvedCitySlug,
                    categorySlug,
                    questionSlug: question.slug,
                  })
                : showAction
                  ? href
                  : "",
            );

            if (!questionHref) return null;

            return (
              <Link
                key={question.id}
                href={questionHref}
                className="group flex min-h-[168px] flex-col rounded-[12px] border border-[#E6EAF0] bg-[#FBFCFE] p-5 transition hover:-translate-y-0.5 hover:border-primary hover:bg-white hover:shadow-[0px_10px_24px_#00000012]"
              >
                <div className="mb-5 flex items-center justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-[10px] bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
                    <HelpCircle className="h-6 w-6" />
                  </span>
                  <ArrowRight className="h-4 w-4 text-text/40 transition group-hover:translate-x-1 group-hover:text-primary" />
                </div>

                <p className="mb-2 line-clamp-1 text-xs font-semibold uppercase tracking-[0.08em] text-primary">
                  سؤال
                </p>
                <h3 className="line-clamp-3 text-[17px] font-bold leading-[23px] text-secondary">
                  {question.question}
                </h3>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
