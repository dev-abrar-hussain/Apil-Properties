"use client";

import { useRef, useState } from "react";
import { formatArabicProjectPrice, formatArabicNumber } from "@/utils/arabicFormat";
import Image from "next/image";
import FloorPlanLeadFormAr from "@/ar_components/project/FloorPlanLeadFormAr";

interface UnitType {
  label: string;
  sizeFromSqft: number;
  sizeToSqft?: number;
  priceFromAED?: number;
  floorPlanImages?: string[];
}

interface ProjectFloorPlansProps {
  unitTypes: UnitType[];
  projectName: string;
}

export default function ProjectFloorPlans({
  unitTypes,
  projectName,
}: ProjectFloorPlansProps) {
  const [showDetailedTable, setShowDetailedTable] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<UnitType | null>(null);
  const [pendingUnit, setPendingUnit] = useState<UnitType | null>(null);
  const [leadFormOpenSignal, setLeadFormOpenSignal] = useState<number | null>(
    null,
  );
  const tableRef = useRef<HTMLDivElement>(null);

  const handleToggleTable = () => {
    setShowDetailedTable(!showDetailedTable);
    if (!showDetailedTable) {
      setTimeout(() => {
        tableRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    }
  };

  const formatPrice = (price?: number) => {
    return formatArabicProjectPrice(price, "AED", "السعر عند الطلب");
  };

  const formatSize = (from: number, to?: number) => {
    const hasValidFrom = Number.isFinite(from) && from > 0;
    const hasValidTo = Number.isFinite(to) && (to ?? 0) > 0;
    const validTo = to ?? 0;

    if (!hasValidFrom) {
      return "غير متوفر";
    }

    if (hasValidTo) {
      return `${formatArabicNumber(from)} - ${formatArabicNumber(validTo)}`;
    }

    return formatArabicNumber(from);
  };

  const renderSize = (from: number, to?: number) => {
    const size = formatSize(from, to);
    return size === "غير متوفر" ? size : `${size} قدم مربع`;
  };

  const openLeadFormForUnit = (unit: UnitType) => {
    setPendingUnit(unit);
    setLeadFormOpenSignal((prev) => (prev ?? 0) + 1);
  };

  return (
    <div className="py-4">
      <FloorPlanLeadFormAr
        btn_text="فتح نموذج مخطط الطابق"
        btn_class="hidden"
        source={`تفاصيل المشروع - ${projectName} - مخطط الطابق`}
        form_title="احصل على مخطط الطابق بعد إرسال التفاصيل"
        openSignal={leadFormOpenSignal}
        onSuccess={() => {
          if (pendingUnit) {
            setSelectedUnit(pendingUnit);
            setPendingUnit(null);
          }
        }}
      />

      <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {unitTypes.slice(0, 3).map((unit, index) => (
          <div
            key={index}
            className="rounded-xl border-2 border-gray-200 bg-white p-6 transition-all duration-300 hover:border-primary hover:shadow-xl"
          >
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h3 className="mb-1 text-xl font-bold text-gray-900">
                  {unit.label}
                </h3>
                <p className="text-sm text-gray-500">تفاصيل الوحدة</p>
              </div>
              <div className="rounded-full bg-primary/10 p-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  className="text-primary"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M9 3v18" />
                  <path d="M15 3v18" />
                </svg>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-2 border-b border-gray-100 pb-2.5">
                <span className="mt-0.5 min-w-[55px] whitespace-nowrap text-xs text-gray-500">
                  المساحة
                </span>
                <span className="flex-1 break-words text-right text-sm font-semibold text-gray-900">
                  {renderSize(unit.sizeFromSqft, unit.sizeToSqft)}
                </span>
              </div>

              <div className="flex items-start gap-2">
                <span className="mt-0.5 min-w-[55px] whitespace-nowrap text-xs text-gray-500">
                  السعر
                </span>
                <span className="flex-1 break-words text-right text-base font-bold text-primary">
                  {formatPrice(unit.priceFromAED)}
                </span>
              </div>
            </div>

            {unit.floorPlanImages && unit.floorPlanImages.length > 0 && (
              <button
                onClick={() => openLeadFormForUnit(unit)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-gray-100 py-2.5 font-medium text-gray-900 transition-all duration-300 hover:bg-primary hover:text-white"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                عرض مخطط الطابق
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="mb-8 flex flex-col items-start justify-between gap-4 rounded-xl bg-gradient-to-r from-primary/5 to-secondary/5 p-6 md:flex-row md:items-center">
        <div>
          <p className="text-base font-medium text-gray-700">
            استكشف مخططات الطوابق التفصيلية لمشروع {projectName}
          </p>
          <p className="mt-1 text-sm text-gray-600">
            اضغط على أي وحدة لعرض المخطط التفصيلي
          </p>
        </div>
        <button
          onClick={handleToggleTable}
          className="flex items-center gap-2 whitespace-nowrap rounded-lg bg-primary px-6 py-3 font-semibold text-white shadow-lg transition-all duration-300 hover:bg-secondary hover:shadow-xl"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
          </svg>
          {showDetailedTable ? "إخفاء التفاصيل" : "عرض المخططات التفصيلية"}
        </button>
      </div>

      {showDetailedTable && (
        <div
          ref={tableRef}
          className="scroll-mt-24 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg"
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="border-b-2 border-primary/20 bg-gradient-to-r from-gray-50 to-gray-100">
                <tr>
                  <th className="w-32 px-4 py-4 text-left text-xs font-semibold text-gray-900 md:w-auto md:px-6 md:text-sm">
                    المخطط
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-semibold text-gray-900 md:px-6 md:text-sm">
                    نوع الوحدة
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-semibold text-gray-900 md:px-6 md:text-sm">
                    المساحة (قدم مربع)
                  </th>
                  <th className="px-4 py-4 text-left text-xs font-semibold text-gray-900 md:px-6 md:text-sm">
                    السعر
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {unitTypes.map((unit, index) => (
                  <tr
                    key={index}
                    className="transition-colors hover:bg-gray-50"
                  >
                    <td className="px-4 py-4 md:px-6">
                      {unit.floorPlanImages &&
                      unit.floorPlanImages.length > 0 ? (
                        <button
                          onClick={() => openLeadFormForUnit(unit)}
                          className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-primary px-3 py-2 text-xs font-medium text-white shadow-sm transition-all hover:bg-secondary hover:shadow-md md:px-4 md:text-sm"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                          عرض
                        </button>
                      ) : (
                        <span className="text-xs text-gray-400 md:text-sm">
                          غير متوفر
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4 md:px-6">
                      <div className="flex items-center gap-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          className="hidden text-primary md:block"
                        >
                          <path d="M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z" />
                          <path d="m3 9 2.45-4.9A2 2 0 0 1 7.24 3h9.52a2 2 0 0 1 1.8 1.1L21 9" />
                        </svg>
                        <span className="text-sm font-semibold text-gray-900 md:text-base">
                          {unit.label}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-gray-700 md:px-6 md:text-base">
                      {formatSize(unit.sizeFromSqft, unit.sizeToSqft)}
                    </td>
                    <td className="px-4 py-4 md:px-6">
                      <span className="text-sm font-bold text-primary md:text-base">
                        {formatPrice(unit.priceFromAED)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-gray-200 bg-gray-50 px-4 py-3 md:px-6" />
        </div>
      )}

      {selectedUnit &&
        selectedUnit.floorPlanImages &&
        selectedUnit.floorPlanImages.length > 0 && (
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-4"
            onClick={() => setSelectedUnit(null)}
          >
            <div
              className="max-h-[90vh] w-full max-w-5xl overflow-auto rounded-xl bg-white"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {selectedUnit.label} - مخطط الطابق
                  </h3>
                  <p className="mt-1 text-sm text-gray-600">
                    {renderSize(
                      selectedUnit.sizeFromSqft,
                      selectedUnit.sizeToSqft,
                    )}
                    {selectedUnit.priceFromAED && (
                      <span className="ml-2">
                        • يبدأ من {formatPrice(selectedUnit.priceFromAED)}
                      </span>
                    )}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedUnit(null)}
                  className="p-2 text-gray-400 transition-colors hover:text-gray-600"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
              <div className="p-6">
                {selectedUnit.floorPlanImages.map((img, idx) => (
                  <div key={idx} className="relative mb-4 w-full last:mb-0">
                    <Image
                      src={img}
                      alt={`${selectedUnit.label} floor plan ${idx + 1}`}
                      width={1200}
                      height={800}
                      className="h-auto w-full rounded-lg"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
    </div>
  );
}
