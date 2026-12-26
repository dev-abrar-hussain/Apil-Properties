"use client";

import { useState, useEffect, useCallback } from "react";
import FilterSection from "./FilterSection";
import BestProjectCard from "./BestProjectCard";

const INVESTMENT_API_BASE = process.env.NEXT_PUBLIC_INVESTMENT_API_URL;

/* ── Types ── */
export interface FilterData {
  communities: string[];
  property_types: string[];
  bedrooms: string[];
}

export interface SearchFilters {
  strategy: string;
  property_type: string;
  bedrooms: string;
  community: string;
  search: string;
  budget_min: number;
  budget_max: number;
  size_min: number;
  size_max: number;
  limit: number;
  unit: string;
}

export interface PriceTrendPoint {
  date: string;
  price: number;
  tx_count: number;
}

export interface PropertyData {
  id: string;
  slug: string;
  title: string;
  community: string;
  property_type: string;
  listing_type: string;
  bedrooms: string;
  listing_price: number;
  size_sqft: number;
  size_sqm: number;
  price_per_sqft: number;
  description: string;
  amenities: string[];
  images: string[];
}

export interface SoldPriceByYear {
  year: number;
  avg_sold_price: number;
  total_units_sold: number;
}

export interface AnalysisData {
  match_score: number;
  gross_yield: number;
  capital_appreciation: number;
  appreciation_source?: string;
  deal_score: number;
  why_this_project: string;
  volatility: number;
  absorption: number;
  price_trend: PriceTrendPoint[];
  investment_score: number;
  investment_rating: string;
  undervalued_pct: number;
  price_vs_market_pct?: number;
  price_vs_market_label?: string;
  liquidity_label: string;
  market_status: string;
  risk_label: string;
  entry_timing: string;
  confidence_level: string;
  transaction_count: number;
  typical_price_range: string;
  typical_size_range: string;
  display_unit: string;
  display_size: string;
  display_price_rate: string;
  market_average_sqft: number;
  avg_sold_price?: number;
  median_sold_price?: number;
  min_sold_price?: number;
  max_sold_price?: number;
  total_units_sold?: number;
  sold_price_by_year?: SoldPriceByYear[];
}

export interface ProjectResult {
  property: PropertyData;
  analysis: AnalysisData;
}

const LOADING_MESSAGES = [
  "Analyzing 120+ properties...",
  "Matching based on your goals...",
  "Finding best ROI opportunities...",
];

/* ── Default search filters ── */
const DEFAULT_FILTERS: SearchFilters = {
  strategy: "best_overall",
  property_type: "All Types",
  bedrooms: "Any",
  community: "All",
  search: "",
  budget_min: 0,
  budget_max: 100000000,
  size_min: 0,
  size_max: 10000,
  limit: 50,
  unit: "sqft",
};

/* ── API helpers ── */
async function fetchFilters(): Promise<FilterData> {
  const res = await fetch(`${INVESTMENT_API_BASE}/filters`);
  if (!res.ok) throw new Error("Failed to fetch filters");
  return res.json();
}

