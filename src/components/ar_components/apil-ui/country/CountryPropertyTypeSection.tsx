import Link from "next/link";
import { Building2, Castle, Home, Hotel, Landmark } from "lucide-react";
import type { ComponentType } from "react";
import type {
  CountryPropertyIcon,
  CountryPropertyType,
} from "@/data/ar/countries";
import SectionHeader from "../shared/SectionHeader";
import { decodeHtmlEntities } from "@/utils/htmlEntities";

const icons: Record<
  CountryPropertyIcon,
  ComponentType<{ className?: string }>
> = {
  apartments: Building2,
  villas: Home,
  townhouses: Hotel,
  penthouses: Landmark,
  mansions: Castle,
};

interface CountryPropertyTypeSectionProps {
  title: string;
  items: CountryPropertyType[];
}

export default function CountryPropertyTypeSection({
  title,
  items,
}: CountryPropertyTypeSectionProps) {
  if (!items.length) {
    return null;
  }

  return (
    <section className="custom-container px-4 py-7 md:py-10">
      <SectionHeader title={title} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon ? icons[item.icon] : Building2;
          const itemTitle = decodeHtmlEntities(item.title);
          const itemImageAlt = decodeHtmlEntities(item.imageAlt) || itemTitle;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="group flex min-h-[118px] flex-col items-center justify-center rounded-[14px] border border-[#DFDFDF] bg-white p-4 text-center shadow-[0px_6px_10px_#0000000D] transition hover:-translate-y-0.5 hover:border-primary hover:shadow-[0px_10px_24px_#0000001A]"
            >
              {item.image ? (
                <img
                  src={item.image}
                  alt={itemImageAlt}
                  className="h-10 w-10 object-contain"
                  loading="lazy"
                />
              ) : (
                <Icon className="h-9 w-9 text-secondary transition group-hover:text-primary" />
              )}
              <h3 className="mt-3 text-sm font-bold leading-[20px] text-black">
                {itemTitle}
              </h3>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
