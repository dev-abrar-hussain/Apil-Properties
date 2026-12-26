"use client";

import Link from "next/link";
import { ArrowRight, HelpCircle } from "lucide-react";
import { useEffect, useState } from "react";
import type { IQuestion } from "@/types/questions";
import {
  getQuestionCategorySlug,
  getQuestionRoute,
  type QuestionPagination,
} from "@/utils/questionsPageFetch";
import SectionHeader from "../shared/SectionHeader";
import { decodeHtmlEntities } from "@/utils/htmlEntities";
import { toArabicDigits } from "@/utils/arabicFormat";

interface QuestionListSectionProps {
  title: string;
  description?: string;
  questions: IQuestion[];
  countrySlug: string;
  citySlug?: string;
  pagination?: QuestionPagination;
  basePath?: string;
  emptyText?: string;
  paginationNavigationMode?: "client" | "document";
}

export default function QuestionListSection({
  title,
  description,
  questions,
  countrySlug,
  citySlug,
  pagination,
  basePath,
  emptyText = "",
  paginationNavigationMode = "client",
}: QuestionListSectionProps) {
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    setHasHydrated(true);
  }, []);

  const showPagination = Boolean(
    basePath && pagination && pagination.lastPage > 1,
  );
  const currentPage = pagination?.currentPage || 1;
  const lastPage = pagination?.lastPage || 1;
  const pageNumbers = Array.from({ length: lastPage }, (_, index) => index + 1)
    .filter((page) => {
      if (page === 1 || page === lastPage) return true;
      return Math.abs(page - currentPage) <= 1;
    })
    .slice(0, 7);
  const getPageHref = (page: number) =>
    page <= 1 ? basePath || "" : `${basePath}?page=${page}`;
  const PaginationLink =
    paginationNavigationMode === "document" ? "a" : Link;

  return (
    <section className="custom-container px-4 py-7 md:py-10">
      <SectionHeader title={title} description={description} />

      <div className="overflow-hidden rounded-[14px] border border-[#DFDFDF] bg-white shadow-[0px_8px_18px_#0000000F]">
        {questions.length ? (
          questions.map((question) => {
            const categorySlug = getQuestionCategorySlug(question);
            const resolvedCountrySlug = question.country?.slug || countrySlug;
            const href = categorySlug
              ? getQuestionRoute({
                  countrySlug: resolvedCountrySlug,
                  citySlug,
                  categorySlug,
                  questionSlug: question.slug,
                })
              : "";
            const localizedHref = href
              ? href.startsWith("/ar/")
                ? href
                : `/ar${href.startsWith("/") ? href : `/${href}`}`
              : "";

            return (
              <Link
                key={question.id}
                href={localizedHref}
                className="group flex items-center gap-4 border-b border-[#DFDFDF] px-4 py-4 transition hover:bg-[#F8F8F8] last:border-b-0 md:px-6"
              >
                <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
                  <HelpCircle className="h-5 w-5" />
                </span>
                <span className="flex-1 text-[15px] font-semibold leading-[24px] text-secondary">
                  {decodeHtmlEntities(question.question)}
                </span>
                <ArrowRight className="h-4 w-4 flex-shrink-0 text-primary transition group-hover:translate-x-1" />
              </Link>
            );
          })
        ) : (
          <div className="p-8 text-center text-[15px] font-semibold text-text/65">
            {decodeHtmlEntities(emptyText)}
          </div>
        )}
      </div>

      {showPagination ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <PaginationLink
            href={getPageHref(Math.max(currentPage - 1, 1))}
            aria-disabled={currentPage <= 1}
            className={`rounded-lg border px-4 py-2 text-sm font-bold transition ${
              currentPage <= 1
                ? "pointer-events-none border-[#DFDFDF] text-text/35"
                : "border-[#DFDFDF] bg-white text-secondary hover:border-primary hover:text-primary"
            }`}
          >
            السابق
          </PaginationLink>
          {pageNumbers.map((page) => {
            const displayPage = hasHydrated
              ? toArabicDigits(page)
              : String(page);

            return (
              <PaginationLink
                key={page}
                href={getPageHref(page)}
                suppressHydrationWarning
                aria-label={`صفحة ${displayPage}`}
                className={`flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-bold transition ${
                  page === currentPage
                    ? "border-primary bg-primary text-white"
                    : "border-[#DFDFDF] bg-white text-secondary hover:border-primary hover:text-primary"
                }`}
              >
                {displayPage}
              </PaginationLink>
            );
          })}
          <PaginationLink
            href={getPageHref(Math.min(currentPage + 1, lastPage))}
            aria-disabled={currentPage >= lastPage}
            className={`rounded-lg border px-4 py-2 text-sm font-bold transition ${
              currentPage >= lastPage
                ? "pointer-events-none border-[#DFDFDF] text-text/35"
                : "border-[#DFDFDF] bg-white text-secondary hover:border-primary hover:text-primary"
            }`}
          >
            التالي
          </PaginationLink>
        </div>
      ) : null}
    </section>
  );
}
