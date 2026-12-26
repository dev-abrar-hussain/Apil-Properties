"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import PropertyCard from "./PropertyCard";
import type { IProperty } from "@/types/property";
import { useCurrency } from "@/context/CurrencyContext";

type TabId = "sale" | "rent" | "luxury";

type HomePropertyTabsProps = {
  saleProperties: IProperty[];
  rentProperties: IProperty[];
  luxuryProperties: IProperty[];
};

const tabs: Array<{
  id: TabId;
  label: string;
  href: string;
}> = [
  {
    id: "sale",
    label: "For Sale",
    href: "/uae/sale",
  },
  {
    id: "rent",
    label: "Rent",
    href: "/properties?filter%5Bproperty_type_id%5D=3",
  },
  {
    id: "luxury",
    label: "Luxury",
    href: "/luxury-properties",
  },
];

export default function HomePropertyTabs({
  saleProperties,
  rentProperties,
  luxuryProperties,
}: HomePropertyTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>("sale");
  const { currency, unit, exchangeRates } = useCurrency();

  const activeTabData = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];
  const propertiesByTab = useMemo(
    () => ({
      sale: saleProperties,
      rent: rentProperties,
      luxury: luxuryProperties,
    }),
    [saleProperties, rentProperties, luxuryProperties],
  );
  const displayedProperties = useMemo(
    () => (propertiesByTab[activeTab] ?? []).slice(0, 3),
    [activeTab, propertiesByTab],
  );

  return (
    <div>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-[20px] font-bold leading-[28px] text-[#111827] md:text-[24px] md:leading-[32px]">
            Find Your Next Home in the UAE
          </h2>

          <div className="mt-5 inline-flex max-w-full flex-wrap gap-2 rounded-lg border border-[#E7E9EE] bg-[#F8FAFC] p-1.5 shadow-[0_8px_20px_rgba(17,53,100,0.05)]">
            {tabs.map((tab) => {
              const isActive = tab.id === activeTab;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[42px] rounded-md border px-5 text-[14px] font-bold leading-[18px] transition ${
                    isActive
                      ? "border-[#E3AF33] bg-[#D9A52D] text-white shadow-[0_8px_18px_rgba(217,165,45,0.26)]"
                      : "border-transparent bg-white text-[#15233B] shadow-sm hover:border-[#E3AF33] hover:text-[#E7632B]"
                  }`}
                  aria-pressed={isActive}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <Link
          href={activeTabData.href}
          className="inline-flex shrink-0 items-center gap-1 text-[13px] font-bold text-[#113564] transition hover:text-[#E7632B]"
        >
          View All Properties
          <ArrowRight className="h-4 w-4" strokeWidth={2.1} />
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {displayedProperties.length > 0 ? (
          displayedProperties.map((property) => (
            <PropertyCard
              key={`${activeTab}-${property.id}`}
              property={property}
              currency={currency}
              unit={unit.toLowerCase() === "sq ft" ? "ft" : "m"}
              exchangeRates={exchangeRates}
            />
          ))
        ) : (
          <div className="rounded-lg border border-[#E7E9EE] bg-white p-6 text-[14px] font-semibold text-[#6B7280] md:col-span-2 xl:col-span-3">
            No properties available for this category.
          </div>
        )}
      </div>
    </div>
  );
}
