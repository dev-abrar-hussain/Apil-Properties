"use client";

import { useState } from "react";
import { Building, Home, Briefcase, Coffee, MapPin, Check } from "lucide-react";
import { StepProps } from "./types";

const DUBAI_LOCATIONS = [
  "Dubai Marina",
  "Palm Jumeirah",
  "Downtown Dubai",
  "Dubai Hills Estate",
  "Emaar Beachfront",
  "Jumeirah Golf Estates",
  "Business Bay",
  "Jumeirah Beach Residence (JBR)",
  "Meydan",
  "Arabian Ranches",
  "Damac Hills",
];

const PROPERTY_TYPES = [
  { id: "apartment", label: "Apartment", icon: Building },
  { id: "villa", label: "Villa", icon: Home },
  { id: "townhouse", icon: Home, label: "Townhouse" },
  { id: "penthouse", icon: Building, label: "Penthouse" },
  { id: "office", icon: Briefcase, label: "Office" },
  { id: "retail", icon: Coffee, label: "Retail Shop" },
];

export default function ProjectDetailsStep({ formData, onChange, onNext, onBack }: StepProps) {
  const [searchLocation, setSearchLocation] = useState(formData.location);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);

  const filteredLocations = DUBAI_LOCATIONS.filter((loc) =>
    loc.toLowerCase().includes(searchLocation.toLowerCase())
  );

  const handleSelectLocation = (loc: string) => {
    setSearchLocation(loc);
    onChange({ location: loc });
    setShowLocationDropdown(false);
  };

  const isStepValid = formData.projectType && formData.location && formData.sizeSqft > 0;

  return (
    <div className="space-y-8 animate-msgIn">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold font-figtree">Let's start with your project</h2>
        <p className="text-slate-500 text-sm">Tell us the type, location, and size of the space you want to plan.</p>
      </div>

      {/* Property Type Selection */}
      <div className="space-y-3">
        <label className="text-sm font-bold uppercase tracking-wider text-slate-500">Choose Project Type</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {PROPERTY_TYPES.map((type) => {
            const IconComp = type.icon;
            const isSelected = formData.projectType === type.id;
            return (
              <button
                key={type.id}
                type="button"
                onClick={() => onChange({ projectType: type.id })}
                className={`p-5 rounded-2xl border-2 text-left transition flex flex-col gap-3 group relative ${
                  isSelected
                    ? "border-[#C2A349] bg-[#C2A349]/20 text-[#b0923e] font-semibold"
                    : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/50"
                }`}
              >
                <div className={`p-2.5 rounded-xl inline-block max-w-fit transition ${
                  isSelected ? "bg-[#C2A349]/10 text-[#C2A349]" : "bg-slate-100 text-slate-500 group-hover:bg-slate-200"
                }`}>
                  <IconComp className="w-5 h-5" />
                </div>
                <span className="font-semibold text-sm sm:text-base">{type.label}</span>
                {isSelected && (
                  <div className="absolute top-3 right-3 bg-[#C2A349] text-white rounded-full p-0.5 animate-msgIn">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Project Location Dropdown */}
        <div className="space-y-3 relative">
          <label className="text-sm font-bold uppercase tracking-wider text-slate-500 block">Project Location in Dubai</label>
          <div className="relative">
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Type Dubai neighborhood..."
              value={searchLocation}
              onChange={(e) => {
                setSearchLocation(e.target.value);
                onChange({ location: e.target.value });
                setShowLocationDropdown(true);
              }}
              onFocus={() => setShowLocationDropdown(true)}
              className="pl-12 pr-4 py-4 w-full border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-[#C2A349] outline-none transition text-base"
            />
          </div>

          {showLocationDropdown && (
            <div className="absolute z-20 left-0 right-0 mt-1 bg-white border border-slate-200 shadow-xl rounded-xl max-h-56 overflow-y-auto">
              {filteredLocations.length > 0 ? (
                filteredLocations.map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => handleSelectLocation(loc)}
                    className="w-full px-4 py-3 text-left hover:bg-slate-50 transition text-sm flex items-center gap-2 text-slate-700"
                  >
                    <MapPin className="w-4 h-4 text-indigo-500" />
                    {loc}
                  </button>
                ))
              ) : (
                <div className="px-4 py-3 text-slate-500 text-sm italic">
                  Press enter to use &quot;{searchLocation}&quot;
                </div>
              )}
            </div>
          )}
          <p className="text-xs text-slate-400">Popular: Dubai Marina, Palm Jumeirah, Dubai Hills Estate, Business Bay</p>
        </div>

        {/* Project Name (Optional) */}
        <div className="space-y-3">
          <label className="text-sm font-bold uppercase tracking-wider text-slate-500 block">Project Name (Optional)</label>
          <input
            type="text"
            placeholder="e.g. Marina Executive Layout"
            value={formData.projectName}
            onChange={(e) => onChange({ projectName: e.target.value })}
            className="px-4 py-4 w-full border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-[#C2A349] outline-none transition text-base"
          />
        </div>
      </div>

      {/* Size Selector */}
      <div className="space-y-4 bg-slate-50 border border-slate-100 rounded-2xl p-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <label className="text-sm font-bold uppercase tracking-wider text-slate-500 block">Space Size (Sqft)</label>
            <span className="text-xs text-slate-400">Adjust the slider or enter manually</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={formData.sizeSqft}
              onChange={(e) => onChange({ sizeSqft: Number(e.target.value) })}
              className="w-24 text-center px-2 py-2 border border-slate-300 rounded-lg text-lg font-bold outline-none focus:border-[#C2A349]"
            />
            <span className="font-bold text-slate-500">SQFT</span>
          </div>
        </div>

        <input
          type="range"
          min="200"
          max="8000"
          step="50"
          value={formData.sizeSqft}
          onChange={(e) => onChange({ sizeSqft: Number(e.target.value) })}
          className="w-full accent-indigo-600 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-xs text-slate-400 font-semibold">
          <span>200 sqft</span>
          <span>2,000 sqft</span>
          <span>4,000 sqft</span>
          <span>6,000 sqft</span>
          <span>8,000+ sqft</span>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex justify-between border-t border-slate-100 pt-8 mt-8">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition text-sm"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={!isStepValid}
          onClick={onNext}
          className="px-8 py-3.5 bg-[#C2A349] hover:bg-[#C2A349]/90 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold rounded-xl transition text-sm flex items-center gap-1.5 shadow-lg shadow-[#C2A349]/10 disabled:shadow-none"
        >
          Next Step
        </button>
      </div>
    </div>
  );
}
