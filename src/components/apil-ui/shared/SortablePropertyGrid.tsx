"use client";

import {
  Fragment,
  useMemo,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import PropertySortDropdown from "./PropertySortDropdown";
import {
  applyPropertySortToParams,
  DEFAULT_PROPERTY_SORT,
  getPropertySortFromParams,
  type PropertySortValue,
} from "@/utils/propertySort";

export interface SortablePropertyItem {
  key: string;
  price?: number | string | null;
  addedOn?: string | null;
  id?: number | string | null;
  /** Server-rendered property card. */
  node: ReactNode;
}

interface SortablePropertyGridProps {
  locale?: "en" | "ar";
  items: SortablePropertyItem[];
  /**
   * Provide when the page forwards its URL query to the properties API
   * (e.g. /properties). Sorting then navigates and the server returns a fully
   * sorted result set across all pages.
   * When omitted, sorting is applied in place without touching the URL, so the
   * page URL, canonical, pagination and schema remain exactly as rendered.
   */
  serverSort?: {
    basePath: string;
    queryParams?: Record<string, string | number | undefined>;
  };
}

function toNumber(value: unknown) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function sortItems(items: SortablePropertyItem[], sort: PropertySortValue) {
  return [...items].sort((first, second) => {
    if (sort === "latest") {
      const firstDate = Date.parse(first.addedOn || "");
      const secondDate = Date.parse(second.addedOn || "");

      if (Number.isFinite(firstDate) && Number.isFinite(secondDate)) {
        return secondDate - firstDate;
      }

      return toNumber(second.id) - toNumber(first.id);
    }

    const difference = toNumber(first.price) - toNumber(second.price);
    return sort === "price-desc" ? -difference : difference;
  });
}

export default function SortablePropertyGrid({
  locale = "en",
  items,
  serverSort,
}: SortablePropertyGridProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const serverSortValue = serverSort
    ? getPropertySortFromParams(serverSort.queryParams)
    : DEFAULT_PROPERTY_SORT;
  const [localSort, setLocalSort] = useState<PropertySortValue>(
    DEFAULT_PROPERTY_SORT,
  );
  const activeSort = serverSort ? serverSortValue : localSort;

  const visibleItems = useMemo(() => {
    if (serverSort) return items;
    return sortItems(items, localSort);
  }, [items, localSort, serverSort]);

  function handleSortChange(nextSort: PropertySortValue) {
    if (!serverSort) {
      setLocalSort(nextSort);
      return;
    }

    const params = new URLSearchParams();

    Object.entries(serverSort.queryParams ?? {}).forEach(([key, value]) => {
      if (value !== undefined && String(value).trim()) {
        params.set(key, String(value));
      }
    });

    // A new sort always starts from the first page.
    params.delete("page");
    applyPropertySortToParams(params, nextSort);

    const query = params.toString();

    startTransition(() => {
      router.push(
        query ? `${serverSort.basePath}?${query}` : serverSort.basePath,
        {
          scroll: false,
        },
      );
    });
  }

  return (
    <>
      <div className="mb-5 flex justify-end md:mb-6">
        <PropertySortDropdown
          locale={locale}
          value={activeSort}
          onChange={handleSortChange}
          disabled={isPending}
        />
      </div>

      <div
        aria-busy={isPending}
        className={`grid grid-cols-1 gap-6 transition-opacity md:grid-cols-2 xl:grid-cols-3 ${
          isPending ? "opacity-60" : ""
        }`}
      >
        {visibleItems.map((item) => (
          <Fragment key={item.key}>{item.node}</Fragment>
        ))}
      </div>
    </>
  );
}
