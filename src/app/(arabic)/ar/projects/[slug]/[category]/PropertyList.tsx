"use client";

import { useCallback, useEffect, useState } from "react";
import PropertyCard from "@/ar_components/PropertyCard";
import { useCurrency } from "@/context/CurrencyContext";
import { FetchAr } from "@/utils/fetchAr";
import type { IProperty, IPropertyResponse } from "@/types/property";

interface PropertyListProps {
  initialProperties: IProperty[];
  initialHasMoreProperties: boolean;
  queryBase: string;
}

export default function PropertyList({
  initialProperties,
  initialHasMoreProperties,
  queryBase,
}: PropertyListProps) {
  const [properties, setProperties] = useState(initialProperties);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMoreProperties, setHasMoreProperties] = useState(
    initialHasMoreProperties,
  );
  const { currency, unit, exchangeRates } = useCurrency();

  const fetchProperties = useCallback(
    async (page = 1) => {
      setIsLoading(true);

      try {
        const separator = queryBase.includes("?") ? "&" : "?";
        const res = await FetchAr<IPropertyResponse>(
          `${queryBase}${separator}page=${page}`,
        );

        setProperties((prev) => (page === 1 ? res.data : [...prev, ...res.data]));
        setHasMoreProperties(res.meta?.current_page < res.meta?.last_page);
      } catch (error) {
        console.error("Error fetching project category properties:", error);
      } finally {
        setIsLoading(false);
      }
    },
    [queryBase],
  );

  useEffect(() => {
    if (currentPage > 1) {
      fetchProperties(currentPage);
    }
  }, [currentPage, fetchProperties]);

  if (!properties.length) {
    return (
      <div className="flex min-h-[180px] items-center justify-center rounded-xl border border-gray-200 bg-gray-50 px-5 text-center">
        <p className="text-base text-gray-500">
          لا توجد عقارات متاحة لهذه الفئة حالياً.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-7 pb-10 sm:grid-cols-2 lg:grid-cols-3">
        {properties.map((property) => (
          <PropertyCard
            key={property.id || property.slug}
            property={property}
            currency={currency}
            unit={unit.toLowerCase() === "sq ft" ? "ft" : "m"}
            exchangeRates={exchangeRates}
          />
        ))}
      </div>

      {hasMoreProperties && (
        <div className="flex w-full items-center justify-center py-10">
          <button
            className="h-[50px] w-[200px] rounded-md bg-primary text-[16px] font-semibold leading-[20px] text-white shadow-md shadow-black/20 transition-all hover:bg-opacity-90 active:scale-95"
            onClick={() => {
              if (!isLoading) {
                setCurrentPage((prev) => prev + 1);
              }
            }}
            type="button"
          >
            {isLoading ? "جاري التحميل..." : "عرض المزيد+"}
          </button>
        </div>
      )}
    </>
  );
}
