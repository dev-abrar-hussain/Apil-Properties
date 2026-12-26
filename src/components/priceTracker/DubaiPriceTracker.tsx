"use client";

import {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import {
  Search,
  X,
  ChevronDown,
  Loader2,
  AlertCircle,
} from "lucide-react";
import EnglishButtonCta from "@/en_components/inquiry/popups/ButtonCta";
import ArabicButtonCta from "@/ar_components/inquiry/popups/ButtonCta";
import Link from "next/link";
import DatasetSchema from "../../app/(english)/schema/dataset";
import WebPageSchema from "../../app/(english)/schema/WebPage";
import { SCHEMA_LOGO_URL } from "@/utils/structured-data";

interface CategoryResponse {
  categories: string[];
}

interface DataResponse {
  category: string;
  page: number;
  page_size: number;
  total_items: number;
  data: Record<string, any>[];
}

interface SearchResponse {
  category: string;
  query: string;
  results_count: number;
  total_matches: number;
  data: Record<string, any>[];
}

interface FilterConfig {
  exact: string[];
  date: string[];
  numeric: string[];
}

const API_BASE = process.env.NEXT_PUBLIC_PRICE_TRACKER_API_URL;

// Category-specific filter configurations - Only dropdown filters
const FILTER_CONFIG: Record<string, FilterConfig> = {
  brokers: {
    exact: ["broker_en", "gender_en"],
    date: [],
    numeric: [],
  },
  developers: {
    exact: [],
    date: [],
    numeric: [],
  },
  lands: {
    exact: [
      "land_type_en",
      "prop_sub_type_en",
      "is_offplan_en",
      "is_free_hold_en",
    ],
    date: [],
    numeric: [],
  },
  projects: {
    exact: ["project_en", "developer_en"],
    date: [],
    numeric: [],
  },
  transactions: {
    exact: ["area_en", "project_en", "group_en", "prop_type_en", "rooms_en"],
    date: [],
    numeric: [],
  },
  valuations: {
    exact: ["area_en", "property_type_en", "prop_sub_type_en"],
    date: [],
    numeric: [],
  },
};

type PriceTrackerLocale = "en" | "ar";

interface DubaiPriceTrackerProps {
  locale?: PriceTrackerLocale;
}

const COPY = {
  en: {
    datasetName: "Dubai Property Price Tracker",
    datasetDescription:
      "Latest data on Dubai property prices, average price per sq. ft., and rental yields.",
    pageName: "Price Tracker",
    pageDescription: "Dubai Land Department Property Price Tracker",
    heading: "Dubai Land Department Data",
    subtitle: "Real-time market insights - October 2025",
    askAi: "Ask ApilGPT",
    exportData: "Export Data",
    exportTitle: "Download Dubai Area Prices Data",
    loading: "Loading",
    data: "data",
    pleaseWait: "Please wait",
    errorTitle: "Error Loading Data",
    tryAgain: "Try Again",
    searchPlaceholder: "Search all fields...",
    of: "of",
    records: "records",
    clear: "Clear",
    all: "All",
    enterValue: "Enter value",
    showingResults: "Showing search results for",
    searchHint:
      "Filters are disabled during search. Clear search to use filters.",
    actions: "Actions",
    viewDetails: "View Details",
    noRecords: "No records found",
    clearFilters: "Clear all filters",
    page: "Page",
    perPage: "per page",
    paginationDisabled: "Pagination disabled during search",
    previous: "Previous",
    next: "Next",
    noData: "No data available",
    differentSearch: "Try a different search term",
    noCategoryRecords: "No records found for this category",
    details: "Details",
    completeInfo: "Complete record information",
    contactAgent: "Contact Agent",
    contactTitle: "Get in Touch about Dubai Property Data",
    unavailable: "N/A",
    categoryError: "Failed to load categories",
    dataError: "Failed to load data",
  },
  ar: {
    datasetName: "متتبع أسعار العقارات في دبي",
    datasetDescription:
      "أحدث بيانات أسعار عقارات دبي ومتوسط سعر القدم المربعة والعوائد الإيجارية.",
    pageName: "متتبع الأسعار",
    pageDescription: "متتبع أسعار عقارات دائرة الأراضي والأملاك في دبي",
    heading: "بيانات دائرة الأراضي والأملاك في دبي",
    subtitle: "رؤى لحظية للسوق - أكتوبر 2025",
    askAi: "اسأل APIL GPT",
    exportData: "تصدير البيانات",
    exportTitle: "تنزيل بيانات أسعار مناطق دبي",
    loading: "جار تحميل",
    data: "البيانات",
    pleaseWait: "يرجى الانتظار",
    errorTitle: "تعذر تحميل البيانات",
    tryAgain: "إعادة المحاولة",
    searchPlaceholder: "ابحث في جميع الحقول...",
    of: "من",
    records: "سجل",
    clear: "مسح",
    all: "الكل",
    enterValue: "أدخل القيمة",
    showingResults: "نتائج البحث عن",
    searchHint: "تتوقف عوامل التصفية أثناء البحث. امسح البحث لاستخدامها.",
    actions: "الإجراءات",
    viewDetails: "عرض التفاصيل",
    noRecords: "لم يتم العثور على سجلات",
    clearFilters: "مسح جميع عوامل التصفية",
    page: "الصفحة",
    perPage: "في الصفحة",
    paginationDisabled: "تم تعطيل التنقل بين الصفحات أثناء البحث",
    previous: "السابق",
    next: "التالي",
    noData: "لا توجد بيانات متاحة",
    differentSearch: "جرّب عبارة بحث مختلفة",
    noCategoryRecords: "لا توجد سجلات لهذه الفئة",
    details: "التفاصيل",
    completeInfo: "معلومات السجل الكاملة",
    contactAgent: "تواصل مع مستشار",
    contactTitle: "تواصل معنا بخصوص بيانات عقارات دبي",
    unavailable: "غير متوفر",
    categoryError: "تعذر تحميل الفئات",
    dataError: "تعذر تحميل البيانات",
  },
} as const;

const ARABIC_COLUMN_LABELS: Record<string, string> = {
  brokers: "الوسطاء",
  broker: "الوسيط",
  developers: "المطورون",
  developer: "المطور",
  lands: "الأراضي",
  land_type: "نوع الأرض",
  projects: "المشاريع",
  project: "المشروع",
  transactions: "المعاملات",
  valuations: "التقييمات",
  area: "المنطقة",
  community: "المجتمع",
  group: "المجموعة",
  gender: "الجنس",
  prop_type: "نوع العقار",
  property_type: "نوع العقار",
  prop_sub_type: "النوع الفرعي للعقار",
  rooms: "الغرف",
  is_offplan: "على الخارطة",
  is_free_hold: "تملك حر",
  trans_value: "قيمة المعاملة",
  actual_worth: "القيمة الفعلية",
};

const DubaiPriceTracker = ({ locale = "en" }: DubaiPriceTrackerProps) => {
  const isArabic = locale === "ar";
  const copy = COPY[locale];
  const ButtonCta = isArabic ? ArabicButtonCta : EnglishButtonCta;
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [categoryData, setCategoryData] = useState<Record<string, any>[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(50);
  const [totalItems, setTotalItems] = useState<number>(0);

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [apiFilters, setApiFilters] = useState<Record<string, string>>({});
  const [sortBy, setSortBy] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<Record<string, any> | null>(
    null,
  );

  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      debounceTimerRef.current = setTimeout(() => {
        fetchCategoryData(
          selectedCategory,
          currentPage,
          pageSize,
          apiFilters,
          searchQuery,
        );
      }, 1500);

      return () => {
        if (debounceTimerRef.current) {
          clearTimeout(debounceTimerRef.current);
        }
      };
    }
  }, [selectedCategory, currentPage, pageSize, apiFilters, searchQuery]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/categories`);
      if (!response.ok) throw new Error(copy.categoryError);

      const data: CategoryResponse = await response.json();
      setCategories(data.categories);

      if (data.categories.includes("transactions")) {
        setSelectedCategory("transactions");
      } else if (data.categories.length > 0) {
        setSelectedCategory(data.categories[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.categoryError);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategoryData = async (
    category: string,
    page: number,
    size: number,
    filters: Record<string, string>,
    search: string,
  ) => {
    try {
      setLoading(true);
      setError("");

      let data: Record<string, any>[];
      let total: number;

      if (search.trim()) {
        const searchUrl = `${API_BASE}/search/${category}?query=${encodeURIComponent(search)}&page=${page}&page_size=${size}`;
        const response = await fetch(searchUrl);

        if (!response.ok) throw new Error(copy.dataError);

        const searchData: SearchResponse = await response.json();
        data = searchData.data || [];
        total =
          searchData.total_matches || searchData.results_count || data.length;

        setCategoryData(data);
        setTotalItems(total);
      } else {
        const hasActiveFilters = Object.keys(filters).some(
          (key) => filters[key] && filters[key] !== "",
        );

        let url: string;
        if (hasActiveFilters) {
          const filterParams = new URLSearchParams();
          Object.entries(filters).forEach(([key, value]) => {
            if (value && value !== "") {
              filterParams.append(key, value);
            }
          });
          filterParams.append("page", page.toString());
          filterParams.append("page_size", size.toString());
          url = `${API_BASE}/data/${category}/filter?${filterParams.toString()}`;
        } else {
          url = `${API_BASE}/data/${category}?page=${page}&page_size=${size}`;
        }

        const response = await fetch(url);

        if (!response.ok) throw new Error(copy.dataError);

        const responseData: DataResponse = await response.json();
        data = responseData.data;
        total = responseData.total_items;

        setCategoryData(data);
        setTotalItems(total);
      }

      if (data.length > 0 && !sortBy) {
        setSortBy(Object.keys(data[0])[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.dataError);
      setCategoryData([]);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  };

  const columns = useMemo(() => {
    if (categoryData.length === 0) return [];
    return Object.keys(categoryData[0]);
  }, [categoryData]);

  const getUniqueValues = useCallback(
    (columnName: string): string[] => {
      const values = categoryData
        .map((item) => item[columnName])
        .filter((val) => val !== null && val !== undefined && val !== "");
      const unique = Array.from(new Set(values.map((v) => String(v)))).sort();
      return unique;
    },
    [categoryData],
  );

  const filteredData = useMemo(() => {
    const filtered = [...categoryData];

    if (sortBy) {
      filtered.sort((a, b) => {
        const aVal = a[sortBy];
        const bVal = b[sortBy];

        if (aVal === null || aVal === undefined) return 1;
        if (bVal === null || bVal === undefined) return -1;

        const aNum = Number(aVal);
        const bNum = Number(bVal);

        if (!isNaN(aNum) && !isNaN(bNum)) {
          return sortOrder === "asc" ? aNum - bNum : bNum - aNum;
        }

        return sortOrder === "asc"
          ? String(aVal).localeCompare(String(bVal))
          : String(bVal).localeCompare(String(aVal));
      });
    }

    return filtered;
  }, [categoryData, sortBy, sortOrder]);

  const handleSort = useCallback(
    (column: string) => {
      if (sortBy === column) {
        setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
      } else {
        setSortBy(column);
        setSortOrder("asc");
      }
    },
    [sortBy],
  );

  const handleCategoryChange = useCallback((category: string) => {
    setSelectedCategory(category);
    setCurrentPage(1);
    setSearchQuery("");
    setApiFilters({});
    setSortBy("");
    setSortOrder("asc");
  }, []);

  const handleFilterChange = useCallback((filterKey: string, value: string) => {
    setApiFilters((prev) => ({
      ...prev,
      [filterKey]: value,
    }));
    setCurrentPage(1);
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
    if (value.trim()) {
      setApiFilters({});
    }
  }, []);

  const clearAllFilters = useCallback(() => {
    setSearchQuery("");
    setApiFilters({});
    setCurrentPage(1);
  }, []);

  const activeFiltersCount = useMemo(
    () => Object.values(apiFilters).filter((v) => v && v !== "").length,
    [apiFilters],
  );

  const openItemDetails = useCallback((item: Record<string, any>) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setSelectedItem(null);
  }, []);

  const formatColumnName = useCallback(
    (name: string): string => {
      const normalized = name.replace(/_en$/i, "");
      if (isArabic && ARABIC_COLUMN_LABELS[normalized]) {
        return ARABIC_COLUMN_LABELS[normalized];
      }

      let formatted = normalized;
      formatted = formatted.replace(/\barea\b/gi, "community");
      return formatted
        .replace(/_/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
    },
    [isArabic],
  );

  const formatValue = useCallback(
    (value: any, key: string): string => {
      if (value === null || value === undefined) return copy.unavailable;

      if (typeof value === "number" || !isNaN(Number(value))) {
        if (
          key.toLowerCase().includes("value") ||
          key.toLowerCase().includes("price") ||
          key.toLowerCase().includes("amount") ||
          key.toLowerCase().includes("trans_value") ||
          key.toLowerCase().includes("worth")
        ) {
          const num = Number(value);
          if (num > 999) {
            return num.toLocaleString(isArabic ? "ar-AE" : "en-US");
          }
        }
      }

      return String(value);
    },
    [copy.unavailable, isArabic],
  );

  const currentFilterConfig = useMemo(() => {
    return (
      FILTER_CONFIG[selectedCategory] || { exact: [], date: [], numeric: [] }
    );
  }, [selectedCategory]);

  const mainColumns = useMemo(() => {
    return columns.slice(0, 5);
  }, [columns]);

  const totalPages = Math.ceil(totalItems / pageSize);

  const isPaginationDisabled = false;

  return (
    <div className="min-h-screen bg-gray-50" dir={isArabic ? "rtl" : "ltr"}>
      <DatasetSchema
        name={copy.datasetName}
        description={copy.datasetDescription}
        url={
          isArabic
            ? `${process.env.NEXT_PUBLIC_AR_BASE_URL}/price-tracker`
            : `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/price-tracker`
        }
        creatorName="APIL Properties"
        distributionUrl="https://apilproperties.com/pythonapis/dubai_land_department/search/transactions"
        dateModified="2025-10-18"
        spatialCoverageName="Dubai, UAE"
        totalItems={9510}
      />
      <WebPageSchema
        name={copy.pageName}
        description={copy.pageDescription}
        url={
          isArabic
            ? `${process.env.NEXT_PUBLIC_AR_BASE_URL}/price-tracker`
            : `${process.env.NEXT_PUBLIC_DOMAIN_BASE_URL}/price-tracker`
        }
        image={SCHEMA_LOGO_URL}
      />
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {copy.heading}
              </h1>
              <p className="text-sm text-gray-500 mt-0.5">{copy.subtitle}</p>
            </div>
            <div className="flex gap-3">
              <Link
                href={isArabic ? "/ar/ai-real-estate-agent" : "/apilgpt"}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition text-sm font-medium"
              >
                {copy.askAi}
              </Link>
              <ButtonCta
                btn_text={copy.exportData}
                form_title={copy.exportTitle}
                source={"Dubai price tracker"}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        {/* Category Tabs */}
        {!loading && categories.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-2 mb-4 shadow-sm overflow-x-auto">
            <div className="flex gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => handleCategoryChange(category)}
                  className={`px-4 py-2.5 rounded-lg text-sm font-medium transition whitespace-nowrap ${
                    selectedCategory === category
                      ? "bg-primary hover:bg-secondary text-white shadow-sm"
                      : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {formatColumnName(category)}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="bg-white rounded-xl border border-gray-200 p-16 shadow-sm text-center">
            <Loader2
              className="animate-spin mx-auto mb-4 text-primary"
              size={48}
            />
            <p className="text-gray-600 font-medium">
              {copy.loading}{" "}
              {selectedCategory
                ? formatColumnName(selectedCategory)
                : copy.data}
              ...
            </p>
            <p className="text-gray-400 text-sm mt-1">{copy.pleaseWait}</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-8 shadow-sm text-center">
            <AlertCircle className="mx-auto mb-3 text-red-500" size={40} />
            <p className="text-red-700 font-semibold mb-2">{copy.errorTitle}</p>
            <p className="text-red-600 text-sm mb-4">{error}</p>
            <button
              onClick={() =>
                fetchCategoryData(
                  selectedCategory,
                  currentPage,
                  pageSize,
                  apiFilters,
                  searchQuery,
                )
              }
              className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition"
            >
              {copy.tryAgain}
            </button>
          </div>
        )}

        {/* Main Content */}
        {!loading && !error && categoryData.length > 0 && (
          <>
            {/* Filters Bar */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 shadow-sm">
              <div className="flex items-center gap-3 mb-3 flex-wrap">
                <div className="relative flex-1 min-w-[250px]">
                  <Search
                    size={16}
                    className={`absolute top-1/2 -translate-y-1/2 text-gray-400 ${isArabic ? "right-3" : "left-3"}`}
                  />
                  <input
                    type="text"
                    placeholder={copy.searchPlaceholder}
                    value={searchQuery}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className={`w-full py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none ${isArabic ? "pr-9 pl-3 text-right" : "pl-9 pr-3"}`}
                  />
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-600 whitespace-nowrap">
                    <span className="font-semibold text-gray-900">
                      {filteredData.length}
                    </span>{" "}
                    {copy.of}{" "}
                    {totalItems.toLocaleString(isArabic ? "ar-AE" : "en-US")}{" "}
                    {copy.records}
                  </span>
                  {(activeFiltersCount > 0 || searchQuery) && (
                    <button
                      onClick={clearAllFilters}
                      className="px-3 py-2 text-sm text-gray-600 hover:text-secondary hover:bg-gray-100 rounded-lg transition flex items-center gap-1.5"
                    >
                      <X size={14} />
                      {copy.clear}
                    </button>
                  )}
                </div>
              </div>

              {/* Dynamic Filter Inputs - Only show when NOT searching */}
              {!searchQuery.trim() &&
                (currentFilterConfig.exact.length > 0 ||
                  currentFilterConfig.date.length > 0 ||
                  currentFilterConfig.numeric.length > 0) && (
                  <div className="space-y-3">
                    {/* Exact Filters */}
                    {currentFilterConfig.exact.length > 0 && (
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                        {currentFilterConfig.exact.map((filterKey) => {
                          const uniqueValues = getUniqueValues(filterKey);
                          const shouldBeDropdown =
                            uniqueValues.length > 0 && uniqueValues.length < 50;

                          return shouldBeDropdown ? (
                            <select
                              key={filterKey}
                              value={apiFilters[filterKey] || ""}
                              onChange={(e) =>
                                handleFilterChange(filterKey, e.target.value)
                              }
                              className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none bg-white"
                            >
                              <option value="">
                                {copy.all} {formatColumnName(filterKey)}
                              </option>
                              {uniqueValues.map((value) => (
                                <option key={value} value={value}>
                                  {value}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              key={filterKey}
                              type="text"
                              placeholder={formatColumnName(filterKey)}
                              value={apiFilters[filterKey] || ""}
                              onChange={(e) =>
                                handleFilterChange(filterKey, e.target.value)
                              }
                              className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                            />
                          );
                        })}
                      </div>
                    )}

                    {/* Date Filters */}
                    {currentFilterConfig.date.length > 0 && (
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {currentFilterConfig.date.map((filterKey) => (
                          <div key={filterKey} className="flex flex-col">
                            <label className="text-xs text-gray-500 mb-1 font-medium">
                              {formatColumnName(filterKey)}
                            </label>
                            <input
                              type="date"
                              value={apiFilters[filterKey] || ""}
                              onChange={(e) =>
                                handleFilterChange(filterKey, e.target.value)
                              }
                              className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Numeric Filters */}
                    {currentFilterConfig.numeric.length > 0 && (
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {currentFilterConfig.numeric.map((filterKey) => (
                          <div key={filterKey} className="flex flex-col">
                            <label className="text-xs text-gray-500 mb-1 font-medium">
                              {formatColumnName(filterKey)}
                            </label>
                            <input
                              type="number"
                              placeholder={copy.enterValue}
                              value={apiFilters[filterKey] || ""}
                              onChange={(e) =>
                                handleFilterChange(filterKey, e.target.value)
                              }
                              className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

              {/* Search Info Banner */}
              {searchQuery.trim() && (
                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-secondary">
                    {copy.showingResults} &quot;
                    <span className="font-semibold">{searchQuery}</span>&quot;.
                    <span
                      className={
                        isArabic ? "mr-1 text-secondary" : "ml-1 text-secondary"
                      }
                    >
                      {copy.searchHint}
                    </span>
                  </p>
                </div>
              )}
            </div>

            {/* Data Table */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm mb-4">
              <div className="w-full overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      {mainColumns.map((column) => (
                        <th
                          key={column}
                          onClick={() => handleSort(column)}
                          className={`px-4 py-3 text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition whitespace-nowrap ${isArabic ? "text-right" : "text-left"}`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span>{formatColumnName(column)}</span>
                            <ChevronDown
                              size={14}
                              className={`transition-transform flex-shrink-0 ${
                                sortBy === column && sortOrder === "desc"
                                  ? "rotate-180"
                                  : ""
                              } ${sortBy === column ? "text-blue-600" : "text-gray-400"}`}
                            />
                          </div>
                        </th>
                      ))}
                      <th
                        className={`px-4 py-3 text-xs font-semibold text-gray-700 uppercase tracking-wider whitespace-nowrap ${isArabic ? "text-left" : "text-right"}`}
                      >
                        {copy.actions}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredData.map((item, idx) => (
                      <tr key={idx} className="hover:bg-gray-50 transition">
                        {mainColumns.map((column) => (
                          <td key={column} className="px-4 py-3.5">
                            <span className="text-sm text-gray-900 line-clamp-2">
                              {formatValue(item[column], column)}
                            </span>
                          </td>
                        ))}
                        <td
                          className={`px-4 py-3.5 ${isArabic ? "text-left" : "text-right"}`}
                        >
                          <button
                            onClick={() => openItemDetails(item)}
                            className="px-3 py-1.5 bg-primary hover:bg-secondary text-white rounded-lg text-xs font-medium transition whitespace-nowrap"
                          >
                            {copy.viewDetails}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredData.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-gray-400 mb-2 text-lg">
                    {copy.noRecords}
                  </div>
                  <button
                    onClick={clearAllFilters}
                    className="text-sm text-primary hover:text-secondary font-medium"
                  >
                    {copy.clearFilters}
                  </button>
                </div>
              )}
            </div>

            {/* Pagination */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600">
                  {copy.page}{" "}
                  <span className="font-semibold text-primary">
                    {currentPage}
                  </span>{" "}
                  {copy.of}{" "}
                  <span className="font-semibold text-secondary">
                    {totalPages || 1}
                  </span>
                </span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  disabled={isPaginationDisabled}
                  className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-secondary focus:border-transparent outline-none bg-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value={10}>10 {copy.perPage}</option>
                  <option value={25}>25 {copy.perPage}</option>
                  <option value={50}>50 {copy.perPage}</option>
                  <option value={100}>100 {copy.perPage}</option>
                </select>
                {isPaginationDisabled && (
                  <span className="text-xs text-gray-500">
                    ({copy.paginationDisabled})
                  </span>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1 || isPaginationDisabled}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {copy.previous}
                </button>
                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages || isPaginationDisabled}
                  className="px-4 py-2 bg-primary hover:bg-secondary text-white rounded-lg text-sm font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {copy.next}
                </button>
              </div>
            </div>
          </>
        )}

        {/* No Data State */}
        {!loading && !error && categoryData.length === 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-16 shadow-sm text-center">
            <div className="text-gray-400 mb-2 text-lg">{copy.noData}</div>
            <p className="text-gray-500 text-sm">
              {searchQuery ? copy.differentSearch : copy.noCategoryRecords}
            </p>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {isModalOpen && selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[1000] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {formatColumnName(selectedCategory)} {copy.details}
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  {copy.completeInfo}
                </p>
              </div>
              <button
                onClick={closeModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="p-6">
              <div className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {Object.entries(selectedItem).map(([key, value]) => (
                    <div key={key} className="space-y-1">
                      <div className="text-xs text-gray-500 font-semibold uppercase tracking-wider">
                        {formatColumnName(key)}
                      </div>
                      <div className="text-sm font-semibold text-gray-900 break-words">
                        {formatValue(value, key)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <div className="w-full">
                  <ButtonCta
                    btn_text={copy.contactAgent}
                    btn_class="w-full px-4 py-3 bg-primary hover:bg-secondary text-white rounded-xl font-semibold transition text-sm"
                    form_title={copy.contactTitle}
                    source={"Dubai price tracker"}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DubaiPriceTracker;
