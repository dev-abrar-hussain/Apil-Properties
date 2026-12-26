"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import {
  PROPERTY_SORT_OPTIONS,
  type PropertySortValue,
} from "@/utils/propertySort";

interface PropertySortDropdownProps {
  value: PropertySortValue;
  onChange: (value: PropertySortValue) => void;
  locale?: "en" | "ar";
  disabled?: boolean;
}

/**
 * Presentational (controlled) sort dropdown for property listings.
 * The parent decides how sorting is applied (server navigation or in-place).
 */
export default function PropertySortDropdown({
  value,
  onChange,
  locale = "en",
  disabled = false,
}: PropertySortDropdownProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const options = PROPERTY_SORT_OPTIONS[locale];
  const selectedLabel =
    options.find((option) => option.value === value)?.label ?? options[0].label;

  useEffect(() => {
    if (!isOpen) return undefined;

    function handleClickOutside(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  function handleSelect(nextValue: PropertySortValue) {
    setIsOpen(false);
    if (nextValue !== value) onChange(nextValue);
  }

  return (
    <div ref={wrapperRef} className="relative z-40 w-full sm:w-[240px]">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={locale === "ar" ? "ترتيب العقارات" : "Sort properties"}
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-10 w-full items-center justify-between gap-3 rounded-lg border border-[#DFDFDF] bg-white px-4 text-sm font-semibold text-secondary shadow-sm transition hover:border-primary hover:text-primary disabled:cursor-wait disabled:opacity-70"
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 flex-shrink-0 transition ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen ? (
        <ul
          role="listbox"
          className="absolute end-0 top-[calc(100%+6px)] w-full overflow-hidden rounded-lg border border-[#DFDFDF] bg-white py-1 shadow-lg"
        >
          {options.map((option) => (
            <li
              key={option.value}
              role="option"
              aria-selected={option.value === value}
            >
              <button
                type="button"
                onClick={() => handleSelect(option.value)}
                className={`block w-full px-4 py-2.5 text-start text-sm font-semibold transition hover:bg-[#F6F7FA] ${
                  option.value === value ? "text-primary" : "text-secondary"
                }`}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
