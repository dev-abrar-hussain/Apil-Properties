"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import FloorPlanLeadFormEn from "@/en_components/project/FloorPlanLeadFormEn";
import FloorPlanLeadFormAr from "@/en_components/project/FloorPlanLeadFormAr";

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
  locale?: "en" | "ar";
}

export default function ProjectFloorPlans({ unitTypes, projectName, locale = "en" }: ProjectFloorPlansProps) {
  const [showDetailedTable, setShowDetailedTable] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState<UnitType | null>(null);
  const [pendingUnit, setPendingUnit] = useState<UnitType | null>(null);
  const [leadFormOpenSignal, setLeadFormOpenSignal] = useState<number | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const LeadFormButton = locale === "ar" ? FloorPlanLeadFormAr : FloorPlanLeadFormEn;

  const handleToggleTable = () => {
    setShowDetailedTable(!showDetailedTable);
    if (!showDetailedTable) {
      // Scroll to table after it renders
      setTimeout(() => {
        tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  };

  const formatPrice = (price?: number) => {
    if (!price) return "Price on Request";
    if (price >= 1000000) {
      return `AED ${(price / 1000000).toFixed(2)}M`;
    }
    return `AED ${price.toLocaleString()}`;
  };

  const formatSize = (from: number, to?: number) => {
    const hasValidFrom = Number.isFinite(from) && from > 0;
    const hasValidTo = Number.isFinite(to) && (to ?? 0) > 0;
    const validTo = to ?? 0;

    if (!hasValidFrom) {
      return "N/A";
    }

    if (hasValidTo) {
      return `${from.toLocaleString()} - ${validTo.toLocaleString()}`;
    }
    return from.toLocaleString();
  };

  const openLeadFormForUnit = (unit: UnitType) => {
    setPendingUnit(unit);
    setLeadFormOpenSignal((prev) => (prev ?? 0) + 1);
  };

  return (
    <div className="py-4">
      <LeadFormButton
        btn_text="Open Floor Plan Lead Form"
        btn_class="hidden"
        source={`${locale === "ar" ? "تفاصيل المشروع" : "Project Detail"} - ${projectName} - ${locale === "ar" ? "مخطط الطابق" : "Floor Plan"}`}
        form_title={locale === "ar" ? "احصل على مخطط الطابق بعد إرسال التفاصيل" : "Get floor plans after submitting your details"}
        openSignal={leadFormOpenSignal}
        onSuccess={() => {
          if (pendingUnit) {
            setSelectedUnit(pendingUnit);
            setPendingUnit(null);
          }
        }}
      />

      {/* Unit Type Boxes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {unitTypes.slice(0, 3).map((unit, index) => (
          <div
            key={index}
            className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-primary hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-1">{unit.label}</h3>
                <p className="text-sm text-gray-500">Unit Configuration</p>
              </div>
              <div className="bg-primary/10 rounded-full p-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-primary">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M9 3v18" />
                  <path d="M15 3v18" />
                </svg>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-start gap-2 border-b border-gray-100 pb-2.5">
                <span className="text-xs text-gray-500 whitespace-nowrap mt-0.5 min-w-[55px]">Size</span>
                <span className="text-sm font-semibold text-gray-900 break-words flex-1 text-right">
                  {formatSize(unit.sizeFromSqft, unit.sizeToSqft) === "N/A"
                    ? "N/A"
                    : `${formatSize(unit.sizeFromSqft, unit.sizeToSqft)} sq ft`}
                </span>
              </div>
              
              <div className="flex items-start gap-2">
                <span className="text-xs text-gray-500 whitespace-nowrap mt-0.5 min-w-[55px]">Price</span>
                <span className="text-base font-bold text-primary break-words flex-1 text-right">
                  {formatPrice(unit.priceFromAED)}
                </span>
              </div>
            </div>

            {unit.floorPlanImages && unit.floorPlanImages.length > 0 && (
              <button
                onClick={() => openLeadFormForUnit(unit)}
                className="w-full mt-4 bg-gray-100 hover:bg-primary hover:text-white text-gray-900 font-medium py-2.5 rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                View Floor Plan
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 bg-gradient-to-r from-primary/5 to-secondary/5 p-6 rounded-xl">
        <div>
          <p className="text-base text-gray-700 font-medium">
            Explore detailed floor plans for {projectName}
          </p>
          <p className="text-sm text-gray-600 mt-1">Click on any unit to view detailed layouts</p>
        </div>
        <button
          onClick={handleToggleTable}
          className="bg-primary hover:bg-secondary text-white font-semibold px-6 py-3 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl flex items-center gap-2 whitespace-nowrap"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
          </svg>
          {showDetailedTable ? "Hide Details" : "View Detailed Plans"}
        </button>
      </div>

      {/* Detailed Table */}
      {showDetailedTable && (
        <div ref={tableRef} className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-lg scroll-mt-24">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-primary/20">
                <tr>
                  <th className="px-4 md:px-6 py-4 text-left text-xs md:text-sm font-semibold text-gray-900 w-32 md:w-auto">Floor Plan</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs md:text-sm font-semibold text-gray-900">Unit Type</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs md:text-sm font-semibold text-gray-900">Size (sq ft)</th>
                  <th className="px-4 md:px-6 py-4 text-left text-xs md:text-sm font-semibold text-gray-900">Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {unitTypes.map((unit, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 md:px-6 py-4">
                      {unit.floorPlanImages && unit.floorPlanImages.length > 0 ? (
                        <button
                          onClick={() => openLeadFormForUnit(unit)}
                          className="bg-primary hover:bg-secondary text-white font-medium text-xs md:text-sm px-3 md:px-4 py-2 rounded-lg flex items-center gap-1.5 whitespace-nowrap transition-all shadow-sm hover:shadow-md"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                          View
                        </button>
                      ) : (
                        <span className="text-gray-400 text-xs md:text-sm">N/A</span>
                      )}
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <div className="flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-primary hidden md:block">
                          <path d="M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z" />
                          <path d="m3 9 2.45-4.9A2 2 0 0 1 7.24 3h9.52a2 2 0 0 1 1.8 1.1L21 9" />
                        </svg>
                        <span className="font-semibold text-gray-900 text-sm md:text-base">{unit.label}</span>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-4 text-gray-700 text-sm md:text-base">
                      {formatSize(unit.sizeFromSqft, unit.sizeToSqft)}
                    </td>
                    <td className="px-4 md:px-6 py-4">
                      <span className="text-primary font-bold text-sm md:text-base">
                        {formatPrice(unit.priceFromAED)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="bg-gray-50 px-4 md:px-6 py-3 border-t border-gray-200">
            {/* <p className="text-xs md:text-sm text-gray-600 text-center">
              Swipe left to see all details • Click View to see full floor plans
            </p> */}
          </div>
        </div>
      )}

      {/* Floor Plan Modal */}
      {selectedUnit && selectedUnit.floorPlanImages && selectedUnit.floorPlanImages.length > 0 && (
        <div
          className="fixed inset-0 bg-black/80 z-[9999] flex items-center justify-center p-4"
          onClick={() => setSelectedUnit(null)}
        >
          <div
            className="bg-white rounded-xl max-w-5xl w-full max-h-[90vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {selectedUnit.label} Floor Plan
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  {formatSize(selectedUnit.sizeFromSqft, selectedUnit.sizeToSqft) === "N/A"
                    ? "N/A"
                    : `${formatSize(selectedUnit.sizeFromSqft, selectedUnit.sizeToSqft)} sq ft`}
                  {selectedUnit.priceFromAED && (
                    <span className="ml-2">• Starting from {formatPrice(selectedUnit.priceFromAED)}</span>
                  )}
                </p>
              </div>
              <button
                onClick={() => setSelectedUnit(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <div className="p-6">
              {selectedUnit.floorPlanImages.map((img, idx) => (
                <div key={idx} className="relative w-full mb-4 last:mb-0">
                  <Image
                    src={img}
                    alt={`${selectedUnit.label} floor plan ${idx + 1}`}
                    width={1200}
                    height={800}
                    className="w-full h-auto rounded-lg"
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
