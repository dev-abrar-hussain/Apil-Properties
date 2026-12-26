"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

interface ProjectPriceRangeDropdownProps {
  minPrice: string;
  maxPrice: string;
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
  onApply: () => void;
  labels: {
    range: string;
    min: string;
    max: string;
    minAriaLabel: string;
    maxAriaLabel: string;
  };
  direction?: "ltr" | "rtl";
}

export default function ProjectPriceRangeDropdown({
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
  onApply,
  labels,
  direction = "ltr",
}: ProjectPriceRangeDropdownProps) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  return (
    <div ref={dropdownRef} className="relative z-30" dir={direction}>
      <button
        type="button"
        aria-label={labels.range}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={`flex h-11 w-full items-center justify-between gap-2 rounded-lg border border-white/30 bg-white/20 px-3 text-sm text-white backdrop-blur-sm transition focus:border-white/50 focus:outline-none ${
          direction === "rtl" ? "text-right" : "text-left"
        }`}
      >
        <span className={minPrice || maxPrice ? "truncate" : "truncate text-white/70"}>
          {minPrice || maxPrice
            ? `${minPrice || labels.min} - ${maxPrice || labels.max}`
            : labels.range}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 flex-shrink-0 text-white/70 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open ? (
        <div className="absolute end-0 top-[calc(100%+6px)] z-[90] w-[min(340px,calc(100vw-2rem))] rounded-lg border border-white/20 bg-[#1a2744] p-4 shadow-xl">
          <p className="mb-3 text-sm font-semibold text-white">{labels.range}</p>
          <div className="grid grid-cols-2 gap-3" dir="ltr">
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={minPrice}
              onChange={(event) => onMinPriceChange(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && onApply()}
              aria-label={labels.minAriaLabel}
              placeholder={labels.min}
              className={`h-10 w-full rounded-md border border-white/20 bg-white/10 px-3 text-sm text-white placeholder-white/50 outline-none focus:border-white/50 focus:bg-white/15 ${
                direction === "rtl" ? "text-right" : "text-left"
              }`}
            />
            <input
              type="number"
              min="0"
              inputMode="numeric"
              value={maxPrice}
              onChange={(event) => onMaxPriceChange(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && onApply()}
              aria-label={labels.maxAriaLabel}
              placeholder={labels.max}
              className={`h-10 w-full rounded-md border border-white/20 bg-white/10 px-3 text-sm text-white placeholder-white/50 outline-none focus:border-white/50 focus:bg-white/15 ${
                direction === "rtl" ? "text-right" : "text-left"
              }`}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
