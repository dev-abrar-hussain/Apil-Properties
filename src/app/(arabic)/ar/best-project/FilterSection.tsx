"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, ChevronUp, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import type { FilterData, SearchFilters } from "./BestProjectContent";

/* ── Investment strategies (static) ── */
const INVESTMENT_STRATEGIES = [
  { label: "متوازن", value: "best_overall", desc: "مزيج ثابت من العائد والنمو." },
  { label: "عائد مرتفع", value: "highest_yield", desc: "الأولوية للدخل الإيجاري والتدفق النقدي." },
  { label: "نمو رأس المال", value: "capital_growth", desc: "الأولوية للارتفاع طويل المدى." },
];

/* ── Props ── */
interface FilterSectionProps {
  filterData: FilterData | null;
  filters: SearchFilters;
  onFiltersChange: (partial: Partial<SearchFilters>) => void;
  onSearch: () => void;
  onReset: () => void;
}

/* ── generic dropdown ── */
function FilterDropdown({
  label,
  options,
  value,
  displayValue,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  displayValue?: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex h-[44px] w-full items-center justify-between rounded-[6px] border border-[#D4D4D4] bg-white px-[14px] text-left"
      >
        <span className="truncate text-[15px] font-medium leading-[17px] text-[#505A68]">
          {displayValue || value || label}
        </span>
        <ChevronDown size={18} className="shrink-0 text-[#505A68]" />
      </button>

      {open && (
        <div className="absolute left-0 top-[48px] z-50 max-h-[300px] w-full min-w-[200px] overflow-y-auto rounded-[8px] border border-[#E2E2E2] bg-white py-[6px] shadow-lg">
          <p className="px-[14px] py-[8px] text-[14px] font-semibold text-[#333]">{label}</p>
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                onChange(opt === value ? "" : opt);
                setOpen(false);
              }}
              className={`block w-full px-[14px] py-[8px] text-left text-[14px] transition hover:bg-[#F5F5F5] ${
                opt === value ? "font-semibold text-[#C2A349]" : "text-[#505A68]"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── bedrooms pill selector ── */
function BedroomSelector({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex h-[44px] w-full items-center justify-between rounded-[6px] border border-[#D4D4D4] bg-white px-[14px] text-left"
      >
        <span className="text-[15px] font-medium leading-[17px] text-[#505A68]">
          {value && value !== "Any" ? value : "غرف النوم"}
        </span>
        <ChevronDown size={18} className="text-[#505A68]" />
      </button>

      {open && (
        <div className="absolute left-0 top-[48px] z-50 w-full min-w-[280px] max-w-[360px] rounded-[8px] border border-[#E2E2E2] bg-white px-[14px] py-[12px] shadow-lg">
          <p className="mb-[10px] text-[14px] font-semibold text-[#333]">غرف النوم</p>
          <div className="flex flex-wrap gap-[6px]">
            {options.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => {
                  onChange(b === value ? "Any" : b);
                  setOpen(false);
                }}
                className={`flex h-[34px] min-w-[40px] items-center justify-center rounded-[6px] border px-[10px] text-[13px] font-medium transition ${
                  b === value
                    ? "border-[#C2A349] bg-[#C2A349]/10 text-[#C2A349]"
                    : "border-[#E2E2E2] bg-white text-[#505A68] hover:border-[#C2A349]"
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── investment strategy selector ── */
function InvestmentStrategySelector({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const selectedLabel = INVESTMENT_STRATEGIES.find((s) => s.value === value)?.label || "استراتيجية الاستثمار";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex h-[44px] w-full items-center justify-between rounded-[6px] border border-[#D4D4D4] bg-white px-[14px] text-left"
      >
        <span className="text-[15px] font-medium leading-[17px] text-[#505A68]">
          {selectedLabel}
        </span>
        <ChevronDown size={18} className="text-[#505A68]" />
      </button>

      {open && (
        <div className="absolute left-0 top-[48px] z-50 w-full min-w-[280px] max-w-[380px] rounded-[8px] border border-[#E2E2E2] bg-white px-[14px] py-[12px] shadow-lg">
          <p className="mb-[10px] text-[14px] font-semibold text-[#333]">
            اختر استراتيجية الاستثمار
          </p>
          <div className="grid grid-cols-2 gap-[8px]">
            {INVESTMENT_STRATEGIES.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => {
                  onChange(s.value);
                  setOpen(false);
                }}
                className={`rounded-[6px] border px-[12px] py-[10px] text-left transition ${
                  s.value === value
                    ? "border-[#C2A349] bg-[#C2A349]/10"
                    : "border-[#E2E2E2] bg-white hover:border-[#C2A349]"
                }`}
              >
                <p
                  className={`text-[13px] font-semibold ${
                    s.value === value ? "text-[#C2A349]" : "text-[#333]"
                  }`}
                >
                  {s.label}
                </p>
                <p className="mt-[2px] text-[11px] leading-[15px] text-[#999]">{s.desc}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── range dropdown (Budget / Size) ── */
function RangeDropdown({
  label,
  minVal,
  maxVal,
  onMinChange,
  onMaxChange,
  minPlaceholder,
  maxPlaceholder,
  displayValue,
}: {
  label: string;
  minVal: number;
  maxVal: number;
  onMinChange: (v: number) => void;
  onMaxChange: (v: number) => void;
  minPlaceholder: string;
  maxPlaceholder: string;
  displayValue: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex h-[44px] w-full items-center justify-between rounded-[6px] border border-[#D4D4D4] bg-white px-[14px] text-left"
      >
        <span className="truncate text-[15px] font-medium leading-[17px] text-[#505A68]">
          {displayValue || label}
        </span>
        <ChevronDown size={18} className="shrink-0 text-[#505A68]" />
      </button>

      {open && (
        <div className="absolute left-0 top-[48px] z-50 w-full min-w-[220px] rounded-[8px] border border-[#E2E2E2] bg-white px-[14px] py-[12px] shadow-lg">
          <p className="mb-[10px] text-[14px] font-semibold text-[#333]">{label}</p>
          <div className="flex items-center gap-[8px]">
            <input
              type="number"
              placeholder={minPlaceholder}
              value={minVal || ""}
              onChange={(e) => onMinChange(Number(e.target.value) || 0)}
              className="h-[38px] w-full rounded-[6px] border border-[#E2E2E2] px-[10px] text-[13px] text-[#505A68] outline-none focus:border-[#C2A349]"
            />
            <span className="text-[13px] text-[#999]">–</span>
            <input
              type="number"
              placeholder={maxPlaceholder}
              value={maxVal || ""}
              onChange={(e) => onMaxChange(Number(e.target.value) || 0)}
              className="h-[38px] w-full rounded-[6px] border border-[#E2E2E2] px-[10px] text-[13px] text-[#505A68] outline-none focus:border-[#C2A349]"
            />
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-[10px] h-[34px] w-full rounded-[6px] bg-[#C2A349] text-[13px] font-semibold text-white transition hover:brightness-95"
          >
            تطبيق
          </button>
        </div>
      )}
    </div>
  );
}

/* ── main export ── */
export default function FilterSection({
  filterData,
  filters,
  onFiltersChange,
  onSearch,
  onReset,
}: FilterSectionProps) {
  const [showMore, setShowMore] = useState(false);
  const [showCommunityDropdown, setShowCommunityDropdown] = useState(false);

  const communities = filterData?.communities ?? [];
  const propertyTypes = filterData?.property_types ?? [];
  const bedroomOptions = filterData?.bedrooms ?? [];

  // Filter communities by search text
  const filteredCommunities = filters.search
    ? communities.filter((c) =>
        c.toLowerCase().includes(filters.search.toLowerCase())
      )
    : communities;

  const handleShowResults = () => {
    onSearch();
  };

  return (
    <div className="absolute bottom-[-70px] left-1/2 z-[60] w-full -translate-x-1/2 px-3 sm:px-4">
      <div className="mx-auto w-full max-w-[1020px] rounded-[10px] border border-[#E2E2E2] bg-white px-3 py-3 shadow-[0_10px_35px_rgba(0,0,0,0.14)] sm:px-[14px] sm:py-[14px]">
        {/* ROW 1: Search + Budget + Size — always visible */}
        <div className="grid grid-cols-1 gap-[10px] sm:grid-cols-2 xl:grid-cols-[510px_220px_220px]">
          <div className="relative sm:col-span-2 xl:col-span-1">
            <label className="flex h-[44px] items-center gap-[10px] rounded-[6px] border border-[#D4D4D4] bg-white px-[12px]">
              <Search size={18} className="text-[#A9A9A9]" />
              <input
                type="text"
                placeholder="ابحث عن منطقة أو مبنى"
                value={filters.search}
                onChange={(e) => {
                  onFiltersChange({ search: e.target.value });
                  setShowCommunityDropdown(true);
                }}
                className="w-full bg-transparent text-[14px] font-medium leading-[17px] text-[#505A68] outline-none placeholder:text-[#B2B2B2] sm:text-[15px]"
              />
            </label>
            {/* Community search dropdown */}
            {filters.search && showCommunityDropdown && filteredCommunities.length > 0 && (
              <div className="absolute left-0 top-[48px] z-50 max-h-[250px] w-full overflow-y-auto rounded-[8px] border border-[#E2E2E2] bg-white py-[4px] shadow-lg">
                {filteredCommunities.slice(0, 20).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      onFiltersChange({ community: c, search: c });
                      setShowCommunityDropdown(false);
                    }}
                    className={`block w-full px-[14px] py-[8px] text-left text-[14px] transition hover:bg-[#F5F5F5] ${
                      c === filters.community
                        ? "font-semibold text-[#C2A349]"
                        : "text-[#505A68]"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}
          </div>

          <RangeDropdown
            label="اختر الميزانية"
            minVal={filters.budget_min}
            maxVal={filters.budget_max}
            onMinChange={(v) => onFiltersChange({ budget_min: v })}
            onMaxChange={(v) => onFiltersChange({ budget_max: v })}
            minPlaceholder="الحد الأدنى (AED)"
            maxPlaceholder="الحد الأعلى (AED)"
            displayValue={
              filters.budget_min > 0 || filters.budget_max < 100000000
                ? `${(filters.budget_min / 1000).toFixed(0)}K – ${(filters.budget_max / 1000000).toFixed(0)}M`
                : ""
            }
          />
          <RangeDropdown
            label="المساحة"
            minVal={filters.size_min}
            maxVal={filters.size_max}
            onMinChange={(v) => onFiltersChange({ size_min: v })}
            onMaxChange={(v) => onFiltersChange({ size_max: v })}
            minPlaceholder="الحد الأدنى (قدم مربع)"
            maxPlaceholder="الحد الأعلى (قدم مربع)"
            displayValue={
              filters.size_min > 0 || filters.size_max < 10000
                ? `${filters.size_min} – ${filters.size_max} sqft`
                : ""
            }
          />
        </div>

        {/* MOBILE: More Filters toggle — hidden on xl */}
        <button
          type="button"
          onClick={() => setShowMore((p) => !p)}
          className="mt-[10px] flex h-[40px] w-full items-center justify-center gap-[6px] rounded-[6px] border border-[#D4D4D4] bg-[#FAFAFA] text-[13px] font-medium text-[#505A68] transition hover:bg-[#F0F0F0] xl:hidden"
        >
          <SlidersHorizontal size={16} />
          {showMore ? "فلاتر أقل" : "فلاتر أكثر"}
          {showMore ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        {/* ROW 2: Property Type, Bedrooms, Strategy, Show Results, Reset */}
        {/* On mobile: hidden until showMore is true. On xl+: always visible */}
        <div
          className={`mt-[10px] grid-cols-1 gap-[10px] sm:grid-cols-2 xl:!grid xl:grid-cols-[250px_250px_220px_160px_44px] ${
            showMore ? "grid" : "hidden xl:grid"
          }`}
        >
          <FilterDropdown
            label="نوع العقار"
            options={["All Types", ...propertyTypes]}
            value={filters.property_type}
            displayValue={
              filters.property_type === "All Types" ? "نوع العقار" : filters.property_type
            }
            onChange={(v) => onFiltersChange({ property_type: v || "All Types" })}
          />

          <BedroomSelector
            options={bedroomOptions}
            value={filters.bedrooms}
            onChange={(v) => onFiltersChange({ bedrooms: v })}
          />

          <InvestmentStrategySelector
            value={filters.strategy}
            onChange={(v) => onFiltersChange({ strategy: v })}
          />

          <div className="flex gap-[10px] sm:col-span-2 xl:col-span-1 xl:contents">
            <button
              type="button"
              onClick={handleShowResults}
              className="h-[44px] flex-1 rounded-[6px] bg-[#C2A349] text-[14px] font-semibold leading-[20px] text-white transition hover:brightness-95 xl:flex-none"
            >
            اعثر على أفضل صفقة
            </button>

            <button
              type="button"
              aria-label="إعادة ضبط الفلاتر"
              onClick={() => {
                onReset();
              }}
              className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[6px] border border-[#D4D4D4] bg-white text-[#1A1A1A] transition hover:bg-[#F8F8F8]"
            >
              <RotateCcw size={20} />
            </button>
          </div>
        </div>

        {/* MOBILE: Show Results + Reset always visible when filters collapsed */}
        {!showMore && (
          <div className="mt-[10px] flex gap-[10px] xl:hidden">
            <button
              type="button"
              onClick={handleShowResults}
              className="h-[44px] flex-1 rounded-[6px] bg-[#C2A349] text-[14px] font-semibold leading-[20px] text-white transition hover:brightness-95"
            >
              اعثر على أفضل صفقة
            </button>

            <button
              type="button"
              aria-label="إعادة ضبط الفلاتر"
              onClick={() => {
                onReset();
              }}
              className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[6px] border border-[#D4D4D4] bg-white text-[#1A1A1A] transition hover:bg-[#F8F8F8]"
            >
              <RotateCcw size={20} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
