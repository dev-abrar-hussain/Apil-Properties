"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { decodeHtmlEntities } from "@/utils/htmlEntities";
import BedroomPurposeTabs, {
  usePurposeBedrooms,
} from "@/components/apil-ui/shared/BedroomPurposeTabs";

interface CountryHeroSectionProps {
  countrySlug?: string;
  countryName: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  tabs: string[];
}

type HeroSearchMode = "buy" | "resale" | "rent" | "offplan";

interface CategoryOption {
  label: string;
  value: string;
}

const modeByTab: Record<string, HeroSearchMode> = {
  buy: "buy",
  sale: "buy",
  resale: "resale",
  rent: "rent",
  "off plan": "offplan",
  offplan: "offplan",
  "off-plan": "offplan",
  شراء: "buy",
  "إعادة البيع": "resale",
  إيجار: "rent",
  "على الخارطة": "offplan",
};

const searchConfigByMode: Record<
  HeroSearchMode,
  {
    action: string;
    propertyTypeId: string;
    statusId?: string;
  }
> = {
  buy: {
    action: "/ar/properties",
    propertyTypeId: "2",
  },
  resale: {
    action: "/ar/properties",
    propertyTypeId: "5",
  },
  rent: {
    action: "/ar/properties",
    propertyTypeId: "3",
  },
  offplan: {
    action: "/ar/properties",
    propertyTypeId: "2",
    statusId: "3",
  },
};

function getModeFromTab(tab: string) {
  return modeByTab[tab.trim().toLowerCase()] || "buy";
}

function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "";
}

