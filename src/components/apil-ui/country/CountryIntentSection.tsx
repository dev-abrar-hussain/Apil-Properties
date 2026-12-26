import Link from "next/link";
import type { CountryIntentCard } from "@/data/countries";
import { formatPropertyIntentCardTitle } from "@/utils/propertyIntentCardTitle";
import SectionHeader from "../shared/SectionHeader";

const toneClassNames: Record<CountryIntentCard["tone"], string> = {
  green: "border-primary/25 bg-primary/10",
  peach: "border-secondary/15 bg-sec_bg",
  blue: "border-secondary/20 bg-secondary/10",
  gold: "border-primary/35 bg-primary/15",
};

interface CountryIntentSectionProps {
  title: string;
  items: CountryIntentCard[];
  locationName: string;
}

export default function CountryIntentSection({
  title,
  items,
  locationName,
}: CountryIntentSectionProps) {
  if (!items.length) {
    return null;
  }

  return (
    <section className="custom-container px-4 py-7 md:py-10">
      <SectionHeader title={title} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => {
          const cardTitle = formatPropertyIntentCardTitle(
            item.title,
            item.href,
            locationName,
          );

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-[14px] border p-5 shadow-[0px_6px_10px_#0000000D] transition hover:-translate-y-0.5 hover:shadow-[0px_10px_24px_#0000001A] ${toneClassNames[item.tone]}`}
            >
              <h3
                title={cardTitle}
                className="line-clamp-2 min-h-[50px] break-words text-[18px] font-bold leading-[25px] text-black"
              >
                {cardTitle}
              </h3>
              <p className="mt-3 text-sm font-semibold text-text/75">
                {item.count}
              </p>
              <span className="mt-6 inline-flex text-sm font-bold text-secondary">
                {item.ctaLabel}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
