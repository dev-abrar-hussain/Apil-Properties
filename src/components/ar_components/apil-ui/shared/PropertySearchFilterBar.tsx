"use client";

import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import {
  buildPropertiesSaleHref,
  parsePropertyPriceRange,
  type PropertySearchTransaction,
} from "@/utils/apilPropertySearch";
import { fetchCountryScopedCommunities } from "@/utils/countryScopedFilterOptions";
import BedroomPurposeTabs, {
  usePurposeBedrooms,
} from "@/components/apil-ui/shared/BedroomPurposeTabs";

type SearchFilterStatus = "any" | "ready" | "offplan";

interface FilterOption {
  label: string;
  value: string;
  slug?: string;
  id?: number;
}

interface PropertySearchFilterBarProps {
  transactionType?: PropertySearchTransaction;
  defaultKeyword?: string;
  countrySlug?: string;
  citySlug?: string;
  defaultCity?: string;
  defaultCommunity?: string;
  defaultCommunitySlug?: string;
  defaultCategory?: string;
  defaultStatus?: SearchFilterStatus;
  defaultMinPrice?: string;
  defaultMaxPrice?: string;
}

const defaultCategoryOption: FilterOption = { label: "نوع العقار", value: "" };
const defaultStatusOption: FilterOption = { label: "أي حالة", value: "" };

const defaultStatusIdByValue: Record<SearchFilterStatus, string> = {
  any: "",
  ready: "1",
  offplan: "3",
};

function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "";
}

function getArabicApiUrl(path: string) {
  const separator = path.includes("?") ? "&" : "?";
  return `${path}${separator}locale=ar`;
}

function mapStatusOptions(items?: unknown): FilterOption[] {
  if (!Array.isArray(items)) return [];

  return items.reduce<FilterOption[]>((options, item) => {
    if (!item || typeof item !== "object") return options;

    const statusItem = item as {
      id?: number;
      name?: string | null;
    };
    const name = statusItem.name?.trim();

    if (!name || statusItem.id === undefined || statusItem.id === null) {
      return options;
    }

    options.push({
      label: name,
      value: String(statusItem.id),
      id: statusItem.id,
    });

    return options;
  }, []);
}

function mapCommunityOptions(items?: unknown): FilterOption[] {
  if (!Array.isArray(items)) return [];

  return items.reduce<FilterOption[]>((options, item) => {
    if (!item || typeof item !== "object") return options;

    const community = item as {
      id?: number;
      name?: string | null;
      slug?: string | null;
    };
    const name = community.name?.trim();
    const slug = community.slug?.trim();

    if (!name || !slug) return options;

    options.push({
      label: name,
      value: slug,
      slug,
      id: community.id,
    });

    return options;
  }, []);
}

function mapCategoryOptions(items?: unknown): FilterOption[] {
  if (!Array.isArray(items)) return [];

  return items.reduce<FilterOption[]>((options, item) => {
    if (!item || typeof item !== "object") return options;

    const categoryItem = item as {
      id?: number;
      name?: string | null;
      slug?: string | null;
    };
    const name = categoryItem.name?.trim();
    const slug = categoryItem.slug?.trim();

    if (!name || !slug) return options;

    options.push({
      label: name,
      value: slug,
      slug,
      id: categoryItem.id,
    });

    return options;
  }, []);
}

function getDefaultCategoryValue(
  categorySlug: string | undefined,
  options: FilterOption[],
) {
  if (!categorySlug) return "";

  const match = options.find((option) => {
    return (option.slug || option.value).trim() === categorySlug.trim();
  });

  return match?.value || "";
}

function getDefaultStatusValue(
  defaultStatus: SearchFilterStatus,
  options: FilterOption[],
) {
  const fallbackStatusId = defaultStatusIdByValue[defaultStatus];

  if (!fallbackStatusId) return "";

  return options.some((option) => option.value === fallbackStatusId)
    ? fallbackStatusId
    : fallbackStatusId;
}

