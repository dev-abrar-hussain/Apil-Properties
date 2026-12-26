"use client";

import { useEffect, useState } from "react";

export type BedroomPurposeId = 1 | 2;
export type BedroomPurposeLocale = "en" | "ar";

export interface PurposeBedroomOption {
  id: number;
  name: string;
  label: string;
  value: string;
  slug?: string;
}

export function formatPurposeBedroomLabel(
  option: Pick<PurposeBedroomOption, "name">,
  purposeId: BedroomPurposeId,
  locale: BedroomPurposeLocale,
) {
  if (purposeId === 2) return option.name;

  if (locale === "ar") return `${option.name} غرفة نوم`;
  if (option.name.toLowerCase() === "studio") return option.name;

  return `${option.name} ${option.name === "1" ? "Bed" : "Beds"}`;
}

interface BedroomPurposeTabsProps {
  locale: BedroomPurposeLocale;
  value: BedroomPurposeId;
  onChange: (purposeId: BedroomPurposeId) => void;
}

const purposeTabs: Array<{
  id: BedroomPurposeId;
  label: Record<BedroomPurposeLocale, string>;
}> = [
  { id: 2, label: { en: "Commercial", ar: "تجاري" } },
  { id: 1, label: { en: "Residential", ar: "سكني" } },
];

function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "";
}

function mapBedroomOptions(items: unknown): PurposeBedroomOption[] {
  if (!Array.isArray(items)) return [];

  return items.reduce<PurposeBedroomOption[]>((options, item) => {
    if (!item || typeof item !== "object") return options;

    const bedroom = item as {
      id?: number;
      name?: string | number | null;
      slug?: string | null;
    };
    const name = String(bedroom.name ?? "").trim();

    if (!name || bedroom.id === undefined || bedroom.id === null) {
      return options;
    }

    options.push({
      id: bedroom.id,
      name,
      label: name,
      value: String(bedroom.id),
      slug: bedroom.slug?.trim() || undefined,
    });

    return options;
  }, []);
}

export function usePurposeBedrooms(locale: BedroomPurposeLocale) {
  const [activePurposeId, setActivePurposeId] = useState<BedroomPurposeId>(1);
  const [optionsByPurpose, setOptionsByPurpose] = useState<
    Record<BedroomPurposeId, PurposeBedroomOption[]>
  >({ 1: [], 2: [] });
  const [loadingByPurpose, setLoadingByPurpose] = useState<
    Record<BedroomPurposeId, boolean>
  >({ 1: false, 2: false });

  useEffect(() => {
    const baseUrl = getApiBaseUrl();

    if (!baseUrl) return undefined;

    const controller = new AbortController();

    const fetchPurposeBedrooms = async (purposeId: BedroomPurposeId) => {
      setLoadingByPurpose((current) => ({
        ...current,
        [purposeId]: true,
      }));

      try {
        const params = new URLSearchParams({ locale });
        params.set("filter[property_purpose_id]", String(purposeId));

        const response = await fetch(`${baseUrl}/bedrooms?${params}`, {
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const payload = (await response.json()) as { data?: unknown };

        if (!controller.signal.aborted) {
          setOptionsByPurpose((current) => ({
            ...current,
            [purposeId]: mapBedroomOptions(payload.data),
          }));
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(`Error fetching purpose ${purposeId} bedrooms:`, error);
          setOptionsByPurpose((current) => ({
            ...current,
            [purposeId]: [],
          }));
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingByPurpose((current) => ({
            ...current,
            [purposeId]: false,
          }));
        }
      }
    };

    void fetchPurposeBedrooms(1);
    void fetchPurposeBedrooms(2);

    return () => controller.abort();
  }, [locale]);

  return {
    activePurposeId,
    setActivePurposeId,
    bedroomOptions: optionsByPurpose[activePurposeId],
    bedroomsLoading: loadingByPurpose[activePurposeId],
  };
}

export default function BedroomPurposeTabs({
  locale,
  value,
  onChange,
}: BedroomPurposeTabsProps) {
  return (
    <div
      role="tablist"
      aria-label={locale === "ar" ? "نوع استخدام العقار" : "Property purpose"}
      className="mb-3 grid grid-cols-2 gap-1 rounded-lg bg-[#F3F4F6] p-1"
    >
      {purposeTabs.map((purpose) => {
        const isActive = value === purpose.id;

        return (
          <button
            key={purpose.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`rounded-md px-3 py-2 text-xs font-bold transition sm:text-sm ${
              isActive
                ? "bg-white text-primary shadow-sm"
                : "text-[#596273] hover:bg-white/70 hover:text-[#1B1B1B]"
            }`}
            onClick={() => onChange(purpose.id)}
          >
            {purpose.label[locale]}
          </button>
        );
      })}
    </div>
  );
}
