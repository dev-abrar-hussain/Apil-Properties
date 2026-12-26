"use client";

import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import Image from "next/image";
import { FetchAr } from "@/utils/fetchAr";
import ProjectCard from "./ProjectCard";
import type { IPaginationMeta } from "@/types/common";
import { ChevronLeft, ChevronRight, ChevronDown, X } from "lucide-react";
import { usePathname } from "next/navigation";
import Breadcrumbs, {
  type BreadcrumbItem,
} from "@/ar_components/apil-ui/seo/Breadcrumbs";
import { toArabicDigits } from "@/utils/arabicFormat";
import ProjectPriceRangeDropdown from "@/components/apil-ui/shared/ProjectPriceRangeDropdown";
import {
  buildPropertyPriceRange,
  parsePropertyPriceRange,
} from "@/utils/apilPropertySearch";

const STARTING_PRICE_FILTER = "filter[starting_price]";

/* ── Searchable Dropdown ─────────────────────────────────── */
interface SearchableDropdownProps {
  items: { id: number; name: string }[];
  value: string;
  onChange: (name: string) => void;
  onClearSelection?: () => void;
  placeholder: string;
}

function getItemName(name: any): string {
  if (!name) return "";
  if (typeof name === "string") return name;
  if (typeof name === "object") return name.ar || name.en || "";
  return String(name);
}