export default function PropertySearchFilterBar({
  transactionType,
  defaultKeyword,
  countrySlug,
  citySlug,
  defaultCity,
  defaultCommunity,
  defaultCommunitySlug,
  defaultCategory,
  defaultStatus = "any",
  defaultMinPrice,
  defaultMaxPrice,
}: PropertySearchFilterBarProps) {
  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const categoryDropdownRef = useRef<HTMLDivElement>(null);
  const bedroomDropdownRef = useRef<HTMLDivElement>(null);
  const statusDropdownRef = useRef<HTMLDivElement>(null);
  const priceDropdownRef = useRef<HTMLDivElement>(null);

  const [keyword, setKeyword] = useState(defaultKeyword || defaultCity || "");
  const [communityQuery, setCommunityQuery] = useState(defaultCommunity || "");
  const [selectedCommunity, setSelectedCommunity] =
    useState<FilterOption | null>(
      defaultCommunitySlug
        ? {
            label: defaultCommunity || defaultCommunitySlug,
            value: defaultCommunitySlug,
            slug: defaultCommunitySlug,
          }
        : null,
    );
  const [communityOptions, setCommunityOptions] = useState<FilterOption[]>([]);
  const [communitiesLoading, setCommunitiesLoading] = useState(false);
  const [isCommunityOpen, setIsCommunityOpen] = useState(false);
  const [categoryOptions, setCategoryOptions] = useState<FilterOption[]>([
    defaultCategoryOption,
  ]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [category, setCategory] = useState(defaultCategory?.trim() || "");
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [bedroom, setBedroom] = useState("");
  const {
    activePurposeId,
    setActivePurposeId,
    bedroomOptions,
    bedroomsLoading,
  } = usePurposeBedrooms("ar");
  const [isBedroomOpen, setIsBedroomOpen] = useState(false);
  const [status, setStatus] = useState(defaultStatusIdByValue[defaultStatus]);
  const [statusOptions, setStatusOptions] = useState<FilterOption[]>([
    defaultStatusOption,
  ]);
  const [statusesLoading, setStatusesLoading] = useState(false);
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [minPrice, setMinPrice] = useState(defaultMinPrice || "");
  const [maxPrice, setMaxPrice] = useState(defaultMaxPrice || "");
  const [isPriceOpen, setIsPriceOpen] = useState(false);

  useEffect(() => {
    if (defaultMinPrice || defaultMaxPrice || typeof window === "undefined")
      return;

    const priceRange = new URLSearchParams(window.location.search).get(
      "filter[price]",
    );
    const parsed = parsePropertyPriceRange(priceRange);
    setMinPrice(parsed.min);
    setMaxPrice(parsed.max);
  }, [defaultMaxPrice, defaultMinPrice]);

  useEffect(() => {
    const controller = new AbortController();
    const baseUrl = getApiBaseUrl();

    if (!baseUrl) return undefined;

    const timeout = window.setTimeout(async () => {
      setCommunitiesLoading(true);

      try {
        const communities = await fetchCountryScopedCommunities({
          apiBaseUrl: baseUrl,
          countrySlug,
          citySlug,
          query: communityQuery,
          locale: "ar",
          signal: controller.signal,
        });
        const options = mapCommunityOptions(communities);

        setCommunityOptions(options);

        if (!selectedCommunity && defaultCommunity) {
          const defaultMatch = options.find(
            (option) =>
              option.label.toLowerCase() === defaultCommunity.toLowerCase(),
          );

          if (defaultMatch) {
            setSelectedCommunity(defaultMatch);
            setCommunityQuery(defaultMatch.label);
          }
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Error fetching communities:", error);
          setCommunityOptions([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setCommunitiesLoading(false);
        }
      }
    }, 250);

    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [
    citySlug,
    communityQuery,
    countrySlug,
    defaultCommunity,
    selectedCommunity,
  ]);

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
        const options = [
          defaultCategoryOption,
          ...mapCategoryOptions(data.data),
        ];

        setCategoryOptions(options);

        if (defaultCategory) {
          setCategory(getDefaultCategoryValue(defaultCategory, options));
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Error fetching property categories:", error);
          setCategoryOptions([defaultCategoryOption]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setCategoriesLoading(false);
        }
      }
    }

    fetchCategories();

    return () => controller.abort();
  }, [defaultCategory]);

  useEffect(() => {
    const controller = new AbortController();
    const baseUrl = getApiBaseUrl();

    if (!baseUrl) return undefined;

    async function fetchStatuses() {
      setStatusesLoading(true);

      try {
        const response = await fetch(
          `${baseUrl}/${getArabicApiUrl("status")}`,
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
        const options = [defaultStatusOption, ...mapStatusOptions(data.data)];

        setStatusOptions(options);
        setStatus(getDefaultStatusValue(defaultStatus, options));
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Error fetching statuses:", error);
          setStatusOptions([defaultStatusOption]);
          setStatus(defaultStatusIdByValue[defaultStatus]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setStatusesLoading(false);
        }
      }
    }

    fetchStatuses();

    return () => controller.abort();
  }, [defaultStatus]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;

      if (wrapperRef.current && !wrapperRef.current.contains(target)) {
        setIsCommunityOpen(false);
      }

      if (
        bedroomDropdownRef.current &&
        !bedroomDropdownRef.current.contains(target)
      ) {
        setIsBedroomOpen(false);
      }

      if (
        categoryDropdownRef.current &&
        !categoryDropdownRef.current.contains(target)
      ) {
        setIsCategoryOpen(false);
      }

      if (
        statusDropdownRef.current &&
        !statusDropdownRef.current.contains(target)
      ) {
        setIsStatusOpen(false);
      }

      if (
        priceDropdownRef.current &&
        !priceDropdownRef.current.contains(target)
      ) {
        setIsPriceOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedBedroomLabel = bedroom
    ? bedroomOptions.find((option) => option.value === bedroom)?.label
    : "";
  const selectedCategoryLabel =
    categoryOptions.find((option) => option.value === category)?.label ||
    defaultCategoryOption.label;
  const selectedStatusLabel =
    statusOptions.find((option) => option.value === status)?.label ||
    defaultStatusOption.label;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const combinedSearch = selectedCommunity
      ? keyword.trim()
      : communityQuery.trim() || keyword.trim();

    router.push(
      buildPropertiesSaleHref({
        transactionType,
        keyword: combinedSearch,
        countrySlug,
        citySlug,
        communitySlug: selectedCommunity?.slug || selectedCommunity?.value,
        communityId: selectedCommunity?.id,
        categorySlug:
          categoryOptions.find((option) => option.value === category)?.slug ||
          category ||
          undefined,
        bedroomId: bedroom || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        statusId: status || undefined,
        locale: "ar",
      }),
    );
  };

  return (
    <section className="custom-container relative z-[60] -mt-7 px-4 pb-5 md:-mt-9 md:pb-6">
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-2 gap-2 rounded-[16px] border border-[#E4E4E4] bg-white p-2 shadow-[0px_16px_34px_#00000014] md:grid-cols-4 md:items-center xl:grid-cols-[minmax(200px,1.25fr)_repeat(5,minmax(125px,1fr))_auto]"
      >
        <input
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          className="col-span-2 h-[54px] rounded-[10px] border border-[#DFDFDF] bg-white px-4 text-base font-semibold text-[#1B1B1B] outline-none transition placeholder:text-[#8A8F9C] focus:border-primary xl:col-span-1"
          aria-label="كلمة البحث"
          placeholder="ابحث بالكلمة أو المدينة أو المشروع"
          type="search"
        />

        <div ref={wrapperRef} className="relative">
          <input
            value={communityQuery}
            onChange={(event) => {
              setCommunityQuery(event.target.value);
              setSelectedCommunity(null);
              setIsCommunityOpen(true);
            }}
            onFocus={() => setIsCommunityOpen(true)}
            className="h-[54px] w-full rounded-[10px] border border-[#DFDFDF] bg-white px-4 pr-10 text-base font-semibold text-[#1B1B1B] outline-none transition placeholder:text-[#8A8F9C] focus:border-primary"
            aria-autocomplete="list"
            aria-expanded={isCommunityOpen}
            aria-label="ابحث واختر المجتمع"
            placeholder="كل المجتمعات"
            type="search"
          />

          {communityQuery || selectedCommunity ? (
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xl leading-none text-[#8A8F9C] transition hover:text-[#1B1B1B]"
              aria-label="مسح المجتمع المحدد"
              onClick={() => {
                setCommunityQuery("");
                setSelectedCommunity(null);
                setIsCommunityOpen(true);
              }}
            >
              x
            </button>
          ) : null}

          {isCommunityOpen ? (
            <div className="absolute left-0 top-[calc(100%+6px)] z-50 max-h-72 w-full overflow-y-auto rounded-[10px] border border-[#DFDFDF] bg-white py-2 shadow-[0px_16px_34px_#00000014]">
              <button
                type="button"
                className="block w-full px-4 py-3 text-left text-sm font-semibold text-[#1B1B1B] transition hover:bg-[#F6F7FA]"
                onClick={() => {
                  setCommunityQuery("");
                  setSelectedCommunity(null);
                  setIsCommunityOpen(false);
                }}
              >
                كل المجتمعات
              </button>

              {communitiesLoading ? (
                <div className="px-4 py-3 text-sm font-medium text-[#8A8F9C]">
                  جار تحميل المجتمعات...
                </div>
              ) : communityOptions.length ? (
                communityOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className="block w-full px-4 py-3 text-left text-sm font-semibold text-[#1B1B1B] transition hover:bg-[#F6F7FA]"
                    onClick={() => {
                      setSelectedCommunity(option);
                      setCommunityQuery(option.label);
                      setIsCommunityOpen(false);
                    }}
                  >
                    {option.label}
                  </button>
                ))
              ) : (
                <div className="px-4 py-3 text-sm font-medium text-[#8A8F9C]">
                  لم يتم العثور على مجتمعات
                </div>
              )}
            </div>
          ) : null}
        </div>

        <div ref={categoryDropdownRef} className="relative">
          <button
            type="button"
            className="flex h-[54px] w-full items-center justify-between gap-3 rounded-[10px] border border-[#DFDFDF] bg-white px-4 text-left text-base font-semibold text-[#1B1B1B] outline-none transition hover:border-primary focus:border-primary disabled:cursor-not-allowed disabled:text-[#8A8F9C]"
            aria-label="اختر نوع العقار"
            aria-expanded={isCategoryOpen}
            disabled={categoriesLoading && categoryOptions.length <= 1}
            onClick={() => setIsCategoryOpen((open) => !open)}
          >
            <span className="truncate">
              {categoriesLoading && categoryOptions.length <= 1
                ? "جار تحميل أنواع العقارات"
                : selectedCategoryLabel}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`h-4 w-4 flex-shrink-0 text-[#8A8F9C] transition ${
                isCategoryOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {isCategoryOpen ? (
            <div className="absolute left-0 top-[calc(100%+6px)] z-[90] max-h-60 w-full overflow-y-auto rounded-[10px] border border-[#DFDFDF] bg-white py-1 shadow-[0px_16px_34px_#00000014]">
              {categoryOptions.map((option) => (
                <button
                  key={option.value || option.label}
                  type="button"
                  className={`block w-full px-4 py-2.5 text-left text-sm font-semibold transition hover:bg-[#F6F7FA] ${
                    category === option.value
                      ? "text-primary"
                      : "text-[#1B1B1B]"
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
          <button
            type="button"
            className="flex h-[54px] w-full items-center justify-between gap-3 rounded-[10px] border border-[#DFDFDF] bg-white px-4 text-left text-base font-semibold text-[#1B1B1B] outline-none transition hover:border-primary focus:border-primary disabled:cursor-not-allowed disabled:text-[#8A8F9C]"
            aria-label="اختر عدد غرف النوم"
            aria-expanded={isBedroomOpen}
            disabled={bedroomsLoading && !bedroomOptions.length}
            onClick={() => setIsBedroomOpen((open) => !open)}
          >
            <span className="truncate">
              {selectedBedroomLabel
                ? activePurposeId === 1
                  ? `${selectedBedroomLabel} غرفة نوم`
                  : selectedBedroomLabel
                : bedroomsLoading && !bedroomOptions.length
                  ? "جار تحميل غرف النوم"
                  : "غرف النوم"}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`h-4 w-4 flex-shrink-0 text-[#8A8F9C] transition ${
                isBedroomOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {isBedroomOpen ? (
            <div className="absolute left-0 top-[calc(100%+6px)] z-[90] max-h-72 w-full min-w-[260px] overflow-y-auto rounded-[10px] border border-[#DFDFDF] bg-white p-2 shadow-[0px_16px_34px_#00000014]">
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
                className={`block w-full px-4 py-2.5 text-left text-sm font-semibold transition hover:bg-[#F6F7FA] ${
                  bedroom ? "text-[#1B1B1B]" : "text-primary"
                }`}
                onClick={() => {
                  setBedroom("");
                  setIsBedroomOpen(false);
                }}
              >
                أي عدد من غرف النوم
              </button>

              {bedroomsLoading ? (
                <p className="px-4 py-2.5 text-sm font-medium text-[#8A8F9C]">
                  جار تحميل غرف النوم...
                </p>
              ) : (
                bedroomOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`block w-full px-4 py-2.5 text-right text-sm font-semibold transition hover:bg-[#F6F7FA] ${
                      bedroom === option.value
                        ? "text-primary"
                        : "text-[#1B1B1B]"
                    }`}
                    onClick={() => {
                      setBedroom((current) =>
                        current === option.value ? "" : option.value,
                      );
                      setIsBedroomOpen(false);
                    }}
                  >
                    {activePurposeId === 1
                      ? `${option.label} غرفة نوم`
                      : option.label}
                  </button>
                ))
              )}
            </div>
          ) : null}
        </div>

        <div ref={statusDropdownRef} className="relative">
          <button
            type="button"
            className="flex h-[54px] w-full items-center justify-between gap-3 rounded-[10px] border border-[#DFDFDF] bg-white px-4 text-left text-base font-semibold text-[#1B1B1B] outline-none transition hover:border-primary focus:border-primary disabled:cursor-not-allowed disabled:text-[#8A8F9C]"
            aria-label="اختر الحالة"
            aria-expanded={isStatusOpen}
            disabled={statusesLoading && statusOptions.length <= 1}
            onClick={() => setIsStatusOpen((open) => !open)}
          >
            <span className="truncate">
              {statusesLoading && statusOptions.length <= 1
                ? "جار تحميل الحالات"
                : selectedStatusLabel}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`h-4 w-4 flex-shrink-0 text-[#8A8F9C] transition ${
                isStatusOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {isStatusOpen ? (
            <div className="absolute left-0 top-[calc(100%+6px)] z-[90] max-h-60 w-full overflow-y-auto rounded-[10px] border border-[#DFDFDF] bg-white py-1 shadow-[0px_16px_34px_#00000014]">
              {statusOptions.map((option) => (
                <button
                  key={option.value || option.label}
                  type="button"
                  className={`block w-full px-4 py-2.5 text-left text-sm font-semibold transition hover:bg-[#F6F7FA] ${
                    status === option.value ? "text-primary" : "text-[#1B1B1B]"
                  }`}
                  onClick={() => {
                    setStatus(option.value);
                    setIsStatusOpen(false);
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div ref={priceDropdownRef} className="relative">
          <button
            type="button"
            className="flex h-[54px] w-full items-center justify-between gap-3 rounded-[10px] border border-[#DFDFDF] bg-white px-4 text-right text-base font-semibold text-[#1B1B1B] outline-none transition hover:border-primary focus:border-primary"
            aria-label="اختر نطاق السعر"
            aria-expanded={isPriceOpen}
            onClick={() => setIsPriceOpen((open) => !open)}
          >
            <span className="truncate">
              {minPrice || maxPrice
                ? `${minPrice || "الأدنى"} - ${maxPrice || "الأقصى"}`
                : "نطاق السعر"}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`h-4 w-4 flex-shrink-0 text-[#8A8F9C] transition ${
                isPriceOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {isPriceOpen ? (
            <div className="absolute end-0 top-[calc(100%+6px)] z-[90] w-[min(340px,calc(100vw-2rem))] rounded-[10px] border border-[#DFDFDF] bg-white p-4 shadow-[0px_16px_34px_#00000014]">
              <p className="mb-3 text-sm font-semibold text-[#1B1B1B]">
                نطاق السعر
              </p>
              <div className="grid grid-cols-2 gap-3" dir="ltr">
                <input
                  type="number"
                  min="0"
                  inputMode="numeric"
                  value={minPrice}
                  onChange={(event) => setMinPrice(event.target.value)}
                  aria-label="الحد الأدنى للسعر"
                  placeholder="أدنى سعر"
                  className="h-[44px] w-full rounded-lg border border-[#DFDFDF] bg-white px-3 text-right text-sm text-[#1B1B1B] outline-none focus:border-primary"
                />
                <input
                  type="number"
                  min="0"
                  inputMode="numeric"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                  aria-label="الحد الأقصى للسعر"
                  placeholder="أقصى سعر"
                  className="h-[44px] w-full rounded-lg border border-[#DFDFDF] bg-white px-3 text-right text-sm text-[#1B1B1B] outline-none focus:border-primary"
                />
              </div>
            </div>
          ) : null}
        </div>

        <button
          type="submit"
          className="col-span-2 h-[54px] rounded-[10px] bg-primary px-7 text-base font-bold text-white transition hover:bg-secondary md:col-span-1"
        >
          بحث
        </button>
      </form>
    </section>
  );
}