async function fetchProjects(filters: SearchFilters): Promise<ProjectResult[]> {
  const params = new URLSearchParams({
    strategy: filters.strategy,
    property_type: filters.property_type,
    bedrooms: filters.bedrooms,
    community: filters.community,
    search: filters.search,
    budget_min: String(filters.budget_min),
    budget_max: String(filters.budget_max),
    size_min: String(filters.size_min),
    size_max: String(filters.size_max),
    limit: String(filters.limit),
    unit: filters.unit,
  });
  const res = await fetch(`${INVESTMENT_API_BASE}/search?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch projects");
  return res.json();
}

/* ── Main component ── */
export default function BestProjectContent() {
  const [filterData, setFilterData] = useState<FilterData | null>(null);
  const [projects, setProjects] = useState<ProjectResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [activeLoadingMessage, setActiveLoadingMessage] = useState(0);
  const isResultsLoading = initialLoading || loading;

  // Fetch filter options on mount
  useEffect(() => {
    fetchFilters()
      .then(setFilterData)
      .catch((err) => console.error("Filter fetch error:", err));
  }, []);

  // Fetch projects on mount and when search is triggered
  const doSearch = useCallback(async (searchFilters: SearchFilters) => {
    setLoading(true);
    try {
      const data = await fetchProjects(searchFilters);
      setProjects(data);
    } catch (err) {
      console.error("Search error:", err);
      setProjects([]);
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    doSearch(DEFAULT_FILTERS);
  }, [doSearch]);

  useEffect(() => {
    if (!isResultsLoading) {
      setActiveLoadingMessage(0);
      return;
    }

    const interval = window.setInterval(() => {
      setActiveLoadingMessage((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1400);

    return () => window.clearInterval(interval);
  }, [isResultsLoading]);

  const handleSearch = () => {
    doSearch(filters);
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    doSearch(DEFAULT_FILTERS);
  };

  return (
    <div className="pb-20">
      {/* HERO */}
      <section className="relative h-[220px] overflow-visible bg-[#0A47B7] sm:h-[260px] lg:h-[300px]">
        {/* background image */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1800&q=80')",
          }}
        />
        {/* subtle dark overlay like screenshot */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/10 to-black/0" />

        <div className="relative custom-container flex h-full flex-col items-center justify-center pt-[10px]">
          {/* Title */}
          <h1 className="text-center text-[26px] font-semibold leading-[34px] text-white sm:text-[36px] sm:leading-[46px] lg:text-[50px] lg:leading-[64px]">
            We Found Your Best Property Investment
          </h1>

          {/* Subtitle */}
          <p className="mt-[6px] max-w-[850px] text-center text-[14px] font-normal leading-[22px] text-white/95 sm:text-[16px] sm:leading-[26px] lg:text-[20px] lg:leading-[30px]">
            Follow the steps below to get the best-matched investment projects
            based on your goals.
          </p>

          {/* FILTER BOX */}
          <FilterSection
            filterData={filterData}
            filters={filters}
            onFiltersChange={(partial) =>
              setFilters((prev) => ({ ...prev, ...partial }))
            }
            onSearch={handleSearch}
            onReset={handleReset}
          />
        </div>
      </section>

      {/* CONTENT */}
      <section className={`custom-container ${isResultsLoading ? "mt-[96px] sm:mt-[106px] lg:mt-[82px]" : "mt-[180px] sm:mt-[200px] lg:mt-[130px]"}`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-[24px] font-semibold leading-[32px] text-black sm:text-[32px] sm:leading-[40px] lg:text-[40px] lg:leading-[48px]">
           Your Top Investment Matches
          </h2>

          {/* Unit Switcher */}
          <div className="flex items-center gap-[6px]">
            <span className={`text-[13px] font-medium sm:text-[14px] ${filters.unit === "sqft" ? "text-[#1B4E83]" : "text-[#999]"}`}>
              sqft
            </span>
            <button
              type="button"
              onClick={() => {
                const newUnit = filters.unit === "sqft" ? "sqm" : "sqft";
                setFilters((prev) => ({ ...prev, unit: newUnit }));
                doSearch({ ...filters, unit: newUnit });
              }}
              className="relative h-[26px] w-[48px] rounded-full transition-colors duration-200"
              style={{ backgroundColor: filters.unit === "sqm" ? "#1B4E83" : "#C2A349" }}
              aria-label="Toggle unit"
            >
              <span
                className="absolute top-[3px] h-[20px] w-[20px] rounded-full bg-white shadow-sm transition-transform duration-200"
                style={{
                  left: filters.unit === "sqft" ? "3px" : "25px",
                }}
              />
            </button>
            <span className={`text-[13px] font-medium sm:text-[14px] ${filters.unit === "sqm" ? "text-[#1B4E83]" : "text-[#999]"}`}>
              sqm
            </span>
          </div>
        </div>

        {isResultsLoading ? (
          <div className="mt-2 flex items-center justify-center sm:justify-start">
            <div
              key={LOADING_MESSAGES[activeLoadingMessage]}
              className="animate-[fadeLoadingMessage_0.35s_ease] text-center text-[16px] font-medium leading-[24px] text-[#1B4E83] sm:text-left sm:text-[18px] sm:leading-[28px]"
            >
              {LOADING_MESSAGES[activeLoadingMessage]}
            </div>
          </div>
        ) : (
          <p className="mt-[4px] text-[14px] leading-[22px] text-[#252525] sm:mt-[6px] sm:text-[16px] sm:leading-[26px] lg:text-[20px] lg:leading-[30px]">
            Ranked based on your budget, ROI goals, and market data.
          </p>
        )}

        {isResultsLoading ? null : projects.length === 0 && !loading ? (
          <p className="mt-10 text-center text-[16px] text-[#999]">
            No projects found. Try adjusting your filters.
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-8 xl:grid-cols-2">
            {projects.map((item, index) => (
              <BestProjectCard
                key={item.property.id}
                property={item.property}
                analysis={item.analysis}
                unit={filters.unit}
                isFeatured={index === 0}
              />
            ))}
          </div>
        )}
      </section>
      <style jsx global>{`
        @keyframes fadeLoadingMessage {
          0% {
            opacity: 0;
            transform: translateY(10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
