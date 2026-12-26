import Link from "next/link";
import type { CityIntentImageCard } from "@/data/cities";
import SectionHeader from "../shared/SectionHeader";
import { decodeHtmlEntities } from "@/utils/htmlEntities";
import { formatPropertyIntentCardTitle } from "@/utils/propertyIntentCardTitle";

const toneClassNames = [
  "border-primary/25 bg-primary/10",
  "border-secondary/15 bg-sec_bg",
  "border-secondary/20 bg-secondary/10",
  "border-primary/35 bg-primary/15",
];

interface CityIntentSectionProps {
  title: string;
  items: CityIntentImageCard[];
  locationName: string;
}

function getIntentDescription(item: CityIntentImageCard) {
  const href = item.href.toLowerCase();
  const title = decodeHtmlEntities(item.title).toLowerCase();

  if (href.includes("/offplan") || title.includes("off-plan")) {
    return "Discover new launch opportunities";
  }

  if (href.includes("/resale") || title.includes("resale")) {
    return "Compare ready resale properties";
  }

  return "Browse available property options";
}

export default function CityIntentSection({
  title,
  items,
  locationName,
}: CityIntentSectionProps) {
  if (!items.length) {
    return null;
  }

  return (
    <section className="custom-container px-4 py-7 md:py-10">
      <SectionHeader title={title} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, index) => {
          const cardTitle = formatPropertyIntentCardTitle(
            decodeHtmlEntities(item.title),
            item.href,
            locationName,
          );

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-[14px] border p-5 shadow-[0px_6px_10px_#0000000D] transition hover:-translate-y-0.5 hover:shadow-[0px_10px_24px_#0000001A] ${
                toneClassNames[index % toneClassNames.length]
              }`}
            >
              <h3
                title={cardTitle}
                className="line-clamp-2 min-h-[50px] break-words text-[18px] font-bold leading-[25px] text-black"
              >
                {cardTitle}
              </h3>
              <p className="mt-3 text-sm font-semibold text-text/75">
                {getIntentDescription(item)}
              </p>
              <span className="mt-6 inline-flex text-sm font-bold text-secondary">
                {decodeHtmlEntities(item.ctaLabel)}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
