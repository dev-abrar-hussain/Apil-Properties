import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ServiceCityCard } from "@/data/ar/services";
import SectionHeader from "../shared/SectionHeader";

interface ServiceCityGridProps {
  title: string;
  items: ServiceCityCard[];
}

export default function ServiceCityGrid({
  title,
  items,
}: ServiceCityGridProps) {
  return (
    <section className="custom-container px-4 py-7 md:py-10">
      <SectionHeader title={title} align="center" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group relative min-h-[210px] overflow-hidden rounded-[14px] bg-secondary shadow-[0px_8px_18px_#0000001A] transition hover:-translate-y-0.5 hover:shadow-[0px_14px_28px_#00000024]"
          >
            <Image
              src={item.image}
              alt={item.imageAlt}
              fill
              sizes="(max-width: 768px) 100vw, 25vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-secondary via-secondary/58 to-secondary/8" />

            <div className="relative z-10 flex min-h-[210px] flex-col justify-end p-5 text-white">
              <h2 className="text-[24px] font-bold leading-[30px]">
                {item.title}
              </h2>
              <p className="mt-1 text-sm font-semibold text-white/90">
                {item.servicesCount}
              </p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold">
                استكشف الخدمات
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
