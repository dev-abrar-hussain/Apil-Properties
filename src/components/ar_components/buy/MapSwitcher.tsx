"use client";

import Link from "next/link";
import { useState } from "react";

interface UnitSwitchProps {
  listUrl: string;
  mapUrl: string;
}

export default function UnitSwitch({ listUrl, mapUrl }: UnitSwitchProps) {
  const [activeView, setActiveView] = useState("List");

  return (
    <div className="flex items-center">
      {/* Currency Switcher */}
      <div className="flex -space-x-px">
        <Link
          href={listUrl}
          onClick={() => setActiveView("List")}
          className={`px-4 py-2 text-sm border rounded-r-md transition ${
            activeView === "List"
              ? "bg-[#E3F4F9] text-[#61B6F6] border-[#E3F4F9]"
              : "bg-white text-gray-700 border-gray-300 hover:bg-gray-200"
          }`}
        >
          List
        </Link>
        <Link
          href={mapUrl}
          onClick={() => setActiveView("Map")}
          className={`px-4 py-2 text-sm border rounded-l-md transition ${
            activeView === "Map"
              ? "bg-[#E3F4F9] text-[#61B6F6] border-[#E3F4F9]"
              : "bg-white text-gray-700 border-gray-300 hover:bg-gray-200"
          }`}
        >
          Map
        </Link>
      </div>
    </div>
  );
}
