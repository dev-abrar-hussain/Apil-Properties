"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PropertyCard from "./PropertyCard";
import type { IProperty } from "@/types/property";
import { useCurrency } from "@/context/CurrencyContext";

type HomeCountryPropertySectionProps = {
  title: string;
  description?: string;
  properties: IProperty[];
  href: string;
  linkLabel: string;
};

export default function HomeCountryPropertySection({
  title,
  description,
  properties,
  href,
  linkLabel,
}: HomeCountryPropertySectionProps) {
  const { currency, unit, exchangeRates } = useCurrency();
  const displayedProperties = properties.slice(0, 3);

  if (!displayedProperties.length) return null;

  return (
    <section className="bg-[#F8FAFC] py-10 md:py-14">
      <div className="custom-container">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-[20px] font-bold leading-[28px] text-[#111827] md:text-[24px] md:leading-[32px]">
              {title}
            </h2>
            {description ? (
              <p className="mt-2 max-w-[680px] text-[15px] leading-[24px] text-[#5D6678]">
                {description}
              </p>
            ) : null}
          </div>

          <Link
            href={href}
            className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-[#113564] transition hover:text-[#E7632B]"
          >
            {linkLabel}
            <ArrowRight className="h-4 w-4" strokeWidth={2.1} />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {displayedProperties.map((property) => (
            <PropertyCard
              key={`greece-${property.id}`}
              property={property}
              currency={currency}
              unit={unit.toLowerCase() === "sq ft" ? "ft" : "m"}
              exchangeRates={exchangeRates}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
