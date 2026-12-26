import type { CountryImageCard as CountryImageCardData } from "@/data/ar/countries";
import SectionHeader from "../shared/SectionHeader";
import CountryImageCard from "./CountryImageCard";

interface CountryCardGridProps {
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  items: CountryImageCardData[];
  columns?: "three" | "four";
}

export default function CountryCardGrid({
  title,
  description,
  actionLabel,
  actionHref,
  items,
  columns = "four",
}: CountryCardGridProps) {
  return (
    <section className="custom-container px-4 py-7 md:py-10">
      <SectionHeader
        title={title}
        description={description}
        actionLabel={actionLabel}
        actionHref={actionHref}
      />
      <div
        className={`grid gap-4 md:gap-5 sm:grid-cols-2 ${
          columns === "three" ? "lg:grid-cols-3" : "lg:grid-cols-4"
        }`}
      >
        {items.map((item) => (
          <CountryImageCard key={item.href} item={item} />
        ))}
      </div>
    </section>
  );
}
