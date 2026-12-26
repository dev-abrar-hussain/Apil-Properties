"use client";

import { useState } from "react";
import { calculateCosts, StepProps } from "./types";
import { Download, Share2, Save, CheckCircle, ArrowRight, ArrowLeft } from "lucide-react";

export default function EstimateProposalStep({
  formData,
  onNext,
  onBack,
}: StepProps) {
  const costs = calculateCosts(formData);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleShare = () => {
    setCopied(true);
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(
        `APIL Interior Design Proposal - Total: AED ${costs.total.toLocaleString()} - ${formData.projectName || "My Apartment"}`
      );
    }
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleDownload = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const includesList = [
    "Photorealistic 3D Renderings & Visualization",
    "Detailed Moodboards & Material Board",
    "On-Site Architectural Dimension Assessment",
    "Dedicated Project Manager & Contractor Sourcing",
    "Full Sourcing & Purchase Coordination",
    "Premium Delivery, Assembly & Styling Setup",
    "1 Year Full Structural Quality Warranty",
  ];

  return (
    <div className="space-y-8 animate-msgIn print:text-black">
      <div className="space-y-2 print:hidden">
        <h2 className="text-2xl font-bold font-figtree">Estimate & Proposal Preview</h2>
        <p className="text-slate-500 text-sm">
          Review your compiled project configuration summary and proposal pricing.
        </p>
      </div>

      {/* Document board layout */}
      <div className="grid md:grid-cols-3 gap-6 bg-slate-50/50 border border-slate-200 rounded-3xl p-6 md:p-8 shadow-sm relative">
        {/* Project Details column */}
        <div className="space-y-5 bg-white border border-slate-100 p-6 rounded-2xl">
          <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">
            Project Summary
          </h4>
          
          <div className="space-y-3.5">
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase">Project Name</span>
              <span className="text-sm font-bold text-slate-800">{formData.projectName || "Unnamed Project"}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase">Property Type</span>
              <span className="text-sm font-bold text-slate-800 capitalize">{formData.projectType || "Apartment"}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase">Project Location</span>
              <span className="text-sm font-bold text-slate-800">{formData.location || "Dubai Marina"}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase">Space Dimensions</span>
              <span className="text-sm font-bold text-slate-800 font-mono">{(formData.sizeSqft || 1200).toLocaleString()} SQFT</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase">Aesthetic Choice</span>
              <span className="text-sm font-bold text-slate-800 capitalize">{formData.style || "Modern"} Style</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold block uppercase">Material Grade</span>
              <span className="text-sm font-bold text-slate-800 capitalize">
                {formData.grade === "grade-a" ? "Grade A - Elite" : formData.grade === "grade-c" ? "Grade C - Standard" : "Grade B - Premium"}
              </span>
            </div>
          </div>
        </div>

        {/* Pricing column */}
        <div className="space-y-5 bg-white border border-slate-100 p-6 rounded-2xl">
          <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">
            Estimate Breakdown
          </h4>

          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-semibold">Furniture & Decor:</span>
              <span className="font-bold text-slate-800 font-mono">AED {costs.furniture.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-semibold">Material Finishes:</span>
              <span className="font-bold text-slate-800 font-mono">AED {costs.materials.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-semibold">Installation Labor:</span>
              <span className="font-bold text-slate-800 font-mono">AED {costs.labor.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-semibold">MEP Services:</span>
              <span className="font-bold text-slate-800 font-mono">AED {costs.mep.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-xs pb-3 border-b border-slate-100">
              <span className="text-slate-500 font-semibold">Other Overhead:</span>
              <span className="font-bold text-slate-800 font-mono">AED {costs.other.toLocaleString()}</span>
            </div>

            <div className="pt-2">
              <span className="text-[10px] text-slate-400 font-bold block uppercase">Estimated Total</span>
              <span className="text-2xl font-extrabold text-[#C2A349] block font-figtree">
                AED {costs.total.toLocaleString()}
              </span>
              <span className="text-[10px] text-slate-400 block font-mono mt-1">
                Range: AED {Math.round(costs.total * 0.9).toLocaleString()} - AED {Math.round(costs.total * 1.1).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Inclusion list column */}
        <div className="space-y-5 bg-white border border-slate-100 p-6 rounded-2xl">
          <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider border-b border-slate-100 pb-2">
            Inclusions Checklist
          </h4>

          <div className="space-y-3.5">
            {includesList.map((item, idx) => (
              <div key={idx} className="flex gap-2.5 items-start">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span className="text-xs text-slate-600 font-medium leading-tight">
                  {item}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Action triggers */}
      <div className="flex items-center gap-3 justify-center py-2 flex-wrap print:hidden">
        <button
          type="button"
          onClick={handleDownload}
          className="px-5 py-3 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm"
        >
          <Download className="w-4 h-4" />
          Download PDF Layout
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="px-5 py-3 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm"
        >
          <Share2 className="w-4 h-4" />
          {copied ? "Link Copied!" : "Share Proposal Link"}
        </button>

        <button
          type="button"
          onClick={handleSave}
          className="px-5 py-3 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-sm"
        >
          <Save className="w-4 h-4" />
          {saved ? "Specs Saved!" : "Save Draft Project"}
        </button>
      </div>

      {/* Navigation */}
      <div className="flex justify-between border-t border-slate-100 pt-8 mt-8 print:hidden">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition text-sm flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <button
          type="button"
          onClick={onNext}
          className="px-8 py-3.5 bg-[#C2A349] hover:bg-[#C2A349]/90 text-white font-bold rounded-xl transition text-sm flex items-center gap-1.5 shadow-lg shadow-[#C2A349]/15"
        >
          Next: Submit Details
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
