import Link from "next/link";
import type { CountryIntentCard } from "@/data/ar/countries";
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

function getIntentTitle(
  title: string | undefined,
  href: string,
  locationName: string,
) {
  if (!title) return "";
  const formattedTitle = formatPropertyIntentCardTitle(
    title,
    href,
    locationName,
    "ar",
  );
  if (formattedTitle !== title) return formattedTitle;

  const lower = title.trim().toLowerCase();

  if (
    lower.includes("properties for sale in uae") ||
    lower.includes("properties for sale")
  ) {
    return "عقارات للبيع في الإمارات";
  }
  if (
    lower.includes("off-plan properties") ||
    lower.includes("off plan properties") ||
    lower === "offplan"
  ) {
    return "عقارات على الخارطة";
  }
  if (lower.includes("resale properties") || lower === "resale") {
    return "عقارات إعادة البيع";
  }

  return title;
}

function getIntentDescription(count?: string, title?: string, href?: string) {
  const lowerCount = (count || "").trim().toLowerCase();
  const lowerTitle = (title || "").trim().toLowerCase();
  const lowerHref = (href || "").trim().toLowerCase();

  if (
    lowerCount.includes("browse ready and investment") ||
    lowerCount.includes("explore active listings") ||
    lowerTitle.includes("sale") ||
    lowerHref.includes("/sale")
  ) {
    return "تصفح العقارات الجاهزة والاستثمارية";
  }
  if (
    lowerCount.includes("discover new launch") ||
    lowerCount.includes("browse new projects") ||
    lowerTitle.includes("off-plan") ||
    lowerTitle.includes("offplan") ||
    lowerHref.includes("/offplan")
  ) {
    return "اكتشف فرص الإطلاق الجديدة";
  }
  if (
    lowerCount.includes("compare ready resale") ||
    lowerCount.includes("compare ready homes") ||
    lowerTitle.includes("resale") ||
    lowerHref.includes("/resale")
  ) {
    return "قارن عقارات إعادة البيع الجاهزة";
  }

  return count || "تصفح خيارات العقارات المتاحة";
}

function getIntentCtaLabel(ctaLabel?: string) {
  if (
    !ctaLabel ||
    ctaLabel.trim().toLowerCase() === "explore now" ||
    ctaLabel.trim().toLowerCase() === "explore" ||
    ctaLabel.trim().toLowerCase().startsWith("view")
  ) {
    return "استكشف الآن";
  }
  return ctaLabel;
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
          const cardTitle = getIntentTitle(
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
                {getIntentDescription(item.count, item.title, item.href)}
              </p>
              <span className="mt-6 inline-flex text-sm font-bold text-secondary">
                {getIntentCtaLabel(item.ctaLabel)}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
