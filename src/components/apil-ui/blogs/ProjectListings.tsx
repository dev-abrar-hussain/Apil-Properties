"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { IBlogProject } from "@/types/blog";
import ProjectCard from "../../../app/(english)/projects/ProjectCard";

interface ProjectListingsProps {
  projects: IBlogProject[];
  locationName?: string;
  title?: string;
}

export function ProjectListings({
  projects,
  locationName,
  title,
}: ProjectListingsProps) {
  const [visibleCards, setVisibleCards] = useState(3);
  const [cardsPerViewport, setCardsPerViewport] = useState(3.25);
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const detectedLocation =
    locationName ||
    (projects as any[])?.find((p) => p.city?.name)?.city?.name ||
    (projects as any[])?.find((p) => p.country?.name)?.country?.name ||
    (projects as any[])?.find((p) => p.community_area?.name)?.community_area?.name ||
    "Dubai";

  const sectionTitle =
    title || `New Projects in ${detectedLocation}`;

  useEffect(() => {
    const mqDesktop = window.matchMedia("(min-width: 1024px)");
    const mqTablet = window.matchMedia("(min-width: 768px)");

    const updateVisibleCards = () => {
      if (mqDesktop.matches) {
        setVisibleCards(3);
        setCardsPerViewport(3.25);
      } else if (mqTablet.matches) {
        setVisibleCards(2);
        setCardsPerViewport(2);
      } else {
        setVisibleCards(1);
        setCardsPerViewport(1);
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
      Math.min(prevIndex + 1, projects.length - visibleCards),
    );
  };

  useEffect(() => {
    const maxIndex = Math.max(projects.length - visibleCards, 0);
    if (currentIndex > maxIndex) {
      setCurrentIndex(maxIndex);
    }
  }, [currentIndex, projects.length, visibleCards]);

  useEffect(() => {
    if (!scrollContainerRef.current) return;

    const cardWidth = scrollContainerRef.current.offsetWidth / cardsPerViewport;
    scrollContainerRef.current.scrollTo({
      left: currentIndex * cardWidth,
      behavior: "smooth",
    });
  }, [cardsPerViewport, currentIndex, projects.length]);

  if (!projects || projects.length === 0) {
    return null;
  }

  return (
    <section className="py-6 mt-3">
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:mb-8 sm:flex-row sm:items-center">
        <h2 className="text-2xl font-bold sm:text-[40px] leading-[48px]">
          {sectionTitle}
        </h2>
        <div className="flex w-full items-center justify-between gap-4 sm:w-auto">
          <Link
            href="/projects"
            className="rounded border border-primary text-primary px-4 py-1.5 text-xs font-medium sm:px-6 sm:py-2 md:text-base sm:text-lg"
          >
            View All Projects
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
              disabled={currentIndex >= projects.length - visibleCards}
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
        {projects.map((project, index) => (
            <div
              key={project.id || project.slug || index}
              style={{ minWidth: `calc(100% / ${cardsPerViewport})` }}
              className="snap-start px-3 transition-transform duration-300"
            >
            <ProjectCard project={project} />
          </div>
        ))}
      </div>
    </section>
  );
}
