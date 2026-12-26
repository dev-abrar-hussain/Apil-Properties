"use client";

import { useState } from "react";
import {
  Home,
  Coffee,
  Bed,
  Bath,
  Briefcase,
  Check,
  Plus,
  Trash2,
} from "lucide-react";
import { StepProps } from "./types";

const ROOM_OPTIONS = [
  {
    id: "living-room",
    label: "Living Room",
    desc: "The main gathering space",
    icon: Home,
  },
  {
    id: "kitchen",
    label: "Kitchen",
    desc: "Culinary & social hub",
    icon: Coffee,
  },
  {
    id: "master-bedroom",
    label: "Master Bedroom",
    desc: "Personal private sanctuary",
    icon: Bed,
  },
  {
    id: "bedroom-2",
    label: "Bedroom 2",
    desc: "Guest or child room",
    icon: Bed,
  },
  {
    id: "bathroom",
    label: "Bathroom",
    desc: "Spa-like luxury layout",
    icon: Bath,
  },
  {
    id: "dining-room",
    label: "Dining Area",
    desc: "For hosting & meals",
    icon: Coffee,
  },
  {
    id: "study-office",
    label: "Home Office",
    desc: "Focus & productivity",
    icon: Briefcase,
  },
];

export default function RoomSelectionStep({
  formData,
  onChange,
  onNext,
  onBack,
}: StepProps) {
  const [customRoomName, setCustomRoomName] = useState("");

  const toggleRoom = (roomLabel: string) => {
    const isSelected = formData.selectedRooms.includes(roomLabel);
    const updatedRooms = isSelected
      ? formData.selectedRooms.filter((r) => r !== roomLabel)
      : [...formData.selectedRooms, roomLabel];
    onChange({ selectedRooms: updatedRooms });
  };

  const handleAddCustomRoom = () => {
    const name = customRoomName.trim();
    if (!name) return;
    if (!formData.selectedRooms.includes(name)) {
      onChange({ selectedRooms: [...formData.selectedRooms, name] });
    }
    setCustomRoomName("");
  };

  const handleRemoveCustomRoom = (name: string) => {
    onChange({
      selectedRooms: formData.selectedRooms.filter((r) => r !== name),
    });
  };

  const isStepValid = formData.selectedRooms.length > 0;

  return (
    <div className="space-y-8 animate-msgIn">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold font-figtree">
          Select Rooms / Spaces
        </h2>
        <p className="text-slate-500 text-sm">
          Choose all the rooms or spaces that require interior design planning.
        </p>
      </div>

      {/* Pre-defined Room Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {ROOM_OPTIONS.map((room) => {
          const IconComp = room.icon;
          const isSelected = formData.selectedRooms.includes(room.label);
          return (
            <button
              key={room.id}
              type="button"
              onClick={() => toggleRoom(room.label)}
              className={`p-6 border-2 rounded-3xl text-left transition-all duration-300 flex flex-col justify-between h-44 shadow-sm hover:shadow-md hover:-translate-y-1 group relative ${
                isSelected
                  ? "border-[#C2A349] bg-[#C2A349]/10 text-[#113564]"
                  : "border-slate-200/80 bg-white hover:border-slate-350 text-slate-800"
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <div className={`p-3 rounded-2xl transition-all duration-300 ${
                  isSelected 
                    ? "bg-[#C2A349] text-white shadow-md shadow-[#C2A349]/20" 
                    : "bg-[#EFF5FF] border border-slate-100 text-[#113564] group-hover:bg-slate-100"
                }`}>
                  <IconComp className="w-5 h-5" />
                </div>
                
                <div className={`w-5 h-5 rounded-full border transition-all duration-300 flex items-center justify-center ${
                  isSelected
                    ? "bg-[#C2A349] border-[#C2A349] text-white"
                    : "border-slate-300 bg-white group-hover:border-slate-400"
                }`}>
                  {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
              </div>
              
              <div className="pt-4">
                <h4 className={`font-bold font-figtree text-base leading-tight transition-colors ${
                  isSelected ? "text-[#113564]" : "text-slate-800"
                }`}>{room.label}</h4>
                <p className={`text-xs mt-1.5 leading-relaxed transition-colors ${
                  isSelected ? "text-[#113564]/80" : "text-slate-500"
                }`}>{room.desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Custom Add Room Feature */}
      <div className="border-t border-slate-100 pt-6 space-y-3">
        <label className="text-sm font-bold uppercase tracking-wider text-slate-500 block">
          Add Custom Space
        </label>
        <div className="flex gap-3 max-w-md">
          <input
            type="text"
            placeholder="e.g. Balcony, Walk-in Closet, Cinema Room"
            value={customRoomName}
            onChange={(e) => setCustomRoomName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddCustomRoom();
              }
            }}
            className="flex-1 px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-[#C2A349] text-sm"
          />
          <button
            type="button"
            onClick={handleAddCustomRoom}
            className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold text-sm flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
        </div>

        {/* Displaying Custom Selected Rooms as Chips */}
        {formData.selectedRooms.filter(
          (r) => !ROOM_OPTIONS.some((o) => o.label === r),
        ).length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2">
            {formData.selectedRooms
              .filter((r) => !ROOM_OPTIONS.some((o) => o.label === r))
              .map((customRoom) => (
                <div
                  key={customRoom}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EFF5FF] border border-[#7487c3]/20 text-[#113564] text-sm font-semibold"
                >
                  {customRoom}
                  <button
                    type="button"
                    onClick={() => handleRemoveCustomRoom(customRoom)}
                    className="text-slate-400 hover:text-[#C2A349] transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Buttons */}
      <div className="flex justify-between border-t border-slate-100 pt-8 mt-8">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition text-sm flex items-center gap-1.5"
        >
          Back
        </button>
        <button
          type="button"
          disabled={!isStepValid}
          onClick={onNext}
          className="px-8 py-3.5 bg-[#C2A349] hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold rounded-xl transition text-sm flex items-center gap-1.5 shadow-lg shadow-indigo-600/10 disabled:shadow-none"
        >
          Next Step
        </button>
      </div>
    </div>
  );
}
