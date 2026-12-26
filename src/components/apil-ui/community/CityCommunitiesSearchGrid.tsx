"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import type { CountryImageCard as CountryImageCardData } from "@/data/countries";
import CountryImageCard from "../country/CountryImageCard";
import Pagination from "../shared/Pagination";

interface CityCommunitiesSearchGridProps {
  items: CountryImageCardData[];
  cityName: string;
  totalItems?: number;
  currentPage: number;
  lastPage: number;
  basePath: string;
  searchQuery?: string;
  paginationNavigationMode?: "client" | "document";
}

export default function CityCommunitiesSearchGrid({
  items,
  cityName,
  totalItems,
  currentPage,
  lastPage,
  basePath,
  searchQuery = "",
  paginationNavigationMode = "client",
}: CityCommunitiesSearchGridProps) {
  const router = useRouter();
  const [query, setQuery] = useState(searchQuery);
  const normalizedQuery = searchQuery.trim();

  useEffect(() => {
    setQuery(searchQuery);
  }, [searchQuery]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      router.push(basePath);
      return;
    }

    router.push(`${basePath}?name=${encodeURIComponent(trimmedQuery)}`);
  };

  const handleClear = () => {
    setQuery("");
    router.push(basePath);
  };

  const resultCountLabel = normalizedQuery
    ? `${items.length} of ${(totalItems ?? items.length).toLocaleString()} matches`
    : `${items.length} of ${(totalItems ?? items.length).toLocaleString()} communities`;

  return (
    <section className="custom-container px-4 py-7 md:py-10">
      <form
        onSubmit={handleSubmit}
        className="mb-5 flex flex-col gap-3 rounded-[14px] border border-[#DFDFDF] bg-white p-3 shadow-[0px_6px_10px_#0000000D] md:mb-6 md:flex-row md:items-center md:p-4"
      >
        <div className="relative flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-text/50"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search communities in ${cityName}`}
            className="h-12 w-full rounded-[10px] border border-[#DFDFDF] bg-[#FBFCFE] pl-12 pr-11 text-[15px] font-medium text-secondary outline-none transition placeholder:text-text/50 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/15"
          />
          {query ? (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-text transition hover:bg-[#F1F4F8] hover:text-secondary"
              aria-label="Clear community search"
            >
              <X aria-hidden="true" className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <button
          type="submit"
          className="inline-flex h-12 items-center justify-center rounded-[10px] bg-primary px-6 text-sm font-bold text-white transition hover:bg-primary/90"
        >
          Search
        </button>

        <p className="text-sm font-semibold text-text/75 md:min-w-[150px] md:text-right">
          {resultCountLabel}
        </p>
      </form>

      {items.length ? (
        <div className="grid gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-4">
          {items.map((item) => (
            <CountryImageCard key={item.href} item={item} />
          ))}
        </div>
      ) : (
        <div className="rounded-[14px] border border-[#DFDFDF] bg-white p-6 text-center text-text shadow-[0px_6px_10px_#0000000D]">
          No communities found for &quot;{searchQuery.trim()}&quot; in {cityName}.
        </div>
      )}

      <Pagination
        currentPage={currentPage}
        lastPage={lastPage}
        basePath={basePath}
        queryParams={{ name: searchQuery.trim() || undefined }}
        navigationMode={paginationNavigationMode}
      />
    </section>
  );
}
