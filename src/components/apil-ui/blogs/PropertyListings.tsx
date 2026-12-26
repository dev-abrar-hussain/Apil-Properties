"use client";
import { useRef, useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import PropertyCard from "@/en_components/PropertyCard";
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
    "Dubai";

  const sectionTitle = formatPropertiesSectionTitle(
    title || `Property for sale in ${detectedLocation}`,
    "en",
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
    <section className="py-4 ">
      <div className="">
        <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:mb-8 sm:flex-row sm:items-center">
          <h2 className="text-2xl font-bold sm:text-[40px] leading-[48px]">
            {sectionTitle}
          </h2>
          <div className="flex w-full items-center justify-between gap-4 sm:w-auto">
            <Link
              href={"/properties?filter%5Bproperty_type_id%5D=2"}
              className="rounded border border-primary  text-primary px-4 py-1.5 text-xs font-medium sm:px-6 sm:py-2 md:text-base sm:text-lg"
            >
              View All Properties
            </Link>

            <div className="flex gap-2">
              <button
                onClick={slideLeft}
                className="p-2 flex items-center justify-center rounded-full border border-[#DDDDDD] text-center w-[50px] h-[50px] bg-white shadow-md hover:bg-gray-50 transition-colors disabled:opacity-50"
                disabled={currentIndex === 0}
              >
                <ChevronLeft className="size-[28px]" />
              </button>
              <button
                onClick={slideRight}
                className="p-2 flex items-center justify-center text-center border border-[#DDDDDD] rounded-full w-[50px] h-[50px] bg-white shadow-md hover:bg-gray-50 transition-colors disabled:opacity-50"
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
