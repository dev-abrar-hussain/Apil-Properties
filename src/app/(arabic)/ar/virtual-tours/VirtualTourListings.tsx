"use client";
import { useEffect, useState, useCallback } from "react";
// import axios from "@/axios/axiosInstance";
import { FetchAr } from "@/utils/fetchAr";
import t from "@/utils/translate";

import PropertyCard from "@/ar_components/PropertyCard";
import { useCurrency } from "@/context/CurrencyContext";
import { IProperty, IPropertyResponse } from "@/types/property";
import { getCategories } from "@/server/category";
import { useQuery } from "@tanstack/react-query";
import { ICategory } from "@/types/common";

interface VirtualTourListingsProps {
  initialProperties: IProperty[];
  showMoreBtn: boolean;
}

export default function VirtualTourListings({
  initialProperties,
  showMoreBtn,
}: VirtualTourListingsProps) {
  const [properties, setProperties] = useState<IProperty[]>(initialProperties);
  const [filter, setFilter] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [hasMore, setHasMore] = useState<boolean>(showMoreBtn);
  const { currency, unit, exchangeRates } = useCurrency();

  const {
    data: categories = [],
    isLoading: isLoadingCategories,
    error: errorCategories,
  } = useQuery({
    queryKey: ["Categories"],
    queryFn: getCategories,
  }) as { data: ICategory[]; isLoading: boolean; error: unknown };

  const fetchProperties = useCallback(
    async (page: number, reset: boolean = false, newFilter: number | null) => {
      if (isLoading) return;
      setIsLoading(true);

      try {
        const response = await FetchAr<IPropertyResponse>(
          `properties?360_view=1&per_page=6&page=${page}&${
            newFilter ? `filter[category_id]=${newFilter}&` : ""
          }`,
        );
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
    [], // 👈 yahan se isLoading hata do
  );

  const handleFilterChange = (newFilter: number | null) => {
    if (filter === newFilter) return;
    setFilter(newFilter);
    setCurrentPage(1);
    fetchProperties(1, true, newFilter);
  };

  const handleLoadMore = () => {
    if (!hasMore || isLoading) return;
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    fetchProperties(nextPage, false, filter);
  };

  // Adding fetchProperties and initialProperties.length to dependency array
  useEffect(() => {
    if (initialProperties.length === 0) {
      fetchProperties(1, true, filter);
    }
  }, [filter, fetchProperties, initialProperties.length]);

  return (
    <div className="pb-6 md:pb-20">
      <div className="flex flex-wrap justify-end custom-container pt-3 pb-4 items-center">
        <div className="flex flex-wrap gap-3 sm:gap-[10px] justify-center sm:justify-end m-0">
          {isLoadingCategories ? (
            <div className="animate-pulse flex space-x-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="h-8 w-24 bg-gray-300 rounded-md" />
              ))}
            </div>
          ) : errorCategories ? (
            <p className="text-red-500">حدث خطأ أثناء تحميل الفئات</p>
          ) : (
            categories.map((type) => (
              <button
                key={type.id}
                onClick={() => handleFilterChange(type.id)}
                className={`text-xs border rounded-md py-2 px-6 ${
                  filter === type.id
                    ? "text-primary border-primary"
                    : "text-[#999999] border-[#CCCCCC] hover:text-primary hover:border-primary"
                }`}
              >
                {type.name}
              </button>
            ))
          )}
          <button
            onClick={() => handleFilterChange(null)}
            className={`text-xs border rounded-md py-2 px-6 ${
              filter === null
                ? "text-primary border-primary"
                : "text-[#999999] border-[#CCCCCC] hover:text-primary hover:border-primary"
            }`}
          >
            All
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 custom-container">
        {properties.length === 0 && !isLoading && (
          <p className="text-[#999999]">لم يتم العثور على عقارات</p>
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
        <div className="flex justify-center py-6">
          <button
            onClick={handleLoadMore}
            className="bg-primary text-white py-2 px-6 rounded-md hover:bg-primary-dark shadow-md text-base"
            disabled={isLoading}
          >
            {isLoading
              ? t("explore_communities.loading")
              : t("explore_communities.load_more")}
          </button>
        </div>
      )}
    </div>
  );
}
