"use client";

import { useState, useEffect, useRef } from "react";
import ButtonCta from "@/ar_components/inquiry/popups/ButtonCta";

interface SectionNavItem {
  id: string;
  label: string;
}

interface StickySectionNavProps {
  items: SectionNavItem[];
  ctaLabel: string;
  ctaSource: string;
  ctaFormTitle: string;
}

const DEFAULT_HEADER_HEIGHT = 82;

export default function StickySectionNav({
  items,
  ctaLabel,
  ctaSource,
  ctaFormTitle,
}: StickySectionNavProps) {
  const [activeSection, setActiveSection] = useState(items[0]?.id || "");
  const [showLeftIndicator, setShowLeftIndicator] = useState(false);
  const [showRightIndicator, setShowRightIndicator] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(DEFAULT_HEADER_HEIGHT);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const header = document.querySelector<HTMLElement>("[data-site-header]");
    if (!header) return;

    const updateHeaderHeight = () => {
      setHeaderHeight(Math.ceil(header.getBoundingClientRect().height));
    };

    updateHeaderHeight();
    const resizeObserver = new ResizeObserver(updateHeaderHeight);
    resizeObserver.observe(header);
    window.addEventListener("resize", updateHeaderHeight);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateHeaderHeight);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const sections = items.map((item) => document.getElementById(item.id));
      const scrollPosition =
        window.scrollY + headerHeight + (navRef.current?.offsetHeight || 0) + 16;

      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        if (section && section.offsetTop <= scrollPosition) {
          setActiveSection(items[i].id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [headerHeight, items]);

  useEffect(() => {
    const checkScroll = () => {
      const container = scrollContainerRef.current;
      if (container) {
        setShowLeftIndicator(container.scrollLeft > 0);
        setShowRightIndicator(
          container.scrollLeft < container.scrollWidth - container.clientWidth - 10
        );
      }
    };

    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener("scroll", checkScroll);
      checkScroll();
    }

    return () => {
      if (container) {
        container.removeEventListener("scroll", checkScroll);
      }
    };
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      const yOffset =
        -(headerHeight + (navRef.current?.offsetHeight || 0) + 16);
      const y = element.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  return (
    <nav
      ref={navRef}
      className="sticky z-40 border-b border-gray-200 bg-white shadow-sm"
      style={{ top: `${headerHeight}px` }}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex items-center gap-3 md:gap-5">
          <div className="relative min-w-0 flex-1">
            {/* Left scroll indicator */}
            {showLeftIndicator && (
              <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none md:hidden" />
            )}

            {/* Right scroll indicator */}
            {showRightIndicator && (
              <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none md:hidden flex items-center justify-end pr-1">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-400 animate-pulse">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </div>
            )}

            <div
              ref={scrollContainerRef}
              className="flex gap-2 overflow-x-auto py-3 scroll-smooth scrollbar-hide md:gap-4 md:py-4"
            >
              {items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className={`px-3 md:px-4 py-2 rounded-lg font-medium text-xs md:text-sm whitespace-nowrap transition-all ${
                    activeSection === item.id
                      ? "bg-primary text-white shadow-md scale-105"
                      : "text-gray-700 hover:bg-gray-100 hover:scale-105"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <ButtonCta
            btn_text={ctaLabel}
            btn_class="shrink-0 whitespace-nowrap rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-md transition hover:bg-secondary hover:shadow-lg md:px-6 md:text-sm"
            form_title={ctaFormTitle}
            source={ctaSource}
          />
        </div>
      </div>
    </nav>
  );
}
