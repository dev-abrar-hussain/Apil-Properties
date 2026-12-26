"use client";
// import React, { useState, useRef, useEffect } from "react";
import SwitchButton from "./SwitchButton";
// import { DropdownIcon } from "./icons";
import MapSwitch from "@/ar_components/buy/MapSwitcher";
import { useCurrency } from "@/context/CurrencyContext";
// import CreateAlertPopup from "@/ar_components/inquiry/CreateAlert";

interface Props {
  setCurrency: (options: string) => void;
  setUnit: (options: string) => void;
}

const CurrencyUnitSwitcher: React.FC<Props> = ({ setCurrency, setUnit }) => {
  // const dropdownRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  // const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  // Use global context for currency and unit
  const { setCurrency: setGlobalCurrency, setUnit: setGlobalUnit } =
    useCurrency();

  // Close dropdown when clicking outside
  // useEffect(() => {
  //   function handleClickOutside(event: MouseEvent) {
  //     let isOutside = true;

  //     Object.values(dropdownRefs.current).forEach((ref) => {
  //       if (ref && ref.contains(event.target as Node)) {
  //         isOutside = false;
  //       }
  //     });

  //     if (isOutside) {
  //       setOpenDropdown(null);
  //     }
  //   }

  //   document.addEventListener("mousedown", handleClickOutside);
  //   return () => document.removeEventListener("mousedown", handleClickOutside);
  // }, []);

  return (
    <div className="py-6 flex flex-wrap justify-between md:justify-between items-center gap-3 md:gap-0">
      <div className="flex flex-wrap gap-3">
        {/* Currency Switch */}
        <SwitchButton
          options={[{ label: "AED" }, { label: "USD" }]}
          onChange={(value) => {
            // Local update for currency
            setCurrency(value);
            // Global update for currency
            setGlobalCurrency(value);
          }}
        />

        {/* Area Unit Switch */}
        <SwitchButton
          options={[
            { label: "قدم مربع", value: "SQ FT" },
            { label: "متر مربع", value: "SQ M" },
          ]}
          onChange={(value) => {
            // Local update for unit
            setUnit(value);
            // Global update for unit
            setGlobalUnit(value);
          }}
        />
      </div>
      <div className="flex flex-wrap justify-center md:pr-3 gap-3 ">
        {/* <CreateAlertPopup /> */}
        <MapSwitch mapUrl={"/ar/map-view"} listUrl={"/ar/properties?filter%5Bproperty_type_id%5D=2"} />
        {/* <div
          className="relative "
          ref={(el) => {
            dropdownRefs.current["featured"] = el;
          }}
        >
          <button
            name="featured"
            className="flex items-center justify-between px-4  bg-white text-text text-sm h-full min-h-[36px] border border-[#DDDDDD] rounded-md appearance-none"
            onClick={() =>
              setOpenDropdown((prev) =>
                prev === "featured" ? null : "featured",
              )
            }
          >
            <span className="flex w-full items-center justify-between gap-x-2">
              {"Featured"}
              <DropdownIcon />
            </span>
          </button>
          
          </span> 
          {openDropdown === "featured" && (
            <div className="absolute left-0 mt-1 w-full min-w-[150px] bg-white border border-gray-300 rounded-md shadow-lg max-h-[330px] overflow-y-auto z-50">
              {[
                { id: 1, name: "Latest Projects" },
                { id: 2, name: "Price (low)" },
                { id: 3, name: "Price (high)" },
              ].map((option, index) => (
                <div
                  key={index}
                  className="px-4 py-2 text-sm font-normal text-black hover:bg-gray-100 cursor-pointer"
                >
                  {option.name}
                </div>
              ))}
            </div>
          )}
        </div> */}
      </div>
    </div>
  );
};

export default CurrencyUnitSwitcher;