function SearchableDropdown({
  items,
  value,
  onChange,
  onClearSelection,
  placeholder,
}: SearchableDropdownProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const displayValue = useMemo(() => getItemName(value), [value]);

  const filtered = useMemo(() => {
    if (!search.trim()) return items;
    const q = search.toLowerCase();
    return items.filter((i) => getItemName(i.name).toLowerCase().includes(q));
  }, [items, search]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = (name: any) => {
    onChange(getItemName(name));
    setOpen(false);
    setSearch("");
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onClearSelection) {
      onClearSelection();
    } else {
      onChange("");
    }
    setOpen(false);
    setSearch("");
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen(!open);
          if (!open) setTimeout(() => inputRef.current?.focus(), 50);
        }}
        className="w-full h-11 px-3 rounded-lg border border-white/30 bg-white/20 backdrop-blur-sm text-white focus:outline-none focus:border-white/50 text-sm flex items-center justify-between gap-2 text-right"
      >
        <span className="flex items-center gap-1 flex-shrink-0">
          {displayValue && (
            <X
              className="w-3.5 h-3.5 text-white/70 hover:text-white cursor-pointer"
              onClick={handleClear}
            />
          )}
          <ChevronDown
            className={`w-4 h-4 text-white/70 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </span>
        <span className={displayValue ? "truncate" : "truncate text-white/70"}>
          {displayValue || placeholder}
        </span>
      </button>

      {open && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-[#1a2744] border border-white/20 rounded-lg shadow-xl overflow-hidden">
          <div className="p-2 border-b border-white/10">
            <input
              ref={inputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 px-3 rounded-md bg-white/10 text-white placeholder-white/50 text-sm focus:outline-none focus:bg-white/15 border border-white/10 text-right"
              placeholder="اكتب للبحث..."
              dir="rtl"
            />
          </div>
          <ul className="max-h-52 overflow-y-auto">
            {filtered.length > 0 ? (
              filtered.map((item, index) => {
                const itemName = getItemName(item.name);
                return (
                  <li key={item.id || index}>
                    <button
                      type="button"
                      onClick={() => handleSelect(itemName)}
                      className={`w-full text-right px-3 py-2 text-sm transition-colors ${
                        displayValue === itemName
                          ? "bg-primary/30 text-white font-medium"
                          : "text-white/80 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {itemName}
                    </button>
                  </li>
                );
              })
            ) : (
              <li className="px-3 py-3 text-sm text-white/50 text-center">
                لا توجد نتائج
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

/* ── Main Component ──────────────────────────────────────── */
interface CityItem {
  id: number;
  name: string;
  slug: string;
}

interface CategoryItem {
  id: number;
  name: string;
  slug: string;
}

interface ProjectSearchProps {
  initialProjects: any[];
  initialMeta: IPaginationMeta | null;
  developers: { id: number; name: string }[];
  communities: { id: number; name: string }[];
  cities?: CityItem[];
  categories?: CategoryItem[];
  initialPage: string;
  initialSearch: string;
  initialDeveloper: string;
  initialCommunity: string;
  initialCity?: string;
  initialCategory?: string;
  initialHandover: string;
  initialStartingPrice?: string;
  initialHiddenFilters?: Record<string, string>;
  heroTitle?: string;
  heroDescription?: string;
  heroImage?: string;
  heroImageAlt?: string;
  schemaPageUrl?: string;
}

interface ProjectsResponse {
  data: any[];
  meta: IPaginationMeta;
}

export default function ProjectSearch({
  initialProjects,
  initialMeta,
  developers,
  communities,
  cities = [],
  categories = [],
  initialPage,
  initialSearch,
  initialDeveloper,
  initialCommunity,
  initialCity = "",
  initialCategory = "",
  initialHandover,
  initialStartingPrice = "",
  initialHiddenFilters = {},
  heroTitle = "اكتشف مشاريع على الخارطة المميزة",
  heroDescription,
  heroImage,
  heroImageAlt = "",
  schemaPageUrl,
}: ProjectSearchProps) {
  const breadcrumbItems: BreadcrumbItem[] = [
    { label: "الرئيسية", href: "/ar" },
    { label: "المشاريع", href: "/ar/projects" },
  ];
  const pathname = usePathname();

  const hiddenFilterKeys = useMemo(
    () => [
      "filter[property_type]",
      "filter[property_type_slug]",
      STARTING_PRICE_FILTER,
      "project_slug",
      "property_type_slug",
      "per_page",
    ],
    [],
  );

  const handoverYears = useMemo(
    () =>
      Array.from({ length: 11 }, (_, i) => ({
        id: i + 1,
        name: String(2026 + i),
      })),
    [],
  );

  const [projects, setProjects] = useState<any[]>(initialProjects);
  const [meta, setMeta] = useState<IPaginationMeta | null>(initialMeta);
  const [loading, setLoading] = useState(false);
  const [hasHydratedPagination, setHasHydratedPagination] = useState(false);

  useEffect(() => {
    setHasHydratedPagination(true);
  }, []);

  // Filter state
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedDeveloper, setSelectedDeveloper] = useState(initialDeveloper);
  const [selectedCommunity, setSelectedCommunity] = useState(initialCommunity);
  const [selectedCity, setSelectedCity] = useState(initialCity);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedHandover, setSelectedHandover] = useState(initialHandover);
  const initialPriceRange = parsePropertyPriceRange(
    initialStartingPrice || initialHiddenFilters[STARTING_PRICE_FILTER],
  );
  const [minPrice, setMinPrice] = useState(initialPriceRange.min);
  const [maxPrice, setMaxPrice] = useState(initialPriceRange.max);

  // Applied filters (only updated when Search button is clicked)
  const [appliedSearch, setAppliedSearch] = useState(initialSearch);
  const [appliedDeveloper, setAppliedDeveloper] = useState(initialDeveloper);
  const [appliedCommunity, setAppliedCommunity] = useState(initialCommunity);
  const [appliedCity, setAppliedCity] = useState(initialCity);
  const [appliedCategory, setAppliedCategory] = useState(initialCategory);
  const [appliedHandover, setAppliedHandover] = useState(initialHandover);
  const [appliedHiddenFilters, setAppliedHiddenFilters] = useState<
    Record<string, string>
  >(() => {
    const filters = { ...initialHiddenFilters };
    if (initialStartingPrice.trim()) {
      filters[STARTING_PRICE_FILTER] = initialStartingPrice.trim();
    }
    return filters;
  });

  const getHiddenFiltersFromParams = useCallback(
    (params: URLSearchParams) => {
      const nextHiddenFilters: Record<string, string> = {};

      hiddenFilterKeys.forEach((key) => {
        const value = params.get(key);

        if (value?.trim()) {
          const cleanValue = value.trim();
          nextHiddenFilters[key] = cleanValue;
        }
      });

      return nextHiddenFilters;
    },
    [hiddenFilterKeys],
  );

  const parseUrlState = useCallback(() => {
    if (typeof window === "undefined") {
      return {
        page: parseInt(initialPage || "1", 10) || 1,
        search: initialSearch,
        developer: initialDeveloper,
        community: initialCommunity,
        city: initialCity,
        category: initialCategory,
        handover: initialHandover,
        hiddenFilters: {
          ...initialHiddenFilters,
          ...(initialStartingPrice.trim()
            ? { [STARTING_PRICE_FILTER]: initialStartingPrice.trim() }
            : {}),
        },
      };
    }

    const params = new URLSearchParams(window.location.search);
    return {
      page: Math.max(1, parseInt(params.get("page") || "1", 10) || 1),
      search: params.get("filter[project_name]") || "",
      developer: params.get("filter[developer_name]") || "",
      community: params.get("filter[community_area_name]") || "",
      city:
        params.get("filter[city_name]") ||
        params.get("filter[city_slug]") ||
        "",
      category:
        params.get("filter[category_name]") ||
        params.get("filter[category_slug]") ||
        "",
      handover: params.get("filter[top_card_handover]") || "",
      hiddenFilters: getHiddenFiltersFromParams(params),
    };
  }, [
    initialCity,
    initialCategory,
    initialCommunity,
    initialDeveloper,
    initialHandover,
    initialHiddenFilters,
    initialPage,
    initialSearch,
    initialStartingPrice,
    getHiddenFiltersFromParams,
  ]);

  const buildBrowserQueryString = useCallback(
    (
      page: number,
      search: string,
      devName: string,
      commName: string,
      cityName: string,
      categoryName: string,
      handoverYear: string,
      hiddenFilters: Record<string, string>,
    ) => {
      const params = new URLSearchParams();
      if (page > 1) params.set("page", String(page));
      if (search.trim()) params.set("filter[project_name]", search.trim());
      if (devName.trim()) params.set("filter[developer_name]", devName.trim());
      if (commName.trim())
        params.set("filter[community_area_name]", commName.trim());
      if (cityName.trim()) {
        const cityMatch = cities.find(
          (c) =>
            c.name.toLowerCase() === cityName.trim().toLowerCase() ||
            c.slug === cityName.trim(),
        );
        params.set("filter[city_name]", cityName.trim());
        if (cityMatch) {
          params.set("filter[city_slug]", cityMatch.slug);
        }
      }
      if (categoryName.trim()) {
        const categoryMatch = categories.find(
          (c) =>
            c.name.toLowerCase() === categoryName.trim().toLowerCase() ||
            c.slug === categoryName.trim(),
        );
        if (categoryMatch) {
          params.set("filter[category_slug]", categoryMatch.slug);
        } else {
          params.set("filter[category_name]", categoryName.trim());
        }
      }
      if (handoverYear.trim())
        params.set("filter[top_card_handover]", handoverYear.trim());
      Object.entries(hiddenFilters).forEach(([key, value]) => {
        if (value.trim()) params.set(key, value.trim());
      });

      return params.toString();
    },
    [cities, categories],
  );

  const updateUrlState = useCallback(
    (
      page: number,
      search: string,
      devName: string,
      commName: string,
      cityName: string,
      categoryName: string,
      handoverYear: string,
      hiddenFilters: Record<string, string>,
    ) => {
      const qs = buildBrowserQueryString(
        page,
        search,
        devName,
        commName,
        cityName,
        categoryName,
        handoverYear,
        hiddenFilters,
      );

      if (typeof window !== "undefined") {
        window.history.pushState(null, "", qs ? `${pathname}?${qs}` : pathname);
      }
    },
    [buildBrowserQueryString, pathname],
  );

  const buildQueryString = useCallback(
    (
      page: number,
      search: string,
      devName: string,
      commName: string,
      cityName: string,
      categoryName: string,
      handoverYear: string,
      hiddenFilters: Record<string, string>,
    ) => {
      const params = new URLSearchParams();
      params.set("page", String(page));
      if (search.trim()) params.set("filter[project_name]", search.trim());
      if (devName.trim()) params.set("filter[developer_name]", devName.trim());
      if (commName.trim())
        params.set("filter[community_area_name]", commName.trim());
      if (cityName.trim()) {
        const cityMatch = cities.find(
          (c) =>
            c.name.toLowerCase() === cityName.trim().toLowerCase() ||
            c.slug === cityName.trim(),
        );
        if (cityMatch) {
          params.set("filter[city_slug]", cityMatch.slug);
        } else {
          params.set("filter[city_name]", cityName.trim());
        }
      }
      if (categoryName.trim()) {
        const categoryMatch = categories.find(
          (c) =>
            c.name.toLowerCase() === categoryName.trim().toLowerCase() ||
            c.slug === categoryName.trim(),
        );
        if (categoryMatch) {
          params.set("filter[category_slug]", categoryMatch.slug);
        } else {
          params.set("filter[category_name]", categoryName.trim());
        }
      }
      if (handoverYear.trim())
        params.set("filter[top_card_handover]", handoverYear.trim());
      Object.entries(hiddenFilters).forEach(([key, value]) => {
        if (value.trim()) params.set(key, value.trim());
      });

      return `projects?${params.toString()}`;
    },
    [cities, categories],
  );

  const fetchProjects = useCallback(
    async (
      page: number,
      search: string,
      devName: string,
      commName: string,
      cityName: string,
      categoryName: string,
      handoverYear: string,
      hiddenFilters: Record<string, string>,
    ) => {
      setLoading(true);
      try {
        const endpoint = buildQueryString(
          page,
          search,
          devName,
          commName,
          cityName,
          categoryName,
          handoverYear,
          hiddenFilters,
        );
        const response = await FetchAr<ProjectsResponse>(endpoint);
        setProjects(response.data || []);
        setMeta(response.meta || null);
      } catch (error) {
        console.error("Error fetching projects:", error);
      } finally {
        setLoading(false);
      }
    },
    [buildQueryString],
  );

  const handleApplyFilters = () => {
    const nextHiddenFilters = { ...appliedHiddenFilters };
    const startingPriceRange = buildPropertyPriceRange(minPrice, maxPrice);

    if (startingPriceRange) {
      nextHiddenFilters[STARTING_PRICE_FILTER] = startingPriceRange;
    } else {
      delete nextHiddenFilters[STARTING_PRICE_FILTER];
    }

    setAppliedSearch(searchQuery);
    setAppliedDeveloper(selectedDeveloper);
    setAppliedCommunity(selectedCommunity);
    setAppliedCity(selectedCity);
    setAppliedCategory(selectedCategory);
    setAppliedHandover(selectedHandover);
    setAppliedHiddenFilters(nextHiddenFilters);
    updateUrlState(
      1,
      searchQuery,
      selectedDeveloper,
      selectedCommunity,
      selectedCity,
      selectedCategory,
      selectedHandover,
      nextHiddenFilters,
    );
    fetchProjects(
      1,
      searchQuery,
      selectedDeveloper,
      selectedCommunity,
      selectedCity,
      selectedCategory,
      selectedHandover,
      nextHiddenFilters,
    );
  };

  const handleDeveloperClear = () => {
    setSelectedDeveloper("");
    setAppliedSearch(searchQuery);
    setAppliedDeveloper("");
    setAppliedCommunity(selectedCommunity);
    setAppliedCity(selectedCity);
    setAppliedCategory(selectedCategory);
    setAppliedHandover(selectedHandover);
    updateUrlState(
      1,
      searchQuery,
      "",
      selectedCommunity,
      selectedCity,
      selectedCategory,
      selectedHandover,
      appliedHiddenFilters,
    );
    fetchProjects(
      1,
      searchQuery,
      "",
      selectedCommunity,
      selectedCity,
      selectedCategory,
      selectedHandover,
      appliedHiddenFilters,
    );
  };

  const handleCommunityClear = () => {
    setSelectedCommunity("");
    setAppliedSearch(searchQuery);
    setAppliedDeveloper(selectedDeveloper);
    setAppliedCommunity("");
    setAppliedCity(selectedCity);
    setAppliedCategory(selectedCategory);
    setAppliedHandover(selectedHandover);
    updateUrlState(
      1,
      searchQuery,
      selectedDeveloper,
      "",
      selectedCity,
      selectedCategory,
      selectedHandover,
      appliedHiddenFilters,
    );
    fetchProjects(
      1,
      searchQuery,
      selectedDeveloper,
      "",
      selectedCity,
      selectedCategory,
      selectedHandover,
      appliedHiddenFilters,
    );
  };

  const handleCityClear = () => {
    setSelectedCity("");
    setAppliedSearch(searchQuery);
    setAppliedDeveloper(selectedDeveloper);
    setAppliedCommunity(selectedCommunity);
    setAppliedCity("");
    setAppliedCategory(selectedCategory);
    setAppliedHandover(selectedHandover);
    updateUrlState(
      1,
      searchQuery,
      selectedDeveloper,
      selectedCommunity,
      "",
      selectedCategory,
      selectedHandover,
      appliedHiddenFilters,
    );
    fetchProjects(
      1,
      searchQuery,
      selectedDeveloper,
      selectedCommunity,
      "",
      selectedCategory,
      selectedHandover,
      appliedHiddenFilters,
    );
  };

  const handleCategoryClear = () => {
    setSelectedCategory("");
    setAppliedSearch(searchQuery);
    setAppliedDeveloper(selectedDeveloper);
    setAppliedCommunity(selectedCommunity);
    setAppliedCity(selectedCity);
    setAppliedCategory("");
    setAppliedHandover(selectedHandover);
    updateUrlState(
      1,
      searchQuery,
      selectedDeveloper,
      selectedCommunity,
      selectedCity,
      "",
      selectedHandover,
      appliedHiddenFilters,
    );
    fetchProjects(
      1,
      searchQuery,
      selectedDeveloper,
      selectedCommunity,
      selectedCity,
      "",
      selectedHandover,
      appliedHiddenFilters,
    );
  };

  const handleHandoverClear = () => {
    setSelectedHandover("");
    setAppliedSearch(searchQuery);
    setAppliedDeveloper(selectedDeveloper);
    setAppliedCommunity(selectedCommunity);
    setAppliedCity(selectedCity);
    setAppliedCategory(selectedCategory);
    setAppliedHandover("");
    updateUrlState(
      1,
      searchQuery,
      selectedDeveloper,
      selectedCommunity,
      selectedCity,
      selectedCategory,
      "",
      appliedHiddenFilters,
    );
    fetchProjects(
      1,
      searchQuery,
      selectedDeveloper,
      selectedCommunity,
      selectedCity,
      selectedCategory,
      "",
      appliedHiddenFilters,
    );
  };

  const clearFilters = () => {
    const nextHiddenFilters = { ...appliedHiddenFilters };
    delete nextHiddenFilters[STARTING_PRICE_FILTER];

    setSearchQuery("");
    setSelectedDeveloper("");
    setSelectedCommunity("");
    setSelectedCity("");
    setSelectedCategory("");
    setSelectedHandover("");
    setMinPrice("");
    setMaxPrice("");
    setAppliedSearch("");
    setAppliedDeveloper("");
    setAppliedCommunity("");
    setAppliedCity("");
    setAppliedCategory("");
    setAppliedHandover("");
    setAppliedHiddenFilters(nextHiddenFilters);
    updateUrlState(1, "", "", "", "", "", "", nextHiddenFilters);
    fetchProjects(1, "", "", "", "", "", "", nextHiddenFilters);
  };

  useEffect(() => {
    const syncFromUrl = () => {
      const next = parseUrlState();

      setSearchQuery(next.search);
      setSelectedDeveloper(next.developer);
      setSelectedCommunity(next.community);
      setSelectedCity(next.city);
      setSelectedCategory(next.category);
      setSelectedHandover(next.handover);
      const nextPriceRange = parsePropertyPriceRange(
        next.hiddenFilters[STARTING_PRICE_FILTER],
      );
      setMinPrice(nextPriceRange.min);
      setMaxPrice(nextPriceRange.max);
      setAppliedSearch(next.search);
      setAppliedDeveloper(next.developer);
      setAppliedCommunity(next.community);
      setAppliedCity(next.city);
      setAppliedCategory(next.category);
      setAppliedHandover(next.handover);
      setAppliedHiddenFilters(next.hiddenFilters);

      fetchProjects(
        next.page,
        next.search,
        next.developer,
        next.community,
        next.city,
        next.category,
        next.handover,
        next.hiddenFilters,
      );
    };

    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    window.addEventListener("pageshow", syncFromUrl);
    return () => {
      window.removeEventListener("popstate", syncFromUrl);
      window.removeEventListener("pageshow", syncFromUrl);
    };
  }, [fetchProjects, parseUrlState]);

  const activeFiltersCount = [
    appliedDeveloper.trim() !== "",
    appliedCommunity.trim() !== "",
    appliedCity.trim() !== "",
    appliedCategory.trim() !== "",
    appliedSearch.trim() !== "",
    appliedHandover.trim() !== "",
    Boolean(appliedHiddenFilters[STARTING_PRICE_FILTER]?.trim()),
  ].filter(Boolean).length;

  const currentPage =
    meta?.current_page || parseInt(initialPage || "1", 10) || 1;
  const lastPage = meta?.last_page || 1;
  const total = meta?.total || projects.length;

  const getPaginationHref = (page: number) => {
    const query = buildBrowserQueryString(
      page,
      appliedSearch,
      appliedDeveloper,
      appliedCommunity,
      appliedCity,
      appliedCategory,
      appliedHandover,
      appliedHiddenFilters,
    );

    return query ? `${pathname}?${query}` : pathname;
  };

  const renderPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (lastPage <= 7) {
      for (let i = 1; i <= lastPage; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage <= 3) {
        pages.push(2, 3, 4, "...", lastPage);
      } else if (currentPage >= lastPage - 2) {
        pages.push("...", lastPage - 3, lastPage - 2, lastPage - 1, lastPage);
      } else {
        pages.push(
          "...",
          currentPage - 1,
          currentPage,
          currentPage + 1,
          "...",
          lastPage,
        );
      }
    }
    return pages;
  };

  return (
    <div dir="rtl">
      {/* Hero Section */}
      <div className="relative z-30 custom-container overflow-visible bg-[#0D183C] py-12 md:py-16">
        {heroImage ? (
          <Image
            src={heroImage}
            alt={heroImageAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D183C]/95 to-[#113564]/85" />
        <div className="relative z-10 px-4 max-w-7xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl md:text-5xl text-white leading-tight font-bold mb-3">
              {heroTitle}
            </h1>
            {heroDescription ? (
              <p className="text-white text-base md:text-xl">
                {heroDescription}
              </p>
            ) : (
              <p className="text-white text-base md:text-xl">
                استكشف المشاريع السكنية الفاخرة من أفضل المطورين في دبي مع خطط
                دفع مرنة ومواقع متميزة.
              </p>
            )}
          </div>

          {/* Search and Filters */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 md:p-6 border border-white/20 relative z-20">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-8">
              {/* Search Bar */}
              <div className="relative lg:col-span-1">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleApplyFilters()}
                  className="w-full h-11 pr-10 pl-3 rounded-lg border border-white/30 bg-white/20 backdrop-blur-sm text-white placeholder-white/70 focus:outline-none focus:border-white/50 transition-all text-sm text-right"
                  placeholder="ابحث باسم المشروع..."
                  dir="rtl"
                />
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>
              </div>

              {/* Developer Filter */}
              <SearchableDropdown
                items={developers}
                value={selectedDeveloper}
                onChange={setSelectedDeveloper}
                onClearSelection={handleDeveloperClear}
                placeholder="جميع المطورين"
              />

              {/* Community Filter */}
              <SearchableDropdown
                items={communities}
                value={selectedCommunity}
                onChange={setSelectedCommunity}
                onClearSelection={handleCommunityClear}
                placeholder="جميع المجتمعات"
              />

              {/* City Filter */}
              <SearchableDropdown
                items={cities}
                value={selectedCity}
                onChange={setSelectedCity}
                onClearSelection={handleCityClear}
                placeholder="جميع المدن"
              />

              {/* Category Filter */}
              <SearchableDropdown
                items={categories}
                value={selectedCategory}
                onChange={setSelectedCategory}
                onClearSelection={handleCategoryClear}
                placeholder="جميع الفئات"
              />

              {/* Handover Year Filter */}
              <SearchableDropdown
                items={handoverYears}
                value={selectedHandover}
                onChange={setSelectedHandover}
                onClearSelection={handleHandoverClear}
                placeholder="سنة التسليم"
              />

              {/* Starting Price Filter */}
              <ProjectPriceRangeDropdown
                minPrice={minPrice}
                maxPrice={maxPrice}
                onMinPriceChange={setMinPrice}
                onMaxPriceChange={setMaxPrice}
                onApply={handleApplyFilters}
                direction="rtl"
                labels={{
                  range: "نطاق السعر",
                  min: "أدنى سعر",
                  max: "أقصى سعر",
                  minAriaLabel: "الحد الأدنى لسعر البداية",
                  maxAriaLabel: "الحد الأقصى لسعر البداية",
                }}
              />

              {/* Apply Filters Button */}
              <div>
                <button
                  onClick={handleApplyFilters}
                  disabled={loading}
                  className="w-full h-11 bg-primary hover:bg-secondary text-white font-semibold rounded-lg transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.35-4.35" />
                  </svg>
                  {loading ? "جاري البحث..." : "بحث"}
                </button>
              </div>
            </div>

            {/* Clear Filters */}
            {activeFiltersCount > 0 && (
              <div className="mt-3 flex items-center justify-between">
                <span className="text-white/80 text-sm">
                  {activeFiltersCount} فلتر مطبق
                </span>
                <button
                  onClick={clearFilters}
                  className="text-white hover:text-white/80 text-sm font-medium underline"
                >
                  مسح الكل
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <Breadcrumbs
        items={breadcrumbItems}
        schemaId="projects-breadcrumb-schema"
        schemaUrl={schemaPageUrl}
      />

      <div className="px-4 custom-container md:mt-[-40px] mt-6 mb-6">
        {/* Results Count Bar */}
        <div className="bg-white rounded-lg shadow-md px-6 py-4 mb-6 border border-gray-100">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary"></div>
              <p className="text-gray-900 font-semibold">{total} مشروع متاح</p>
              {appliedSearch.trim() && (
                <span className="text-gray-500 text-sm">
                  مطابق لـ &quot;{appliedSearch}&quot;
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
              <span>قوائم موثقة</span>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
          </div>
        ) : projects.length > 0 ? (
          <>
            {/* Projects Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {projects.map((project: any) => (
                <ProjectCard
                  key={project.slug || project.id}
                  project={project}
                />
              ))}
            </div>

            {/* Pagination */}
            {lastPage > 1 && (
              <div
                className="flex items-center justify-center gap-2 mt-12 mb-8"
                dir="ltr"
              >
                {/* Previous Button */}
                {currentPage > 1 ? (
                  <a
                    href={getPaginationHref(currentPage - 1)}
                    className="flex items-center justify-center w-10 h-10 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
                    aria-label="الصفحة السابقة"
                  >
                    <ChevronLeft className="w-5 h-5 text-gray-600" />
                  </a>
                ) : (
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 cursor-not-allowed opacity-50">
                    <ChevronLeft className="w-5 h-5 text-gray-400" />
                  </div>
                )}

                {/* Page Numbers */}
                <div className="flex items-center gap-2">
                  {renderPageNumbers().map((page, index) => {
                    if (page === "...") {
                      return (
                        <span
                          key={`ellipsis-${index}`}
                          className="flex items-center justify-center w-10 h-10 text-gray-500"
                        >
                          ...
                        </span>
                      );
                    }
                    const pageNum = page as number;
                    const isActive = pageNum === currentPage;
                    const displayPageNum = hasHydratedPagination
                      ? toArabicDigits(pageNum)
                      : String(pageNum);
                    return (
                      <a
                        key={pageNum}
                        href={getPaginationHref(pageNum)}
                        suppressHydrationWarning
                        className={`flex items-center justify-center w-10 h-10 rounded-lg border transition-colors ${
                          isActive
                            ? "bg-[#C5A05E] text-white border-[#C5A05E] font-semibold"
                            : "border-gray-300 hover:bg-gray-50 text-gray-700"
                        }`}
                        aria-label={`صفحة ${displayPageNum}`}
                        aria-current={isActive ? "page" : undefined}
                      >
                        {displayPageNum}
                      </a>
                    );
                  })}
                </div>

                {/* Next Button */}
                {currentPage < lastPage ? (
                  <a
                    href={getPaginationHref(currentPage + 1)}
                    className="flex items-center justify-center w-10 h-10 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
                    aria-label="الصفحة التالية"
                  >
                    <ChevronRight className="w-5 h-5 text-gray-600" />
                  </a>
                ) : (
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg border border-gray-200 cursor-not-allowed opacity-50">
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-gray-400"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              لم يتم العثور على مشاريع
            </h3>
            <p className="text-gray-600 mb-4">حاول تعديل البحث أو الفلاتر</p>
            {activeFiltersCount > 0 && (
              <button
                onClick={clearFilters}
                className="text-primary hover:text-secondary font-semibold"
              >
                مسح جميع الفلاتر
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
