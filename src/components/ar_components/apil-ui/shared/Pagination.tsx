"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { toArabicDigits } from "@/utils/arabicFormat";

interface PaginationProps {
  currentPage: number;
  lastPage: number;
  basePath: string;
  queryParams?: Record<string, string | number | undefined>;
  navigationMode?: "client" | "document";
}

function getPageItems(currentPage: number, lastPage: number) {
  const pages: Array<number | "ellipsis"> = [];

  if (lastPage <= 7) {
    for (let page = 1; page <= lastPage; page += 1) {
      pages.push(page);
    }

    return pages;
  }

  pages.push(1);

  if (currentPage <= 4) {
    pages.push(2, 3, 4, 5, "ellipsis", lastPage);
    return pages;
  }

  if (currentPage >= lastPage - 3) {
    pages.push(
      "ellipsis",
      lastPage - 4,
      lastPage - 3,
      lastPage - 2,
      lastPage - 1,
      lastPage,
    );
    return pages;
  }

  pages.push("ellipsis", currentPage - 1, currentPage, currentPage + 1);
  pages.push("ellipsis", lastPage);

  return pages;
}

function getPageHref(
  basePath: string,
  page: number,
  queryParams?: Record<string, string | number | undefined>,
) {
  const targetBasePath =
    basePath.startsWith("/ar/") || basePath === "/ar"
      ? basePath
      : `/ar${basePath.startsWith("/") ? "" : "/"}${basePath}`;

  const params = new URLSearchParams();

  Object.entries(queryParams ?? {}).forEach(([key, value]) => {
    if (value !== undefined && String(value).trim()) {
      params.set(key, String(value));
    }
  });

  if (page > 1) {
    params.set("page", String(page));
  } else {
    params.delete("page");
  }

  const query = params.toString();

  return query ? `${targetBasePath}?${query}` : targetBasePath;
}

export default function Pagination({
  currentPage,
  lastPage,
  basePath,
  queryParams,
  navigationMode = "client",
}: PaginationProps) {
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    setHasHydrated(true);
  }, []);

  if (lastPage <= 1) {
    return null;
  }

  const pageItems = getPageItems(currentPage, lastPage);
  const PaginationLink = navigationMode === "document" ? "a" : Link;

  return (
    <nav
      aria-label="ترقيم الصفحات"
      className="mt-8 flex flex-wrap items-center justify-center gap-2 md:mt-10"
    >
      {currentPage > 1 ? (
        <PaginationLink
          href={getPageHref(basePath, currentPage - 1, queryParams)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DFDFDF] bg-white text-secondary shadow-sm transition hover:border-primary hover:text-primary"
          aria-label="الصفحة السابقة"
        >
          <ChevronLeft aria-hidden="true" className="h-5 w-5" />
        </PaginationLink>
      ) : (
        <span className="inline-flex h-10 w-10 cursor-not-allowed items-center justify-center rounded-lg border border-[#E7E7E7] bg-white text-text/35">
          <ChevronLeft aria-hidden="true" className="h-5 w-5" />
        </span>
      )}

      {pageItems.map((item, index) => {
        if (item === "ellipsis") {
          return (
            <span
              key={`ellipsis-${index}`}
              className="inline-flex h-10 w-10 items-center justify-center text-sm font-semibold text-text/60"
            >
              ...
            </span>
          );
        }

        const isActive = item === currentPage;
        const displayItem = hasHydrated ? toArabicDigits(item) : String(item);

        return (
          <PaginationLink
            key={item}
            href={getPageHref(basePath, item, queryParams)}
            suppressHydrationWarning
            className={`inline-flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-semibold shadow-sm transition ${
              isActive
                ? "border-primary bg-primary text-white"
                : "border-[#DFDFDF] bg-white text-secondary hover:border-primary hover:text-primary"
            }`}
            aria-label={`صفحة ${displayItem}`}
            aria-current={isActive ? "page" : undefined}
          >
            {displayItem}
          </PaginationLink>
        );
      })}

      {currentPage < lastPage ? (
        <PaginationLink
          href={getPageHref(basePath, currentPage + 1, queryParams)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DFDFDF] bg-white text-secondary shadow-sm transition hover:border-primary hover:text-primary"
          aria-label="الصفحة التالية"
        >
          <ChevronRight aria-hidden="true" className="h-5 w-5" />
        </PaginationLink>
      ) : (
        <span className="inline-flex h-10 w-10 cursor-not-allowed items-center justify-center rounded-lg border border-[#E7E7E7] bg-white text-text/35">
          <ChevronRight aria-hidden="true" className="h-5 w-5" />
        </span>
      )}
    </nav>
  );
}
