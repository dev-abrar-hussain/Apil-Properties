import Link from "next/link";
import { ArrowRight, HelpCircle } from "lucide-react";
import type { IQuestionCategory } from "@/types/questions";
import SectionHeader from "../shared/SectionHeader";

interface QuestionCategoryGridProps {
  title: string;
  description?: string;
  categories: IQuestionCategory[];
  baseRoute: string;
}

export default function QuestionCategoryGrid({
  title,
  description,
  categories,
  baseRoute,
}: QuestionCategoryGridProps) {
  const visibleCategories = categories.filter(
    (category) => Number(category.questions_count) > 0,
  );

  if (!visibleCategories.length) return null;

  return (
    <section className="custom-container px-4 py-7 md:py-10">
      <SectionHeader title={title} description={description} />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visibleCategories.map((category) => (
          <Link
            key={category.slug}
            href={`${baseRoute}/${category.slug}`}
            className="group flex min-h-[104px] items-center gap-4 rounded-[12px] border border-[#E6EAF0] bg-white p-4 shadow-[0px_8px_20px_#0000000A] transition hover:-translate-y-0.5 hover:border-primary hover:shadow-[0px_12px_26px_#00000012]"
          >
            <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-[10px] bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
              <HelpCircle className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="line-clamp-2 text-[17px] font-bold leading-[23px] text-secondary">
                {category.question_category_name}
              </h2>
              <p className="mt-1 text-sm font-semibold text-text/65">
                {category.questions_count} Questions
              </p>
            </div>
            <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-[#E6EAF0] text-primary transition group-hover:border-primary group-hover:bg-primary group-hover:text-white">
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
