import Link from "next/link";
import {
  BadgeDollarSign,
  BriefcaseBusiness,
  FileCheck2,
  Home,
  HousePlus,
  ShieldCheck,
} from "lucide-react";
import type { ComponentType } from "react";
import type {
  ServiceCategoryCard,
  ServiceCategoryIcon,
} from "@/data/ar/services";
import SectionHeader from "../shared/SectionHeader";

const icons: Record<
  ServiceCategoryIcon,
  ComponentType<{ className?: string }>
> = {
  "property-management": Home,
  "mortgage-services": HousePlus,
  "golden-visa": ShieldCheck,
  conveyancing: FileCheck2,
  "investment-advisory": BadgeDollarSign,
  "holiday-homes": BriefcaseBusiness,
};

interface ServiceCategoryGridProps {
  title: string;
  items: ServiceCategoryCard[];
}

export default function ServiceCategoryGrid({
  title,
  items,
}: ServiceCategoryGridProps) {
  if (!items.length) return null;

  return (
    <section className="custom-container px-4 py-7 md:py-10">
      <SectionHeader title={title} align="center" />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => {
          const Icon = icons[item.icon];

          return (
            <Link
              key={item.href}
              href={item.href}
              className="group flex min-h-[118px] items-center gap-5 rounded-[14px] border border-[#DFDFDF] bg-white p-5 shadow-[0px_6px_12px_#0000000D] transition hover:-translate-y-0.5 hover:border-primary hover:shadow-[0px_12px_26px_#00000017]"
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[12px] bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
                <Icon className="h-8 w-8" />
              </span>
              <span>
                <h2 className="text-[17px] font-bold leading-[24px] text-secondary">
                  {item.title}
                </h2>
                <p className="mt-1 text-sm leading-[22px] text-text/80">
                  {item.description}
                </p>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
