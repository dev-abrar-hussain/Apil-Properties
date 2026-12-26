"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import PropertyCard from "@/ar_components/PropertyCard";
import { useCurrency } from "@/context/CurrencyContext";
import { IProperty, IPropertyResponse } from "@/types/property";
import { useQuery } from "@tanstack/react-query";
import { ICategory } from "@/types/common";
import Itemlist from "../schema/Itemlist";
import Product from "../schema/HouseProduct";
import { FetchAr } from "@/utils/fetchAr";
import BedroomPurposeTabs, {
  formatPurposeBedroomLabel,
  usePurposeBedrooms,
} from "@/components/apil-ui/shared/BedroomPurposeTabs";

interface HotDealsListingsProps {
  initialProperties: IProperty[];
  showMoreBtn: boolean;
}

export default function HotDealsListings({
  initialProperties,
  showMoreBtn,
}: HotDealsListingsProps) {
  const [properties, setProperties] = useState<IProperty[]>(initialProperties);
  const [categoryFilter, setCategoryFilter] = useState<number | null>(null);
  const [bedroomFilter, setBedroomFilter] = useState<string | null>(null);
  const {
    activePurposeId,
    setActivePurposeId,
    bedroomOptions,
    bedroomsLoading,
  } = usePurposeBedrooms("ar");
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isBedroomOpen, setIsBedroomOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(showMoreBtn);
  const { currency, unit, exchangeRates } = useCurrency();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsCategoryOpen(false);
        setIsBedroomOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const {
    data: categories = [],
    isLoading: isLoadingCategories,
    error: errorCategories,
  } = useQuery({
    queryKey: ["Categories", "ar"],
    queryFn: async () => {
      const response = await FetchAr<{ data: ICategory[] }>("categories");
      return response.data || [];
    },
  }) as { data: ICategory[]; isLoading: boolean; error: unknown };

  const fetchProperties = useCallback(
    async (
      page: number,
      reset: boolean = false,
      newCategory: number | null,
      newBedroom: string | null,
    ) => {
      if (isLoading) return;
      setIsLoading(true);

      try {
        let url = `properties?filter[hot_property]=true&per_page=6&page=${page}`;
        if (newCategory) {
          url += `&filter[category_id]=${newCategory}`;
        }
        if (newBedroom) {
          url += `&filter[bedroom_id]=${newBedroom}`;
        }

        const response = await FetchAr<IPropertyResponse>(url);
        const fetchedProperties = response.data || [];

        if (reset) {
          setProperties(fetchedProperties);
        } else {
          setProperties((prev) => [...prev, ...fetchedProperties]);
        }

        setHasMore(response.meta?.current_page < response.meta?.last_page);
      } catch (error) {
        console.error("Error fetching properties:", error);
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const handleCategoryChange = (newFilter: number | null) => {
    setIsCategoryOpen(false);
    if (categoryFilter === newFilter) return;
    setCategoryFilter(newFilter);
    setCurrentPage(1);
    fetchProperties(1, true, newFilter, bedroomFilter);
  };

  const handleBedroomChange = (newFilter: string | null) => {
    setIsBedroomOpen(false);
    if (bedroomFilter === newFilter) return;
    setBedroomFilter(newFilter);
    setCurrentPage(1);
    fetchProperties(1, true, categoryFilter, newFilter);
  };

  const handleLoadMore = () => {
    if (!hasMore || isLoading) return;
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    fetchProperties(nextPage, false, categoryFilter, bedroomFilter);
  };

  useEffect(() => {
    if (initialProperties.length === 0) {
      fetchProperties(1, true, categoryFilter, bedroomFilter);
    }
  }, [
    categoryFilter,
    bedroomFilter,
    fetchProperties,
    initialProperties.length,
  ]);

  const imageurl = process.env.NEXT_PUBLIC_IMG_URL;

  const itemlist = properties.map((property) => ({
    url: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/property-detail/${property.slug}`,
    name: property?.name || "اسم العقار",
    numberOfBathroomsTotal: property.no_of_bathroom || 0,
    image: `${imageurl}/${property?.images?.[0]?.url || "default-image.jpg"}`,
    latitude: property.latitude ? property.latitude.toString() : "0",
    longitude: property.longitude ? property.longitude.toString() : "0",
    floorSize: property.size_sq_ft ?? 0,
    numberOfRooms: property.bedroom ? parseInt(property.bedroom, 10) : 0,
    addressRegion: property.city || undefined,
    addressLocality: property.address || property.community_area || undefined,
    price: property.price ?? 0,
    pageurl: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/hot-deals`,
    pagetitle: "أفضل العروض",
    pagelat: "24.45255",
    pagelng: "25.5236",
    category: property.category || property.property_type,
    country: property.country,
  }));

  const hotDealsProperties = properties.map((property) => ({
    url: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/property-detail/${property.slug}`,
    name: property?.name || "اسم العقار",
    numberOfBathroomsTotal: property.no_of_bathroom || 0,
    image: `${imageurl}/${property?.images?.[0]?.url || "default-image.jpg"}`,
    latitude: property.latitude ? property.latitude.toString() : "0",
    longitude: property.longitude ? property.longitude.toString() : "0",
    floorSize: property.size_sq_ft ?? 0,
    numberOfRooms: property.bedroom ? parseInt(property.bedroom, 10) : 0,
    addressRegion: property.city || undefined,
    addressLocality: property.address || property.community_area || undefined,
    price: property.price ?? 0,
    pageurl: `${process.env.NEXT_PUBLIC_AR_BASE_URL}/hot-deals`,
    pagetitle: "عقارات دبي بأفضل العروض",
    category: property.category || "House",
    country: property.country,
    ratingValue: 4.5,
    reviewCount: 100,
    reviewRatingValue: 4.7,
    reviewAuthor: "Dana Al-Roumi",
    description: property.description || "عقار ضمن أفضل عروض دبي.",
  }));

  return (
    <div className="pb-6 md:pb-20">
      {properties.length > 0 && (
        <>
          <Itemlist properties={itemlist} />
          <Product properties={hotDealsProperties} />
        </>
      )}

      <div className="custom-container mt-[-100px] md:mt-[-50px] relative z-20 pt-3 pb-12">
        <div
          ref={dropdownRef}
          className="flex flex-col md:flex-row max-w-3xl mx-auto bg-white rounded-[30px] md:rounded-full p-2 md:p-3 shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-gray-100 items-center justify-between relative z-30"
        >
          <div className="flex-1 w-full relative px-2 py-2 md:py-0">
            <div
              className="w-full h-full min-h-[60px] flex flex-col justify-center bg-[#F8F9FA] border border-gray-200 hover:border-[#C5A542] hover:bg-white rounded-full px-6 py-2 cursor-pointer transition-all duration-300 group shadow-sm"
              onClick={() => {
                setIsCategoryOpen(!isCategoryOpen);
                setIsBedroomOpen(false);
              }}
            >
              <span className="block text-[11px] font-bold text-gray-900 uppercase tracking-widest mb-0.5 ml-1">
                نوع العقار
              </span>
              <div className="flex items-center justify-between ml-1">
                <span
                  className={`text-[15px] truncate ${
                    categoryFilter === null
                      ? "text-gray-500 font-medium"
                      : "text-primary font-bold"
                  }`}
                >
                  {categoryFilter === null
                    ? "اختر نوع العقار"
                    : categories.find((c) => c.id === categoryFilter)?.name ||
                      "اختر نوع العقار"}
                </span>
                <svg
                  className={`w-5 h-5 text-gray-400 group-hover:text-primary transition-transform ${
                    isCategoryOpen ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 9l-7 7-7-7"
                  ></path>
                </svg>
              </div>
            </div>

            {isCategoryOpen && (
              <div className="absolute top-[100%] left-0 md:left-4 w-full md:w-[280px] mt-2 bg-white border border-gray-100 rounded-[20px] shadow-2xl z-50 max-h-[350px] overflow-y-auto py-2">
                <div
                  className={`px-5 py-3 text-[15px] cursor-pointer hover:bg-gray-50 transition-colors ${
                    categoryFilter === null
                      ? "font-bold text-primary"
                      : "text-gray-700"
                  }`}
                  onClick={() => handleCategoryChange(null)}
                >
                  كل أنواع العقارات
                </div>
                {isLoadingCategories ? (
                  <div className="p-5 text-sm text-gray-500">
                    جاري التحميل...
                  </div>
                ) : errorCategories ? (
                  <div className="p-5 text-sm text-red-500">
                    حدث خطأ أثناء التحميل
                  </div>
                ) : (
                  categories.map((type) => (
                    <div
                      key={type.id}
                      className={`px-5 py-3 text-[15px] cursor-pointer hover:bg-gray-50 transition-colors ${
                        categoryFilter === type.id
                          ? "font-bold text-primary"
                          : "text-gray-700"
                      }`}
                      onClick={() => handleCategoryChange(type.id)}
                    >
                      {type.name}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="flex-1 w-full relative px-2 py-2 md:py-0">
            <div
              className="w-full h-full min-h-[60px] flex flex-col justify-center bg-[#F8F9FA] border border-gray-200 hover:border-[#C5A542] hover:bg-white rounded-full px-6 py-2 cursor-pointer transition-all duration-300 group shadow-sm"
              onClick={() => {
                setIsBedroomOpen(!isBedroomOpen);
                setIsCategoryOpen(false);
              }}
            >
              <span className="block text-[11px] font-bold text-gray-900 uppercase tracking-widest mb-0.5 ml-1">
                غرف النوم
              </span>
              <div className="flex items-center justify-between ml-1">
                <span
                  className={`text-[15px] truncate ${
                    bedroomFilter === null
                      ? "text-gray-500 font-medium"
                      : "text-primary font-bold"
                  }`}
                >
                  {bedroomFilter === null
                    ? "أي عدد من غرف النوم"
                    : bedroomOptions.find(
                          (bedroom) => bedroom.value === bedroomFilter,
                        )
                      ? formatPurposeBedroomLabel(
                          bedroomOptions.find(
                            (bedroom) => bedroom.value === bedroomFilter,
                          )!,
                          activePurposeId,
                          "ar",
                        )
                      : "أي عدد من غرف النوم"}
                </span>
                <svg
                  className={`w-5 h-5 text-gray-400 group-hover:text-primary transition-transform ${
                    isBedroomOpen ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 9l-7 7-7-7"
                  ></path>
                </svg>
              </div>
            </div>

            {isBedroomOpen && (
              <div className="absolute top-[100%] left-0 md:left-4 w-full md:w-[280px] mt-2 bg-white border border-gray-100 rounded-[20px] shadow-2xl z-50 max-h-[350px] overflow-y-auto py-2">
                <div className="px-2 pt-1">
                  <BedroomPurposeTabs
                    locale="ar"
                    value={activePurposeId}
                    onChange={(purposeId) => {
                      if (purposeId === activePurposeId) return;
                      setActivePurposeId(purposeId);
                      setBedroomFilter(null);
                      setCurrentPage(1);
                      void fetchProperties(1, true, categoryFilter, null);
                    }}
                  />
                </div>
                <div
                  className={`px-5 py-3 text-[15px] cursor-pointer hover:bg-gray-50 transition-colors ${
                    bedroomFilter === null
                      ? "font-bold text-primary"
                      : "text-gray-700"
                  }`}
                  onClick={() => handleBedroomChange(null)}
                >
                  أي عدد من غرف النوم
                </div>
                {bedroomsLoading ? (
                  <div className="px-5 py-3 text-sm text-gray-500">
                    جار تحميل غرف النوم...
                  </div>
                ) : (
                  bedroomOptions.map((bedroom) => (
                    <div
                      key={bedroom.id}
                      className={`px-5 py-3 text-[15px] cursor-pointer hover:bg-gray-50 transition-colors ${
                        bedroomFilter === bedroom.value
                          ? "font-bold text-primary"
                          : "text-gray-700"
                      }`}
                      onClick={() => handleBedroomChange(bedroom.value)}
                    >
                      {formatPurposeBedroomLabel(
                        bedroom,
                        activePurposeId,
                        "ar",
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="w-full md:w-auto px-2 pb-2 md:pb-0 md:px-0 flex justify-center md:justify-end md:ml-2 mt-auto mb-2">
            <button
              onClick={() => {
                setCurrentPage(1);
                fetchProperties(1, true, categoryFilter, bedroomFilter);
              }}
              className="bg-primary flex items-center justify-center w-full md:w-[56px] h-[48px] md:h-[56px] rounded-full shadow-lg shadow-primary/30 text-white cursor-pointer hover:bg-[#C5A542] hover:scale-105 transition-all duration-300"
              aria-label="البحث عن عقارات"
            >
              <svg
                className="w-5 h-5 md:w-6 md:h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.5"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                ></path>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 custom-container">
        {properties.length === 0 && !isLoading && (
          <div className="col-span-full py-16 flex flex-col items-center justify-center bg-gray-50 rounded-[30px] border border-gray-100 mt-4">
            <div className="w-20 h-20 mb-5 rounded-full bg-white flex items-center justify-center shadow-sm">
              <svg
                className="w-10 h-10 text-gray-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                ></path>
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              لا توجد عقارات
            </h3>
            <p className="text-gray-500 text-[15px]">
              جرّب تعديل الفلاتر للعثور على نتائج مناسبة.
            </p>
            {(categoryFilter !== null || bedroomFilter !== null) && (
              <button
                onClick={() => {
                  setCategoryFilter(null);
                  setBedroomFilter(null);
                  setCurrentPage(1);
                  fetchProperties(1, true, null, null);
                }}
                className="mt-6 text-[15px] font-semibold text-primary hover:underline"
              >
                مسح كل الفلاتر
              </button>
            )}
          </div>
        )}

        {properties.map((property) => (
          <PropertyCard
            key={property.id}
            property={property}
            currency={currency}
            unit={unit.toLowerCase() == "sq ft" ? "ft" : "m"}
            exchangeRates={exchangeRates}
          />
        ))}
      </div>

      {hasMore && (
        <div className="py-10 w-full flex justify-center items-center mt-6">
          <button
            className="w-[200px] h-[50px] bg-primary text-white text-[16px] font-semibold leading-[20px] rounded-md shadow-md shadow-black/20 transition-all hover:bg-opacity-90 active:scale-95 flex justify-center items-center gap-2"
            onClick={handleLoadMore}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                <span>جاري التحميل...</span>
              </>
            ) : (
              "عرض المزيد+"
            )}
          </button>
        </div>
      )}
    </div>
  );
}
