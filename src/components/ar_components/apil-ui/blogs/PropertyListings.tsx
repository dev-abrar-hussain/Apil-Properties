"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import PropertyCard from "@/ar_components/PropertyCard";
import Link from "next/link";
import type { IProperty } from "@/types/property";
import { formatPropertiesSectionTitle } from "@/utils/propertiesSectionTitle";

interface PropertyListingsProps {
  properties: IProperty[];
  locationName?: string;
  title?: string;
}

export function PropertyListings({
  properties,
  locationName,
  title,
}: PropertyListingsProps) {
  const [visibleCards, setVisibleCards] = useState(3);
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const detectedLocation =
    locationName ||
    properties
      ?.map((p: any) =>
        typeof p.city === "string"
          ? p.city
          : p.city?.name ||
            (typeof p.country === "string" ? p.country : p.country?.name) ||
            (typeof p.community_area === "string"
              ? p.community_area
              : p.community_area?.name),
      )
      .find(Boolean) ||
    "دبي";

  const sectionTitle = formatPropertiesSectionTitle(
    title || `عقارات للبيع في ${detectedLocation}`,
    "ar",
  );

  useEffect(() => {
    const mqDesktop = window.matchMedia("(min-width: 1024px)");
    const mqTablet = window.matchMedia("(min-width: 768px)");

    const updateVisibleCards = () => {
      if (mqDesktop.matches) {
        setVisibleCards(2);
      } else if (mqTablet.matches) {
        setVisibleCards(2);
      } else {
        setVisibleCards(1);
      }
    };

    updateVisibleCards();
    mqDesktop.addEventListener("change", updateVisibleCards);
    mqTablet.addEventListener("change", updateVisibleCards);
    return () => {
      mqDesktop.removeEventListener("change", updateVisibleCards);
      mqTablet.removeEventListener("change", updateVisibleCards);
    };
  }, []);

  const slideLeft = () => {
    setCurrentIndex((prevIndex) => Math.max(prevIndex - 1, 0));
  };

  const slideRight = () => {
    setCurrentIndex((prevIndex) =>
      Math.min(prevIndex + 1, properties.length - visibleCards),
    );
  };

  useEffect(() => {
    if (scrollContainerRef.current) {
      const cardWidth = scrollContainerRef.current.offsetWidth / visibleCards;
      scrollContainerRef.current.scrollTo({
        left: currentIndex * cardWidth,
        behavior: "smooth",
      });
    }
  }, [currentIndex, visibleCards, properties.length]);

  if (!properties || properties.length === 0) {
    return null;
  }

  return (
    <section className="py-4">
      <div>
        <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:mb-8 sm:flex-row sm:items-center">
          <h2 className="text-2xl font-bold leading-[48px] sm:text-[40px]">
            {sectionTitle}
          </h2>
          <div className="flex w-full items-center justify-between gap-4 sm:w-auto">
            <Link
              href="/ar/properties?filter%5Bproperty_type_id%5D=2"
              className="rounded border border-primary px-4 py-1.5 text-xs font-medium text-primary sm:px-6 sm:py-2 sm:text-lg md:text-base"
            >
              عرض كل العقارات
            </Link>

            <div className="flex gap-2">
              <button
                onClick={slideLeft}
                className="flex h-[50px] w-[50px] items-center justify-center rounded-full border border-[#DDDDDD] bg-white p-2 text-center shadow-md transition-colors hover:bg-gray-50 disabled:opacity-50"
                disabled={currentIndex === 0}
              >
                <ChevronLeft className="size-[28px]" />
              </button>
              <button
                onClick={slideRight}
                className="flex h-[50px] w-[50px] items-center justify-center rounded-full border border-[#DDDDDD] bg-white p-2 text-center shadow-md transition-colors hover:bg-gray-50 disabled:opacity-50"
                disabled={currentIndex >= properties.length - visibleCards}
              >
                <ChevronRight className="size-[28px]" />
              </button>
            </div>
          </div>
        </div>
        <div
          ref={scrollContainerRef}
          className="no-scrollbar -mx-4 flex snap-x snap-mandatory overflow-x-auto scroll-smooth px-4"
        >
          {properties.map((property, index) => (
            <div
              key={property.id || index}
              style={{ minWidth: `calc(100% / ${visibleCards})` }}
              className="snap-start px-3 transition-transform duration-300"
            >
              <PropertyCard property={property} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
