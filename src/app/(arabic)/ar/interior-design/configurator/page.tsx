"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";

import { Step, WizardState } from "./components/types";
import ProjectDetailsStep from "./components/ProjectDetailsStep";
import RoomSelectionStep from "./components/RoomSelectionStep";
import StyleGradeStep from "./components/StyleGradeStep";
import AIGenerationStep from "./components/AIGenerationStep";
import DesignResultStep from "./components/DesignResultStep";
import EstimateSummaryStep from "./components/EstimateSummaryStep";
import CatalogFurnitureStep from "./components/CatalogFurnitureStep";
import CatalogMaterialsStep from "./components/CatalogMaterialsStep";
import EstimateProposalStep from "./components/EstimateProposalStep";
import ContactStep from "./components/ContactStep";
import TrackingStep from "./components/TrackingStep";

const INITIAL_STATE: WizardState = {
  projectType: "",
  location: "",
  sizeSqft: 1200,
  projectName: "",
  selectedRooms: [],
  style: "",
  grade: "",
  selectedFurniture: [],
  selectedMaterials: [],
  aiImageIndex: 0,
  contactInfo: {
    fullName: "",
    phone: "",
    email: "",
    timeframe: "Within 1 Month",
    message: "",
  },
};

export default function ConfiguratorPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<Step>("project-details");
  const [formData, setFormData] = useState<WizardState>(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);

  const handleUpdate = (update: Partial<WizardState>) => {
    setFormData((prev) => ({ ...prev, ...update }));
  };

  const handleNext = () => {
    if (currentStep === "project-details") setCurrentStep("room-selection");
    else if (currentStep === "room-selection") setCurrentStep("style-grade");
    else if (currentStep === "style-grade") setCurrentStep("ai-generation");
    else if (currentStep === "ai-generation") setCurrentStep("design-result");
    else if (currentStep === "design-result") setCurrentStep("estimate-summary");
    else if (currentStep === "estimate-summary") setCurrentStep("catalog-furniture");
    else if (currentStep === "catalog-furniture") setCurrentStep("catalog-materials");
    else if (currentStep === "catalog-materials") setCurrentStep("estimate-proposal");
    else if (currentStep === "estimate-proposal") setCurrentStep("contact");
    else if (currentStep === "contact") setCurrentStep("tracking");

    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleBack = () => {
    if (currentStep === "project-details") {
      router.push("/ar/interior-design");
    } else if (currentStep === "room-selection") {
      setCurrentStep("project-details");
    } else if (currentStep === "style-grade") {
      setCurrentStep("room-selection");
    } else if (currentStep === "ai-generation") {
      setCurrentStep("style-grade");
    } else if (currentStep === "design-result") {
      setCurrentStep("style-grade"); // Backing out of design result goes to configuration choice
    } else if (currentStep === "estimate-summary") {
      setCurrentStep("design-result");
    } else if (currentStep === "catalog-furniture") {
      setCurrentStep("estimate-summary");
    } else if (currentStep === "catalog-materials") {
      setCurrentStep("catalog-furniture");
    } else if (currentStep === "estimate-proposal") {
      setCurrentStep("catalog-materials");
    } else if (currentStep === "contact") {
      setCurrentStep("estimate-proposal");
    } else if (currentStep === "tracking") {
      setCurrentStep("contact");
    }

    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setCurrentStep("tracking");
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 1500);
  };

  const isStep1Valid =
    formData.projectType && formData.location && formData.sizeSqft > 0;
  const isStep2Valid = formData.selectedRooms.length > 0;
  const isStep3Valid = formData.style && formData.grade;

  const isStepClickable = (stepId: string) => {
    if (currentStep === "tracking") return false;
    if (stepId === "project-details") return true;
    if (stepId === "room-selection") return !!isStep1Valid;
    if (stepId === "style-grade") return !!(isStep1Valid && isStep2Valid);
    if (stepId === "design-result") return !!(isStep1Valid && isStep2Valid && isStep3Valid);
    if (stepId === "estimate-summary") return !!(isStep1Valid && isStep2Valid && isStep3Valid);
    return false;
  };

  const handleReset = () => {
    setFormData(INITIAL_STATE);
    setCurrentStep("project-details");
    router.push("/ar/interior-design");
  };

  // Group steps visually in progress bar into 5 stages
  const progressPhases = [
    { id: "project-details", label: "1. تفاصيل المشروع" },
    { id: "room-selection", label: "2. الغرف" },
    { id: "style-grade", label: "3. نمط التصميم" },
    { id: "design-result", label: "4. تصميم بالذكاء الاصطناعي" },
    { id: "estimate-summary", label: "5. تقدير التكلفة" },
  ];

  // Helper to determine active index among the 5 visual stages
  const getActivePhaseIndex = () => {
    if (currentStep === "project-details") return 0;
    if (currentStep === "room-selection") return 1;
    if (currentStep === "style-grade") return 2;
    if (currentStep === "ai-generation" || currentStep === "design-result") return 3;
    return 4; // all subsequent estimate steps
  };

  const currentPhaseIndex = getActivePhaseIndex();

  return (
    <div className="bg-[#FAF9F6] min-h-screen text-slate-900 font-inter py-12 px-4 sm:px-6 lg:px-8" dir="rtl">
      <div className="max-w-7xl mx-auto">
        {/* Header / Wizard Tracker */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm mb-8 print:hidden">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#C2A349]/5 rounded-lg text-[#C2A349] font-bold text-sm">
                أبيل
              </div>
              <div>
                <h2 className="font-figtree font-bold text-lg leading-tight animate-msgIn">
                  أداة تكوين وتصميم المشروع
                </h2>
                <p className="text-xs text-slate-500">
                  تصميم ذكي وحساب تقديري لتكاليف المواد والتشطيب
                </p>
              </div>
            </div>

            {currentStep !== "tracking" && (
              <button
                onClick={handleBack}
                className="flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-800 transition"
              >
                العودة للخطوة السابقة
              </button>
            )}
          </div>

          {/* Progress Steps Indicators */}
          <div className="grid grid-cols-5 gap-2 text-center text-xs pt-2 border-t border-slate-100">
            {progressPhases.map((s, stepIndex) => {
              const isActive = currentPhaseIndex === stepIndex;
              const isCompleted = currentStep === "tracking" || stepIndex < currentPhaseIndex;
              const clickable = isStepClickable(s.id);

              return (
                <button
                  key={s.id}
                  disabled={!clickable}
                  type="button"
                  onClick={() => setCurrentStep(s.id as Step)}
                  className={`text-center focus:outline-none transition group ${
                    clickable
                      ? "cursor-pointer"
                      : "cursor-not-allowed opacity-60"
                  }`}
                >
                  <div
                    className={`h-2 rounded-full mb-2 transition-all duration-300 ${
                      isCompleted
                        ? "bg-[#C2A349] group-hover:bg-[#C2A349]/90"
                        : isActive
                          ? "bg-[#C2A349]/80"
                          : "bg-slate-200"
                    }`}
                  />
                  <span
                    className={`font-semibold block truncate text-xs transition-colors ${
                      isActive
                        ? "text-[#C2A349]"
                        : isCompleted
                          ? "text-slate-700 font-semibold group-hover:text-[#C2A349]"
                          : "text-slate-400 font-normal"
                    }`}
                  >
                    {s.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Wizard Form Container */}
        <div className="bg-white border border-slate-200/80 rounded-3xl shadow-md p-8 md:p-10 min-h-[500px]">
          <AnimatePresence mode="wait">
            {currentStep === "project-details" && (
              <ProjectDetailsStep
                key="details"
                formData={formData}
                onChange={handleUpdate}
                onNext={handleNext}
                onBack={handleBack}
              />
            )}
            {currentStep === "room-selection" && (
              <RoomSelectionStep
                key="rooms"
                formData={formData}
                onChange={handleUpdate}
                onNext={handleNext}
                onBack={handleBack}
              />
            )}
            {currentStep === "style-grade" && (
              <StyleGradeStep
                key="style-grade"
                formData={formData}
                onChange={handleUpdate}
                onNext={handleNext}
                onBack={handleBack}
              />
            )}
            {currentStep === "ai-generation" && (
              <AIGenerationStep
                key="ai-generation"
                formData={formData}
                onChange={handleUpdate}
                onNext={handleNext}
                onBack={handleBack}
              />
            )}
            {currentStep === "design-result" && (
              <DesignResultStep
                key="design-result"
                formData={formData}
                onChange={handleUpdate}
                onNext={handleNext}
                onBack={handleBack}
              />
            )}
            {currentStep === "estimate-summary" && (
              <EstimateSummaryStep
                key="estimate-summary"
                formData={formData}
                onChange={handleUpdate}
                onNext={handleNext}
                onBack={handleBack}
              />
            )}
            {currentStep === "catalog-furniture" && (
              <CatalogFurnitureStep
                key="catalog-furniture"
                formData={formData}
                onChange={handleUpdate}
                onNext={handleNext}
                onBack={handleBack}
              />
            )}
            {currentStep === "catalog-materials" && (
              <CatalogMaterialsStep
                key="catalog-materials"
                formData={formData}
                onChange={handleUpdate}
                onNext={handleNext}
                onBack={handleBack}
              />
            )}
            {currentStep === "estimate-proposal" && (
              <EstimateProposalStep
                key="estimate-proposal"
                formData={formData}
                onChange={handleUpdate}
                onNext={handleNext}
                onBack={handleBack}
              />
            )}
            {currentStep === "contact" && (
              <ContactStep
                key="contact"
                formData={formData}
                onChange={handleUpdate}
                onNext={handleNext}
                onBack={handleBack}
                onSubmit={handleSubmit}
                submitting={submitting}
              />
            )}
            {currentStep === "tracking" && (
              <TrackingStep
                key="tracking"
                formData={formData}
                onReset={handleReset}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