function getArabicApiUrl(path: string) {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}locale=ar`;
}

function mapCategoryOptions(items?: unknown): CategoryOption[] {
  if (!Array.isArray(items)) return [];

  return items.reduce<CategoryOption[]>((options, item) => {
    if (!item || typeof item !== "object") return options;

    const category = item as {
      id?: number;
      name?: string | null;
    };
    const name = category.name?.trim();

    if (!name || category.id === undefined || category.id === null) {
      return options;
    }

    options.push({
      label: name,
      value: String(category.id),
    });

    return options;
  }, []);
}

export default function CountryHeroSection({
  countrySlug,
  countryName,
  title,
  description,
  image,
  imageAlt,
  tabs,
}: CountryHeroSectionProps) {
  const cleanCountryName = decodeHtmlEntities(countryName);
  const cleanTitle = decodeHtmlEntities(title);
  const cleanDescription = decodeHtmlEntities(description);
  const cleanImageAlt = decodeHtmlEntities(imageAlt);
  const labels = {
    realEstate: `عقارات ${cleanCountryName}`,
    searchPlaceholder: "ابحث حسب المدينة أو المجتمع أو المشروع",
    selectPropertyType: "اختر الفئة",
    propertyType: "الفئات",
    loadingPropertyTypes: "جار تحميل الفئات",
    selectBedrooms: "اختر غرف النوم",
    bedrooms: "غرف النوم",
    loadingBedrooms: "جار تحميل غرف النوم",
    bedroomSuffix: "غرفة نوم",
    search: "بحث",
  };
  const tabLabels: Record<string, string> = {
    buy: "شراء",
    sale: "شراء",
    resale: "إعادة البيع",
    rent: "إيجار",
    "off plan": "على الخارطة",
    offplan: "على الخارطة",
    "off-plan": "على الخارطة",
    شراء: "شراء",
    "إعادة البيع": "إعادة البيع",
    إيجار: "إيجار",
    "على الخارطة": "على الخارطة",
  };
  const [activeMode, setActiveMode] = useState<HeroSearchMode>(
    getModeFromTab(tabs[0] || "Buy"),
  );
  const categoryDropdownRef = useRef<HTMLDivElement>(null);
  const bedroomDropdownRef = useRef<HTMLDivElement>(null);
  const [category, setCategory] = useState("");
  const [categoryOptions, setCategoryOptions] = useState<CategoryOption[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [bedroom, setBedroom] = useState("");
  const {
    activePurposeId,
    setActivePurposeId,
    bedroomOptions,
    bedroomsLoading,
  } = usePurposeBedrooms("ar");
  const [isBedroomOpen, setIsBedroomOpen] = useState(false);
  const searchConfig = useMemo(
    () => searchConfigByMode[activeMode],
    [activeMode],
  );

  useEffect(() => {
    const controller = new AbortController();
    const baseUrl = getApiBaseUrl();

    if (!baseUrl) return undefined;

    async function fetchCategories() {
      setCategoriesLoading(true);

      try {
        const response = await fetch(
          `${baseUrl}/${getArabicApiUrl("categories?per_page=500")}`,
          {
            cache: "no-store",
            headers: { "Content-Type": "application/json" },
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const data = (await response.json()) as { data?: unknown };
        setCategoryOptions(mapCategoryOptions(data.data));
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Error fetching property categories:", error);
          setCategoryOptions([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setCategoriesLoading(false);
        }
      }
    }

    fetchCategories();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        bedroomDropdownRef.current &&
        !bedroomDropdownRef.current.contains(event.target as Node)
      ) {
        setIsBedroomOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        categoryDropdownRef.current &&
        !categoryDropdownRef.current.contains(event.target as Node)
      ) {
        setIsCategoryOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedCategoryLabel = category
    ? categoryOptions.find((option) => option.value === category)?.label
    : "";

  const selectedBedroomLabel = bedroom
    ? bedroomOptions.find((option) => option.value === bedroom)?.label
    : "";

  return (
    <section className="custom-container px-4 pt-4 md:pt-6">
      <div className="relative min-h-[420px] overflow-visible rounded-[20px] bg-secondary shadow-[0px_8px_18px_#0000001F] md:min-h-[460px]">
        <div className="absolute inset-0 overflow-hidden rounded-[20px]">
          <Image
            src={image}
            alt={cleanImageAlt}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 1400px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-secondary/95 via-secondary/65 to-secondary/20" />
        </div>

        <div className="relative z-10 flex min-h-[420px] flex-col justify-end px-5 pb-5 pt-12 md:min-h-[460px] md:px-10 md:pb-8">
          <div className="w-full pb-8 text-white md:max-w-[65%] md:pb-10 xl:max-w-[62%]">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.08em] text-primary">
              {labels.realEstate}
            </p>
            <h1 className="break-words text-[34px] font-bold leading-[42px] md:text-[54px] md:leading-[62px]">
              {cleanTitle}
            </h1>
            {cleanDescription ? (
              <p className="mt-4 text-[15px] leading-[24px] text-white/90 md:text-[18px] md:leading-[28px]">
                {cleanDescription}
              </p>
            ) : null}
          </div>

          <div className="relative z-30 w-full max-w-[1080px] drop-shadow-[0_16px_45px_rgba(0,0,0,0.22)]">
            <div className="inline-flex max-w-full gap-1 rounded-t-[14px] bg-white p-2 pb-0">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveMode(getModeFromTab(tab))}
                  className={`h-10 rounded-lg px-5 text-sm font-bold transition ${
                    getModeFromTab(tab) === activeMode
                      ? "bg-secondary text-white"
                      : "bg-[#F7F7F7] text-text hover:bg-sec_bg"
                  }`}
                >
                  {tabLabels[tab.trim().toLowerCase()] ||
                    decodeHtmlEntities(tab)}
                </button>
              ))}
            </div>

            <form
              action={searchConfig.action}
              method="get"
              className="grid grid-cols-2 gap-2 rounded-b-[14px] rounded-tl-[14px] bg-white p-2 md:grid-cols-[minmax(220px,1fr)_180px_160px_150px]"
            >
              <input
                name="filter[property_type_ids]"
                type="hidden"
                value={
                  String(searchConfig.propertyTypeId) === "2"
                    ? "2,5"
                    : searchConfig.propertyTypeId
                }
              />
              {countrySlug?.trim() ? (
                <input
                  name="filter[country_slug]"
                  type="hidden"
                  value={countrySlug.trim()}
                />
              ) : null}
              {searchConfig.statusId ? (
                <input
                  name="filter[status_id]"
                  type="hidden"
                  value={searchConfig.statusId}
                />
              ) : null}
              <input
                name="filter[combined_search]"
                type="search"
                placeholder={labels.searchPlaceholder}
                className="col-span-2 h-12 rounded-lg border border-[#DFDFDF] bg-white px-4 text-sm text-text outline-none focus:border-primary md:col-span-1"
              />
              <div ref={categoryDropdownRef} className="relative">
                <input
                  name="filter[category_id]"
                  type="hidden"
                  value={category}
                />
                <button
                  type="button"
                  className="flex h-12 w-full items-center justify-between gap-3 rounded-lg border border-[#DFDFDF] bg-white px-4 text-left text-sm text-text outline-none transition hover:border-primary focus:border-primary disabled:cursor-not-allowed disabled:text-[#8A8F9C]"
                  aria-label={labels.selectPropertyType}
                  aria-expanded={isCategoryOpen}
                  disabled={categoriesLoading && !categoryOptions.length}
                  onClick={() => setIsCategoryOpen((open) => !open)}
                >
                  <span className="truncate">
                    {selectedCategoryLabel ||
                      (categoriesLoading && !categoryOptions.length
                        ? labels.loadingPropertyTypes
                        : labels.propertyType)}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-4 w-4 flex-shrink-0 text-[#8A8F9C] transition ${
                      isCategoryOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isCategoryOpen ? (
                  <div className="absolute left-0 top-[calc(100%+6px)] z-[80] max-h-60 w-full overflow-y-auto rounded-lg border border-[#DFDFDF] bg-white py-1 shadow-[0px_16px_34px_#00000014]">
                    <button
                      type="button"
                      className={`block w-full px-4 py-2.5 text-left text-sm font-semibold transition hover:bg-[#F6F7FA] ${
                        category ? "text-text" : "text-primary"
                      }`}
                      onClick={() => {
                        setCategory("");
                        setIsCategoryOpen(false);
                      }}
                    >
                      {labels.propertyType}
                    </button>

                    {categoryOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        className={`block w-full px-4 py-2.5 text-left text-sm font-semibold transition hover:bg-[#F6F7FA] ${
                          category === option.value
                            ? "text-primary"
                            : "text-text"
                        }`}
                        onClick={() => {
                          setCategory(option.value);
                          setIsCategoryOpen(false);
                        }}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              <div ref={bedroomDropdownRef} className="relative">
                <input
                  name="filter[bedroom_id]"
                  type="hidden"
                  value={bedroom}
                />
                <button
                  type="button"
                  className="flex h-12 w-full items-center justify-between gap-3 rounded-lg border border-[#DFDFDF] bg-white px-4 text-left text-sm text-text outline-none transition hover:border-primary focus:border-primary disabled:cursor-not-allowed disabled:text-[#8A8F9C]"
                  aria-label={labels.selectBedrooms}
                  aria-expanded={isBedroomOpen}
                  disabled={bedroomsLoading && !bedroomOptions.length}
                  onClick={() => setIsBedroomOpen((open) => !open)}
                >
                  <span className="truncate">
                    {selectedBedroomLabel
                      ? activePurposeId === 1
                        ? `${selectedBedroomLabel} ${labels.bedroomSuffix}`
                        : selectedBedroomLabel
                      : bedroomsLoading && !bedroomOptions.length
                        ? labels.loadingBedrooms
                        : labels.bedrooms}
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-4 w-4 flex-shrink-0 text-[#8A8F9C] transition ${
                      isBedroomOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isBedroomOpen ? (
                  <div className="absolute left-0 top-[calc(100%+6px)] z-[80] max-h-72 w-full min-w-[260px] overflow-y-auto rounded-lg border border-[#DFDFDF] bg-white p-2 shadow-[0px_16px_34px_#00000014]">
                    <BedroomPurposeTabs
                      locale="ar"
                      value={activePurposeId}
                      onChange={(purposeId) => {
                        setActivePurposeId(purposeId);
                        setBedroom("");
                      }}
                    />
                    <button
                      type="button"
                      className={`block w-full px-4 py-2 text-left text-sm font-semibold transition hover:bg-[#F6F7FA] ${
                        bedroom ? "text-text" : "text-primary"
                      }`}
                      onClick={() => {
                        setBedroom("");
                        setIsBedroomOpen(false);
                      }}
                    >
                      {labels.bedrooms}
                    </button>

                    {bedroomsLoading ? (
                      <p className="px-4 py-2 text-right text-sm font-medium text-[#8A8F9C]">
                        {labels.loadingBedrooms}
                      </p>
                    ) : (
                      bedroomOptions.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          className={`block w-full px-4 py-2 text-right text-sm font-semibold transition hover:bg-[#F6F7FA] ${
                            bedroom === option.value
                              ? "text-primary"
                              : "text-text"
                          }`}
                          onClick={() => {
                            setBedroom((current) =>
                              current === option.value ? "" : option.value,
                            );
                            setIsBedroomOpen(false);
                          }}
                        >
                          {activePurposeId === 1
                            ? `${option.label} ${labels.bedroomSuffix}`
                            : option.label}
                        </button>
                      ))
                    )}
                  </div>
                ) : null}
              </div>
              <button
                type="submit"
                className="col-span-2 h-12 rounded-lg bg-primary px-6 text-sm font-bold text-white transition hover:bg-secondary md:col-span-1"
              >
                {labels.search}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
